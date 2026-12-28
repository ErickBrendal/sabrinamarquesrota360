import { randomUUID } from 'node:crypto';
import { hashToken, newToken, safeEqualHex } from '../security/token';
import { KB_SEED, type KbItem } from '../kb/seed';
import { primaryRouteOf } from '../rota/compat';
import type { CheckinRow, EventRow, LeadActivity, LeadRow, MissionRow, RadarEventRow, RadarSourceRow, Repo, ResultRow, SessionRow } from './types';
import { computeStats } from './stats';

// Repositório em memória para desenvolvimento local, testes e demonstração (dados se perdem ao reiniciar).
interface Store {
  sessions: Map<string, SessionRow & { tokenHash: string }>;
  results: Map<string, ResultRow>;
  leads: LeadRow[];
  activities: LeadActivity[];
  usage: { at: string; source: string; inputTokens?: number; outputTokens?: number; costUsd?: number | null; latencyMs?: number; fallbackReason?: string | null }[];
  audit: unknown[];
  kb: Map<string, KbItem>;
  kbVersions: { id: string; versao: number; snapshot: KbItem; changedAt: string }[];
  radarSources: Map<string, RadarSourceRow>;
  radarEvents: RadarEventRow[];
  methodologies: { version: string; status: string; content: unknown; createdAt: string; publishedAt: string | null }[];
  commercial: Record<string, unknown>;
  tiktok: Map<string, unknown>;
  events: EventRow[];
  missions: Map<string, MissionRow[]>;
  checkins: Map<string, CheckinRow[]>;
}
const g = globalThis as unknown as { __rotaStore?: Store };
function store(): Store {
  if (!g.__rotaStore) {
    g.__rotaStore = {
      sessions: new Map(), results: new Map(), leads: [], activities: [], usage: [], audit: [],
      kb: new Map(KB_SEED.map((k) => [k.id, k])), kbVersions: [], radarSources: new Map(), radarEvents: [], methodologies: [], commercial: {}, tiktok: new Map(),
      events: [], missions: new Map(), checkins: new Map(),
    };
  }
  return g.__rotaStore;
}
const now = () => new Date().toISOString();

export function memoryRepo(): Repo {
  const s = store();
  const auth = (id: string, token: string) => {
    const row = s.sessions.get(id);
    if (!row || row.status === 'deleted') return null;
    return safeEqualHex(row.tokenHash, hashToken(token)) ? row : null;
  };
  const strip = ({ tokenHash: _t, ...r }: SessionRow & { tokenHash: string }): SessionRow => r;
  const routeOf = (sid: string | null) => (sid && s.results.get(sid) ? primaryRouteOf(s.results.get(sid)!.engine) : null);
  return {
    kind: 'memory',
    async createSession(i) {
      const id = randomUUID();
      const token = newToken();
      s.sessions.set(id, { id, tokenHash: hashToken(token), status: 'started', methodologyVersion: i.methodologyVersion, answers: {}, lastQuestion: null, answeredCount: 0, protectedFlow: false, createdAt: now(), completedAt: null });
      return { id, token };
    },
    async getSession(id, token) { const r = auth(id, token); return r ? strip(r) : null; },
    async saveAnswers(id, token, p) {
      const r = auth(id, token);
      if (!r || r.status === 'completed') return false;
      Object.assign(r, p);
      return true;
    },
    async saveResult(id, token, res) {
      const r = auth(id, token);
      if (!r) return null;
      if (s.results.has(id)) return s.results.get(id)!.id; // idempotente
      const rid = randomUUID();
      s.results.set(id, { ...res, id: rid, sessionId: id, createdAt: now() });
      r.status = 'completed';
      r.completedAt = now();
      return rid;
    },
    async getResult(id, token) { return auth(id, token) ? s.results.get(id) ?? null : null; },
    async deleteSession(id, token) {
      const r = auth(id, token);
      if (!r) return false;
      r.status = 'deleted'; r.answers = {};
      s.results.delete(id);
      const leadIds = s.leads.filter((l) => l.sessionId === id).map((l) => l.id);
      s.leads = s.leads.filter((l) => l.sessionId !== id);
      s.activities = s.activities.filter((a) => !leadIds.includes(a.leadId));
      s.missions.delete(id); s.checkins.delete(id); s.tiktok.delete(id);
      for (const e of s.events) if (e.sessionId === id) e.sessionId = null;
      return true;
    },
    async createLead(id, token, l) {
      if (!auth(id, token)) return false;
      s.leads.push({
        id: randomUUID(), sessionId: id, firstName: l.firstName, email: l.email, whatsapp: l.whatsapp, preferredChannel: l.preferredChannel, interest: l.interest,
        status: 'contato_solicitado', notes: null, createdAt: now(), need: l.need ?? null, origin: l.origin ?? null, routeInterest: l.routeInterest ?? null,
        maturity: l.maturity ?? null, shareDiagnosis: !!l.shareDiagnosis, promoConsent: !!l.promoConsent, owner: null, nextStep: null, nextStepAt: null, lostReason: null,
      });
      return true;
    },
    async recordUsage(u) { s.usage.push({ ...u, at: now() }); },
    async listUsage(f) { return s.usage.filter((u) => (!f.from || u.at >= f.from) && (!f.to || u.at <= f.to)); },
    async countAiCalls(since, source = 'ia') { return s.usage.filter((u) => u.at >= since && u.source === source).length; },
    async trackEvent(e) { s.events.push({ ...e, id: s.events.length + 1, at: now() }); },
    async listEvents(f) { return s.events.filter((e) => (f.includeDemo || !e.isDemo) && (!f.from || e.at >= f.from) && (!f.to || e.at <= f.to)); },
    async setMission(id, token, missionId, status) {
      if (!auth(id, token)) return false;
      const list = s.missions.get(id) ?? [];
      const ex = list.find((m) => m.missionId === missionId);
      if (ex) { ex.status = status; ex.updatedAt = now(); } else list.push({ missionId, status, updatedAt: now() });
      s.missions.set(id, list);
      return true;
    },
    async listMissions(id, token) { return auth(id, token) ? s.missions.get(id) ?? [] : null; },
    async addCheckin(id, token, c) {
      if (!auth(id, token)) return false;
      const list = s.checkins.get(id) ?? [];
      list.push({ ...c, id: list.length + 1, createdAt: now() });
      s.checkins.set(id, list);
      return true;
    },
    async listCheckins(id, token) { return auth(id, token) ? s.checkins.get(id) ?? [] : null; },
    async audit(actor, action, entity, entityId, meta) { s.audit.push({ at: now(), actor, action, entity, entityId, meta }); },
    async adminListSessions(f) {
      return [...s.sessions.values()].filter((x) => x.status !== 'deleted' && (!f.status || x.status === f.status))
        .map((x) => ({ ...strip(x), primaryRoute: routeOf(x.id), source: s.results.get(x.id)?.source ?? null }))
        .filter((x) => !f.route || x.primaryRoute === f.route)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, f.limit ?? 200);
    },
    async adminGetSession(id) { const x = s.sessions.get(id); return x && x.status !== 'deleted' ? { session: strip(x), result: s.results.get(id) ?? null } : null; },
    async adminStats() { return computeStats([...s.sessions.values()].map(strip), [...s.results.values()], s.leads.length, s.usage); },
    async adminListLeads() { return s.leads.map((l) => ({ ...l, primaryRoute: routeOf(l.sessionId) })); },
    async adminGetLead(id) {
      const l = s.leads.find((x) => x.id === id);
      if (!l) return null;
      return { lead: { ...l, primaryRoute: routeOf(l.sessionId) }, result: l.shareDiagnosis && l.sessionId ? s.results.get(l.sessionId) ?? null : null };
    },
    async adminUpdateLead(id, status, notes) { const l = s.leads.find((x) => x.id === id); if (l) { l.status = status; if (notes !== undefined) l.notes = notes; } },
    async adminPatchLead(id, p) { const l = s.leads.find((x) => x.id === id); if (l) Object.assign(l, Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined))); },
    async addLeadActivity(a) { s.activities.push({ ...a, done: a.done ?? false, id: s.activities.length + 1, createdAt: now() }); },
    async listLeadActivities(leadId) { return s.activities.filter((a) => a.leadId === leadId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); },
    async listKb() { return [...s.kb.values()]; },
    async upsertKb(item) {
      const prev = s.kb.get(item.id);
      const versao = String(prev ? Number(prev.versao) + 1 : Number(item.versao) || 1);
      const next = { ...item, versao };
      s.kb.set(item.id, next);
      s.kbVersions.push({ id: item.id, versao: Number(versao), snapshot: next, changedAt: now() });
    },
    async listKbVersions(id) { return s.kbVersions.filter((v) => v.id === id).map(({ id: _i, ...v }) => v).sort((a, b) => b.versao - a.versao); },
    async listRadar() { return { sources: [...s.radarSources.values()], events: [...s.radarEvents].reverse() }; },
    async upsertRadarSource(r) { s.radarSources.set(r.id, r); },
    async addRadarEvent(e) { const id = s.radarEvents.length + 1; s.radarEvents.push({ workflow: 'identificado', region: 'BR', routesImpacted: [], productsImpacted: [], ...e, id, detectedAt: now(), reviewStatus: 'pendente', reviewNote: null, version: 1 }); return id; },
    async reviewRadarEvent(id, status, note) { const e = s.radarEvents.find((x) => x.id === id); if (e) { e.reviewStatus = status; e.reviewNote = note; } },
    async patchRadarEvent(id, p) {
      const e = s.radarEvents.find((x) => x.id === id);
      if (!e) return;
      Object.assign(e, p);
      e.version = (e.version ?? 1) + 1;
      if (p.workflow && ['revisado', 'aprovado', 'publicado', 'aplicado'].includes(p.workflow)) e.reviewStatus = 'revisado';
      if (p.workflow === 'descartado') e.reviewStatus = 'ignorado';
    },
    async getActiveMethodology() { return s.methodologies.find((m) => m.status === 'active')?.content ?? null; },
    async listMethodologies() { return s.methodologies.map(({ content: _c, ...m }) => m); },
    async saveMethodologyDraft(version, content) {
      const ex = s.methodologies.find((m) => m.version === version);
      if (ex && ex.status !== 'draft') throw new Error('Versão publicada é imutável');
      if (ex) ex.content = content; else s.methodologies.push({ version, status: 'draft', content, createdAt: now(), publishedAt: null });
    },
    async publishMethodology(version) {
      const m = s.methodologies.find((x) => x.version === version);
      if (!m) throw new Error('Versão não encontrada');
      for (const x of s.methodologies) if (x.status === 'active') x.status = 'archived';
      m.status = 'active'; m.publishedAt = now();
    },
    async saveTikTok(id, token, c) { if (!auth(id, token)) return false; s.tiktok.set(id, c); return true; },
    async getTikTokStats(id, token) { return auth(id, token) ? ((s.tiktok.get(id) as { stats?: unknown })?.stats ?? null) : null; },
    async getCommercial() { return s.commercial; },
    async setCommercial(key, value) { s.commercial[key] = value; },
  };
}
