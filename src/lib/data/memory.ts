import { randomUUID } from 'node:crypto';
import { hashToken, newToken, safeEqualHex } from '../security/token';
import { KB_SEED, type KbItem } from '../kb/seed';
import type { LeadRow, RadarEventRow, RadarSourceRow, Repo, ResultRow, SessionRow } from './types';
import { computeStats } from './stats';

// Repositório em memória para desenvolvimento local e testes (dados se perdem ao reiniciar).
interface Store {
  sessions: Map<string, SessionRow & { tokenHash: string }>;
  results: Map<string, ResultRow>;
  leads: LeadRow[];
  usage: { source: string; inputTokens?: number; outputTokens?: number }[];
  audit: unknown[];
  kb: Map<string, KbItem>;
  radarSources: Map<string, RadarSourceRow>;
  radarEvents: RadarEventRow[];
  methodologies: { version: string; status: string; content: unknown; createdAt: string; publishedAt: string | null }[];
  commercial: Record<string, unknown>;
  tiktok: Map<string, unknown>;
}
const g = globalThis as unknown as { __rotaStore?: Store };
function store(): Store {
  if (!g.__rotaStore) {
    g.__rotaStore = {
      sessions: new Map(), results: new Map(), leads: [], usage: [], audit: [],
      kb: new Map(KB_SEED.map((k) => [k.id, k])), radarSources: new Map(), radarEvents: [], methodologies: [], commercial: {}, tiktok: new Map(),
    };
  }
  return g.__rotaStore;
}

export function memoryRepo(): Repo {
  const s = store();
  const auth = (id: string, token: string) => {
    const row = s.sessions.get(id);
    if (!row || row.status === 'deleted') return null;
    return safeEqualHex(row.tokenHash, hashToken(token)) ? row : null;
  };
  const strip = ({ tokenHash: _t, ...r }: SessionRow & { tokenHash: string }): SessionRow => r;
  return {
    kind: 'memory',
    async createSession(i) {
      const id = randomUUID();
      const token = newToken();
      s.sessions.set(id, { id, tokenHash: hashToken(token), status: 'started', methodologyVersion: i.methodologyVersion, answers: {}, lastQuestion: null, answeredCount: 0, protectedFlow: false, createdAt: new Date().toISOString(), completedAt: null });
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
      const rid = randomUUID();
      s.results.set(id, { ...res, id: rid, sessionId: id, createdAt: new Date().toISOString() });
      r.status = 'completed';
      r.completedAt = new Date().toISOString();
      return rid;
    },
    async getResult(id, token) { return auth(id, token) ? s.results.get(id) ?? null : null; },
    async deleteSession(id, token) {
      const r = auth(id, token);
      if (!r) return false;
      r.status = 'deleted'; r.answers = {};
      s.results.delete(id);
      s.leads = s.leads.filter((l) => l.sessionId !== id);
      return true;
    },
    async createLead(id, token, l) {
      if (!auth(id, token)) return false;
      s.leads.push({ id: randomUUID(), sessionId: id, firstName: l.firstName, email: l.email, whatsapp: l.whatsapp, preferredChannel: l.preferredChannel, interest: l.interest, status: 'novo', notes: null, createdAt: new Date().toISOString() });
      return true;
    },
    async recordUsage(u) { s.usage.push(u); },
    async audit(actor, action, entity, entityId, meta) { s.audit.push({ at: new Date().toISOString(), actor, action, entity, entityId, meta }); },
    async adminListSessions(f) {
      return [...s.sessions.values()].filter((x) => x.status !== 'deleted' && (!f.status || x.status === f.status))
        .map((x) => ({ ...strip(x), primaryRoute: s.results.get(x.id)?.engine.primary?.route ?? null, source: s.results.get(x.id)?.source ?? null }))
        .filter((x) => !f.route || x.primaryRoute === f.route)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, f.limit ?? 200);
    },
    async adminGetSession(id) { const x = s.sessions.get(id); return x && x.status !== 'deleted' ? { session: strip(x), result: s.results.get(id) ?? null } : null; },
    async adminStats() { return computeStats([...s.sessions.values()].map(strip), [...s.results.values()], s.leads.length, s.usage); },
    async adminListLeads() { return s.leads.map((l) => ({ ...l, primaryRoute: l.sessionId ? s.results.get(l.sessionId)?.engine.primary?.route ?? null : null })); },
    async adminUpdateLead(id, status, notes) { const l = s.leads.find((x) => x.id === id); if (l) { l.status = status; if (notes !== undefined) l.notes = notes; } },
    async listKb() { return [...s.kb.values()]; },
    async upsertKb(item) { const prev = s.kb.get(item.id); s.kb.set(item.id, { ...item, versao: prev ? prev.versao + 1 : item.versao }); },
    async listRadar() { return { sources: [...s.radarSources.values()], events: [...s.radarEvents].reverse() }; },
    async upsertRadarSource(r) { s.radarSources.set(r.id, r); },
    async addRadarEvent(e) { s.radarEvents.push({ ...e, id: s.radarEvents.length + 1, detectedAt: new Date().toISOString(), reviewStatus: 'pendente', reviewNote: null }); },
    async reviewRadarEvent(id, status, note) { const e = s.radarEvents.find((x) => x.id === id); if (e) { e.reviewStatus = status; e.reviewNote = note; } },
    async getActiveMethodology() { return s.methodologies.find((m) => m.status === 'active')?.content ?? null; },
    async listMethodologies() { return s.methodologies.map(({ content: _c, ...m }) => m); },
    async saveMethodologyDraft(version, content) {
      const ex = s.methodologies.find((m) => m.version === version);
      if (ex && ex.status !== 'draft') throw new Error('Versão publicada é imutável');
      if (ex) ex.content = content; else s.methodologies.push({ version, status: 'draft', content, createdAt: new Date().toISOString(), publishedAt: null });
    },
    async publishMethodology(version) {
      for (const m of s.methodologies) if (m.status === 'active') m.status = 'archived';
      const m = s.methodologies.find((x) => x.version === version);
      if (!m) throw new Error('Versão não encontrada');
      m.status = 'active'; m.publishedAt = new Date().toISOString();
    },
    async saveTikTok(id, token, c) { if (!auth(id, token)) return false; s.tiktok.set(id, c); return true; },
    async getTikTokStats(id, token) { return auth(id, token) ? ((s.tiktok.get(id) as { stats?: unknown })?.stats ?? null) : null; },
    async getCommercial() { return s.commercial; },
    async setCommercial(key, value) { s.commercial[key] = value; },
  };
}
