import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '../supabase/admin';
import { hashToken, newToken, safeEqualHex } from '../security/token';
import type { KbItem } from '../kb/seed';
import type { LeadRow, Repo, ResultRow, SessionRow } from './types';
import { computeStats } from './stats';

// Repositório Supabase (service role, somente no servidor). RLS protege o acesso direto.
// Linhas do PostgREST chegam sem tipo; o mapeamento para os tipos do domínio acontece nas funções to*.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

const toSession = (r: Row): SessionRow => ({
  id: r.id, status: r.status, methodologyVersion: r.methodology_version, answers: r.answers ?? {}, lastQuestion: r.last_question,
  answeredCount: r.answered_count, protectedFlow: r.protected_flow, createdAt: r.created_at, completedAt: r.completed_at,
});
const toResult = (r: Row): ResultRow => ({
  id: r.id, sessionId: r.session_id, methodologyVersion: r.methodology_version, agentVersion: r.agent_version, engine: r.engine,
  diagnostico: r.diagnostico?.resumo_perfil ? r.diagnostico : null, source: r.source, fallbackReason: r.fallback_reason, createdAt: r.created_at,
});
const toLead = (r: Row): LeadRow => ({
  id: r.id, sessionId: r.session_id, firstName: r.first_name, email: r.email, whatsapp: r.whatsapp, preferredChannel: r.preferred_channel,
  interest: r.interest, status: r.status, notes: r.notes, createdAt: r.created_at,
});
const toKb = (r: Row): KbItem => ({ ...r, rotas: r.rotas ?? [] } as KbItem);

export function supabaseRepo(): Repo {
  const db: SupabaseClient = createAdminClient();

  async function auth(id: string, token: string): Promise<Row | null> {
    const { data } = await db.from('diagnostic_sessions').select('*').eq('id', id).neq('status', 'deleted').maybeSingle();
    if (!data) return null;
    return safeEqualHex(data.token_hash, hashToken(token)) ? data : null;
  }

  return {
    kind: 'supabase',
    async createSession(i) {
      const token = newToken();
      const { data, error } = await db.from('diagnostic_sessions').insert({
        token_hash: hashToken(token), methodology_version: i.methodologyVersion, consent_ai: true, consent_ai_text_version: i.consentTextVersion,
      }).select('id').single();
      if (error) throw error;
      await db.from('consents').insert({ session_id: data.id, kind: 'ai_processing', granted: true, text_version: i.consentTextVersion });
      return { id: data.id, token };
    },
    async getSession(id, token) { const r = await auth(id, token); return r ? toSession(r) : null; },
    async saveAnswers(id, token, p) {
      const r = await auth(id, token);
      if (!r || r.status === 'completed') return false;
      const { error } = await db.from('diagnostic_sessions').update({ answers: p.answers, last_question: p.lastQuestion, answered_count: p.answeredCount, protected_flow: p.protectedFlow }).eq('id', id);
      return !error;
    },
    async saveResult(id, token, res) {
      const r = await auth(id, token);
      if (!r) return null;
      const e = res.engine;
      const { data, error } = await db.from('diagnostic_results').upsert({
        session_id: id, methodology_version: res.methodologyVersion, agent_version: res.agentVersion, engine: e, diagnostico: res.diagnostico ?? {},
        source: res.source, fallback_reason: res.fallbackReason, primary_route: e.primary?.route ?? null, secondary_route: e.secondary?.route ?? null,
        confidence: e.confidence, readiness: e.readiness,
      }, { onConflict: 'session_id' }).select('id').single();
      if (error) throw error;
      if (e.routes.length) {
        await db.from('route_scores').upsert(e.routes.map((x) => ({ result_id: data.id, route: x.route, score: x.score, band: x.band, eligibility: x.eligibility })));
      }
      await db.from('diagnostic_sessions').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('id', id);
      return data.id;
    },
    async getResult(id, token) {
      if (!(await auth(id, token))) return null;
      const { data } = await db.from('diagnostic_results').select('*').eq('session_id', id).maybeSingle();
      return data ? toResult(data) : null;
    },
    async deleteSession(id, token) {
      if (!(await auth(id, token))) return false;
      await db.from('leads').delete().eq('session_id', id);
      await db.from('diagnostic_results').delete().eq('session_id', id);
      await db.from('tiktok_connections').delete().eq('session_id', id);
      await db.from('diagnostic_sessions').update({ status: 'deleted', answers: {}, last_question: null }).eq('id', id);
      return true;
    },
    async createLead(id, token, l) {
      if (!(await auth(id, token))) return false;
      const { error } = await db.from('leads').insert({ session_id: id, first_name: l.firstName, email: l.email, whatsapp: l.whatsapp, preferred_channel: l.preferredChannel, interest: l.interest, consent_text_version: l.consentTextVersion });
      if (!error) await db.from('consents').insert({ session_id: id, kind: 'marketing_contact', granted: true, text_version: l.consentTextVersion });
      return !error;
    },
    async recordUsage(u) { await db.from('api_usage').insert({ model: u.model, source: u.source, fallback_reason: u.fallbackReason, input_tokens: u.inputTokens, output_tokens: u.outputTokens, latency_ms: u.latencyMs }); },
    async audit(actor, action, entity, entityId, meta) { await db.from('audit_events').insert({ actor, action, entity, entity_id: entityId, meta: meta ?? {} }); },
    async adminListSessions(f) {
      let q = db.from('diagnostic_sessions').select('*, diagnostic_results(primary_route, source)').neq('status', 'deleted').order('created_at', { ascending: false }).limit(f.limit ?? 200);
      if (f.status) q = q.eq('status', f.status);
      const { data } = await q;
      const one = (x: unknown) => (Array.isArray(x) ? x[0] : x) as Row | undefined;
      return (data ?? []).map((r) => ({ ...toSession(r), primaryRoute: one(r.diagnostic_results)?.primary_route ?? null, source: one(r.diagnostic_results)?.source ?? null }))
        .filter((x) => !f.route || x.primaryRoute === f.route);
    },
    async adminGetSession(id) {
      const { data: s } = await db.from('diagnostic_sessions').select('*').eq('id', id).neq('status', 'deleted').maybeSingle();
      if (!s) return null;
      const { data: r } = await db.from('diagnostic_results').select('*').eq('session_id', id).maybeSingle();
      return { session: toSession(s), result: r ? toResult(r) : null };
    },
    async adminStats() {
      const [{ data: ss }, { data: rr }, { count }, { data: uu }] = await Promise.all([
        db.from('diagnostic_sessions').select('id,status,methodology_version,last_question,answered_count,protected_flow,created_at,completed_at').neq('status', 'deleted').limit(5000),
        db.from('diagnostic_results').select('engine').limit(5000),
        db.from('leads').select('id', { count: 'exact', head: true }),
        db.from('api_usage').select('source,input_tokens,output_tokens').limit(5000),
      ]);
      return computeStats((ss ?? []).map((x) => toSession({ ...x, answers: {} })), (rr ?? []).map((x) => ({ engine: x.engine } as ResultRow)), count ?? 0,
        (uu ?? []).map((u) => ({ source: u.source, inputTokens: u.input_tokens, outputTokens: u.output_tokens })));
    },
    async adminListLeads() {
      const { data } = await db.from('leads').select('*').order('created_at', { ascending: false }).limit(500);
      const ids = [...new Set((data ?? []).map((r) => r.session_id).filter(Boolean))];
      const { data: res } = ids.length ? await db.from('diagnostic_results').select('session_id, primary_route').in('session_id', ids) : { data: [] as Row[] };
      const route = new Map((res ?? []).map((r) => [r.session_id, r.primary_route]));
      return (data ?? []).map((r) => ({ ...toLead(r), primaryRoute: route.get(r.session_id) ?? null }));
    },
    async adminUpdateLead(id, status, notes) { await db.from('leads').update({ status, ...(notes !== undefined ? { notes } : {}) }).eq('id', id); },
    async listKb() { const { data } = await db.from('kb_items').select('*').order('categoria'); return (data ?? []).map(toKb); },
    async upsertKb(item, actor) {
      const { data: prev } = await db.from('kb_items').select('versao').eq('id', item.id).maybeSingle();
      const versao = prev ? prev.versao + 1 : 1;
      await db.from('kb_items').upsert({ ...item, url: item.url || null, versao, updated_at: new Date().toISOString() });
      await db.from('kb_item_versions').insert({ kb_id: item.id, versao, snapshot: { ...item, versao }, changed_by: /^[0-9a-f-]{36}$/.test(actor) ? actor : null });
    },
    async listRadar() {
      const [{ data: s }, { data: e }] = await Promise.all([
        db.from('radar_sources').select('*').order('id'),
        db.from('radar_events').select('*').order('detected_at', { ascending: false }).limit(200),
      ]);
      return {
        sources: (s ?? []).map((r) => ({ id: r.id, titulo: r.titulo, url: r.url, kbId: r.kb_id, lastHash: r.last_hash, lastStatus: r.last_status, lastCheckedAt: r.last_checked_at, lastChangedAt: r.last_changed_at })),
        events: (e ?? []).map((r) => ({ id: r.id, sourceId: r.source_id, detectedAt: r.detected_at, kind: r.kind, excerpt: r.excerpt, reviewStatus: r.review_status, reviewNote: r.review_note })),
      };
    },
    async upsertRadarSource(r) { await db.from('radar_sources').upsert({ id: r.id, titulo: r.titulo, url: r.url, kb_id: r.kbId, last_hash: r.lastHash, last_status: r.lastStatus, last_checked_at: r.lastCheckedAt, last_changed_at: r.lastChangedAt }); },
    async addRadarEvent(e) { await db.from('radar_events').insert({ source_id: e.sourceId, kind: e.kind, excerpt: e.excerpt }); },
    async reviewRadarEvent(id, status, note, actor) { await db.from('radar_events').update({ review_status: status, review_note: note, reviewed_by: /^[0-9a-f-]{36}$/.test(actor) ? actor : null }).eq('id', id); },
    async getActiveMethodology() { const { data } = await db.from('methodology_versions').select('content').eq('status', 'active').maybeSingle(); return data?.content ?? null; },
    async listMethodologies() { const { data } = await db.from('methodology_versions').select('version,status,created_at,published_at').order('created_at', { ascending: false }); return (data ?? []).map((r) => ({ version: r.version, status: r.status, createdAt: r.created_at, publishedAt: r.published_at })); },
    async saveMethodologyDraft(version, content, actor) {
      const { data: prev } = await db.from('methodology_versions').select('status').eq('version', version).maybeSingle();
      if (prev && prev.status !== 'draft') throw new Error('Versão já publicada: crie um novo número de versão.');
      const { error } = await db.from('methodology_versions').upsert({ version, content, status: 'draft', created_by: /^[0-9a-f-]{36}$/.test(actor) ? actor : null }, { onConflict: 'version' });
      if (error) throw error;
    },
    async publishMethodology(version) {
      await db.from('methodology_versions').update({ status: 'archived' }).eq('status', 'active');
      const { error } = await db.from('methodology_versions').update({ status: 'active', published_at: new Date().toISOString() }).eq('version', version).eq('status', 'draft');
      if (error) throw error;
    },
    async saveTikTok(id, token, c) {
      if (!(await auth(id, token))) return false;
      const { error } = await db.from('tiktok_connections').upsert({ session_id: id, open_id: c.openId, scopes: c.scopes, access_token_enc: c.accessTokenEnc, refresh_token_enc: c.refreshTokenEnc, expires_at: c.expiresAt, stats: c.stats, fetched_at: new Date().toISOString() });
      return !error;
    },
    async getTikTokStats(id, token) {
      if (!(await auth(id, token))) return null;
      const { data } = await db.from('tiktok_connections').select('stats').eq('session_id', id).maybeSingle();
      return data?.stats ?? null;
    },
    async getCommercial() { const { data } = await db.from('commercial_config').select('key,value'); return Object.fromEntries((data ?? []).map((r) => [r.key, r.value])); },
    async setCommercial(key, value) { await db.from('commercial_config').upsert({ key, value, updated_at: new Date().toISOString() }); },
  };
}
