import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '../supabase/admin';
import { hashToken, newToken, safeEqualHex } from '../security/token';
import type { KbItem } from '../kb/seed';
import type { CheckinRow, EventRow, LeadActivity, LeadRow, RadarEventRow, Repo, ResultRow, SessionRow } from './types';
import { isV2 } from '../rota/compat';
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
  interest: r.interest, status: r.status, notes: r.notes, createdAt: r.created_at, need: r.need ?? null, origin: r.origin ?? null,
  routeInterest: r.route_interest ?? null, maturity: r.maturity ?? null, owner: r.owner ?? null, nextStep: r.next_step ?? null,
  nextStepAt: r.next_step_at ?? null, lostReason: r.lost_reason ?? null, shareDiagnosis: !!r.share_diagnosis, promoConsent: !!r.promo_consent,
});
const toEvent = (r: Row): EventRow => ({
  id: r.id, at: r.at, name: r.name, journeyId: r.journey_id, sessionId: r.session_id, methodologyVersion: r.methodology_version, source: r.source,
  device: r.device ?? 'desconhecido', block: r.block, route: r.route, variant: r.variant, fallback: r.fallback, durationMs: r.duration_ms, isDemo: r.is_demo, props: r.props ?? {},
});
const toRadarEvent = (r: Row): RadarEventRow => ({
  id: r.id, sourceId: r.source_id, detectedAt: r.detected_at, kind: r.kind, excerpt: r.excerpt, reviewStatus: r.review_status, reviewNote: r.review_note,
  workflow: r.workflow ?? 'identificado', region: r.region, summary: r.summary, changeDetected: r.change_detected, routesImpacted: r.routes_impacted ?? [],
  productsImpacted: r.products_impacted ?? [], owner: r.owner, publishedAt: r.published_at, effectiveAt: r.effective_at, version: r.version ?? 1,
});
const uuidOrNull = (x: string) => (/^[0-9a-f-]{36}$/.test(x) ? x : null);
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
      const v2 = isV2(e);
      const { data, error } = await db.from('diagnostic_results').upsert({
        session_id: id, methodology_version: res.methodologyVersion, agent_version: res.agentVersion, engine: e, diagnostico: res.diagnostico ?? {},
        source: res.source, fallback_reason: res.fallbackReason,
        primary_route: v2 ? e.topAffinity : e.primary?.route ?? null, secondary_route: v2 ? e.complementary : e.secondary?.route ?? null,
        start_route: v2 ? e.startNow : e.primary?.route ?? null, confidence: e.confidence, readiness: v2 ? e.readinessLevel : e.readiness,
      }, { onConflict: 'session_id' }).select('id').single();
      if (error) throw error;
      if (e.routes.length) {
        const rows: Row[] = v2
          ? e.routes.map((x) => ({ result_id: data.id, route: x.route, score: x.affinity ?? 0, band: x.affinityBand ?? 'sem dados', eligibility: x.eligibility, readiness: x.readiness, ebook_score: x.ebook.score, methodology_schema: 2 }))
          : e.routes.map((x) => ({ result_id: data.id, route: x.route, score: x.score, band: x.band, eligibility: x.eligibility }));
        await db.from('route_scores').upsert(rows);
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
      await db.from('leads').delete().eq('session_id', id); // atividades caem em cascata
      await db.from('diagnostic_results').delete().eq('session_id', id);
      await db.from('checkins').delete().eq('session_id', id);
      await db.from('mission_progress').delete().eq('session_id', id);
      await db.from('events').update({ session_id: null }).eq('session_id', id);
      await db.from('tiktok_connections').delete().eq('session_id', id);
      await db.from('diagnostic_sessions').update({ status: 'deleted', answers: {}, last_question: null }).eq('id', id);
      return true;
    },
    async createLead(id, token, l) {
      if (!(await auth(id, token))) return false;
      const { error } = await db.from('leads').insert({
        session_id: id, first_name: l.firstName, email: l.email, whatsapp: l.whatsapp, preferred_channel: l.preferredChannel, interest: l.interest,
        consent_text_version: l.consentTextVersion, status: 'contato_solicitado', need: l.need ?? null, origin: l.origin ?? null, route_interest: l.routeInterest ?? null,
        maturity: l.maturity ?? null, share_diagnosis: !!l.shareDiagnosis, promo_consent: !!l.promoConsent,
      });
      if (!error) await db.from('consents').insert({ session_id: id, kind: 'marketing_contact', granted: true, text_version: l.consentTextVersion });
      return !error;
    },
    async recordUsage(u) { await db.from('api_usage').insert({ model: u.model, source: u.source, fallback_reason: u.fallbackReason, input_tokens: u.inputTokens, output_tokens: u.outputTokens, latency_ms: u.latencyMs, agent_version: u.agentVersion ?? null, cost_usd: u.costUsd ?? null }); },
    async listUsage(f) {
      let q = db.from('api_usage').select('at, source, cost_usd, latency_ms, fallback_reason').limit(50000);
      if (f.from) q = q.gte('at', f.from);
      if (f.to) q = q.lte('at', f.to);
      const { data } = await q;
      return (data ?? []).map((r) => ({ at: r.at, source: r.source, costUsd: r.cost_usd === null ? null : Number(r.cost_usd), latencyMs: r.latency_ms, fallbackReason: r.fallback_reason }));
    },
    async countAiCalls(since, source = 'ia') { const { count } = await db.from('api_usage').select('id', { count: 'exact', head: true }).eq('source', source).gte('at', since); return count ?? 0; },
    async trackEvent(e) {
      await db.from('events').insert({ name: e.name, journey_id: e.journeyId, session_id: e.sessionId, methodology_version: e.methodologyVersion, source: e.source, device: e.device, block: e.block, route: e.route, variant: e.variant, fallback: e.fallback, duration_ms: e.durationMs, is_demo: e.isDemo, props: e.props });
    },
    async listEvents(f) {
      let q = db.from('events').select('*').order('at', { ascending: true }).limit(50000);
      if (!f.includeDemo) q = q.eq('is_demo', false);
      if (f.from) q = q.gte('at', f.from);
      if (f.to) q = q.lte('at', f.to);
      const { data } = await q;
      return (data ?? []).map(toEvent);
    },
    async setMission(id, token, missionId, status) {
      if (!(await auth(id, token))) return false;
      const { error } = await db.from('mission_progress').upsert({ session_id: id, mission_id: missionId, status, updated_at: new Date().toISOString() });
      return !error;
    },
    async listMissions(id, token) {
      if (!(await auth(id, token))) return null;
      const { data } = await db.from('mission_progress').select('*').eq('session_id', id);
      return (data ?? []).map((r) => ({ missionId: r.mission_id, status: r.status, updatedAt: r.updated_at }));
    },
    async addCheckin(id, token, c) {
      if (!(await auth(id, token))) return false;
      const { error } = await db.from('checkins').insert({ session_id: id, executed: c.executed, difficulty: c.difficulty, availability_change: c.availabilityChange, observed: c.observed, next_step: c.nextStep, quadro: c.quadro });
      return !error;
    },
    async listCheckins(id, token): Promise<CheckinRow[] | null> {
      if (!(await auth(id, token))) return null;
      const { data } = await db.from('checkins').select('*').eq('session_id', id).order('created_at', { ascending: true });
      return (data ?? []).map((r) => ({ id: r.id, createdAt: r.created_at, executed: r.executed, difficulty: r.difficulty, availabilityChange: r.availability_change, observed: r.observed, nextStep: r.next_step, quadro: r.quadro ?? {} }));
    },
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
    async adminGetLead(id) {
      const { data: l } = await db.from('leads').select('*').eq('id', id).maybeSingle();
      if (!l) return null;
      // Diagnóstico só é visível à equipe com autorização explícita da pessoa (share_diagnosis).
      const { data: r } = l.share_diagnosis && l.session_id ? await db.from('diagnostic_results').select('*').eq('session_id', l.session_id).maybeSingle() : { data: null };
      return { lead: { ...toLead(l), primaryRoute: r?.primary_route ?? null }, result: r ? toResult(r) : null };
    },
    async adminPatchLead(id, p) {
      const row: Row = {};
      if (p.status) row.status = p.status;
      if (p.owner !== undefined) row.owner = p.owner ? uuidOrNull(p.owner) : null;
      if (p.nextStep !== undefined) row.next_step = p.nextStep;
      if (p.nextStepAt !== undefined) row.next_step_at = p.nextStepAt;
      if (p.lostReason !== undefined) row.lost_reason = p.lostReason;
      if (p.need !== undefined) row.need = p.need;
      await db.from('leads').update(row).eq('id', id);
    },
    async addLeadActivity(a) { await db.from('lead_activities').insert({ lead_id: a.leadId, kind: a.kind, text: a.text, due_at: a.dueAt, done: a.done ?? false, actor: a.actor }); },
    async listLeadActivities(leadId): Promise<LeadActivity[]> {
      const { data } = await db.from('lead_activities').select('*').eq('lead_id', leadId).order('created_at', { ascending: false });
      return (data ?? []).map((r) => ({ id: r.id, leadId: r.lead_id, kind: r.kind, text: r.text, dueAt: r.due_at, done: r.done, actor: r.actor, createdAt: r.created_at }));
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
        sources: (s ?? []).map((r) => ({ id: r.id, titulo: r.titulo, url: r.url, kbId: r.kb_id, lastHash: r.last_hash, lastStatus: r.last_status, lastCheckedAt: r.last_checked_at, lastChangedAt: r.last_changed_at, lastText: r.last_text ?? null })),
        events: (e ?? []).map(toRadarEvent),
      };
    },
    async upsertRadarSource(r) { await db.from('radar_sources').upsert({ id: r.id, titulo: r.titulo, url: r.url, kb_id: r.kbId, last_hash: r.lastHash, last_status: r.lastStatus, last_checked_at: r.lastCheckedAt, last_changed_at: r.lastChangedAt, ...(r.lastText !== undefined ? { last_text: r.lastText } : {}) }); },
    async addRadarEvent(e) { const { data } = await db.from('radar_events').insert({ source_id: e.sourceId, kind: e.kind, excerpt: e.excerpt, ...(e.changeDetected ? { change_detected: e.changeDetected } : {}), ...(e.summary ? { summary: e.summary } : {}) }).select('id').single(); return data?.id as number | undefined; },
    async patchRadarEvent(id, p, actor) {
      const { data: cur } = await db.from('radar_events').select('version').eq('id', id).maybeSingle();
      const row: Row = { version: (cur?.version ?? 1) + 1 };
      if (p.workflow) { row.workflow = p.workflow; row.review_status = p.workflow === 'descartado' ? 'ignorado' : ['revisado', 'aprovado', 'publicado', 'aplicado'].includes(p.workflow) ? 'revisado' : 'pendente'; row.reviewed_by = uuidOrNull(actor); }
      if (p.summary !== undefined) row.summary = p.summary;
      if (p.changeDetected !== undefined) row.change_detected = p.changeDetected;
      if (p.routesImpacted) row.routes_impacted = p.routesImpacted;
      if (p.productsImpacted) row.products_impacted = p.productsImpacted;
      if (p.region !== undefined) row.region = p.region;
      if (p.publishedAt !== undefined) row.published_at = p.publishedAt;
      if (p.effectiveAt !== undefined) row.effective_at = p.effectiveAt;
      if (p.reviewNote !== undefined) row.review_note = p.reviewNote;
      await db.from('radar_events').update(row).eq('id', id);
    },
    async listKbVersions(id) {
      const { data } = await db.from('kb_item_versions').select('versao, snapshot, changed_at').eq('kb_id', id).order('versao', { ascending: false });
      return (data ?? []).map((r) => ({ versao: r.versao, snapshot: r.snapshot as KbItem, changedAt: r.changed_at }));
    },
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
