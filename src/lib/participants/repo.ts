import 'server-only';
import { randomUUID } from 'node:crypto';
import { flags } from '../env';
import { createAdminClient } from '../supabase/admin';
import type { Participant, ParticipantActivity, ParticipantStatus, ParticipantUpsert } from './types';

// Repositório de participantes. Supabase (service role, só no servidor) ou memória em desenvolvimento/testes.
// Todas as funções de leitura e edição são chamadas DEPOIS de conferir o administrador (ver actions/participants.ts).

export interface ParticipantsRepo {
  kind: 'supabase' | 'memory';
  /** Cria ou atualiza pelo e-mail. Nunca rebaixa o status nem apaga dados de gestão. Devolve se era novo. */
  upsertFromSignup(p: ParticipantUpsert): Promise<{ id: string; created: boolean }>;
  list(): Promise<Participant[]>;
  get(id: string): Promise<Participant | null>;
  setStatus(id: string, status: ParticipantStatus, reason: string | null, actor: string): Promise<void>;
  activate(id: string, a: { plan: string; cohort: string | null; startDate: string; endDate: string | null }, actor: string): Promise<void>;
  patch(id: string, p: { owner?: string | null; nextStep?: string | null; nextStepAt?: string | null }): Promise<void>;
  addActivity(a: Omit<ParticipantActivity, 'id' | 'createdAt'>): Promise<void>;
  listActivities(id: string): Promise<ParticipantActivity[]>;
  remove(id: string): Promise<void>;
}

const now = () => new Date().toISOString();
const MERGE_FIELDS: (keyof ParticipantUpsert)[] = ['name', 'whatsapp', 'tiktok', 'stage', 'goal', 'interest', 'heardFrom', 'message', 'sessionId'];
/** Interesse em mentoria/consultoria reabre quem estava em "não seguiu". */
const reopens = (p: ParticipantUpsert) => p.interest === 'mentoria' || p.interest === 'consultoria';

// ---------- memória ----------
interface Mem { list: Participant[]; acts: ParticipantActivity[]; seq: number }
const g = globalThis as unknown as { __rotaParticipants?: Mem };
const mem = (): Mem => (g.__rotaParticipants ??= { list: [], acts: [], seq: 0 });

export function memoryParticipants(): ParticipantsRepo {
  const s = mem();
  const find = (id: string) => s.list.find((p) => p.id === id);
  const act = (a: Omit<ParticipantActivity, 'id' | 'createdAt'>) => { s.acts.push({ ...a, id: ++s.seq, createdAt: now() }); };
  return {
    kind: 'memory',
    async upsertFromSignup(p) {
      const email = p.email.toLowerCase();
      const ex = s.list.find((x) => x.email === email);
      if (ex) {
        for (const k of MERGE_FIELDS) { const v = p[k]; if (v !== null && v !== undefined && v !== '') (ex as unknown as Record<string, unknown>)[k] = v; }
        ex.shareDiagnosis = ex.shareDiagnosis || p.shareDiagnosis;
        ex.promoConsent = p.promoConsent;
        ex.consentVersion = p.consentVersion;
        if (ex.status === 'nao_seguiu' && reopens(p)) { ex.status = 'interessado'; ex.statusReason = null; }
        ex.updatedAt = now();
        act({ participantId: ex.id, kind: 'cadastro', text: `Cadastro atualizado (${p.origin})`, actor: 'participante' });
        return { id: ex.id, created: false };
      }
      const row: Participant = {
        ...p, email, id: randomUUID(), createdAt: now(), updatedAt: now(), status: 'interessado', owner: null, nextStep: null, nextStepAt: null,
        plan: null, cohort: null, startDate: null, endDate: null, activatedAt: null, activatedBy: null, statusReason: null,
      };
      s.list.push(row);
      act({ participantId: row.id, kind: 'cadastro', text: `Cadastro recebido (${p.origin})`, actor: 'participante' });
      return { id: row.id, created: true };
    },
    async list() { return [...s.list].sort((a, b) => b.createdAt.localeCompare(a.createdAt)); },
    async get(id) { return find(id) ?? null; },
    async setStatus(id, status, reason, actor) { const p = find(id); if (!p) return; p.status = status; p.statusReason = reason; p.updatedAt = now(); act({ participantId: id, kind: 'status', text: reason ? `${status}: ${reason}` : status, actor }); },
    async activate(id, a, actor) {
      const p = find(id); if (!p) return;
      Object.assign(p, { status: 'cliente_ativo', plan: a.plan, cohort: a.cohort, startDate: a.startDate, endDate: a.endDate, activatedAt: now(), activatedBy: actor, statusReason: null, updatedAt: now() });
      act({ participantId: id, kind: 'ativacao', text: `Ativado como cliente · ${a.plan}${a.cohort ? ` · ${a.cohort}` : ''} · início ${a.startDate}`, actor });
    },
    async patch(id, x) { const p = find(id); if (!p) return; if (x.owner !== undefined) p.owner = x.owner; if (x.nextStep !== undefined) p.nextStep = x.nextStep; if (x.nextStepAt !== undefined) p.nextStepAt = x.nextStepAt; p.updatedAt = now(); },
    async addActivity(a) { act(a); },
    async listActivities(id) { return s.acts.filter((a) => a.participantId === id).sort((a, b) => b.id - a.id); },
    async remove(id) { s.list = s.list.filter((p) => p.id !== id); s.acts = s.acts.filter((a) => a.participantId !== id); },
  };
}

// ---------- Supabase ----------
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
const toP = (r: Row): Participant => ({
  id: r.id, createdAt: r.created_at, updatedAt: r.updated_at, name: r.name, email: r.email, whatsapp: r.whatsapp, tiktok: r.tiktok, stage: r.stage, goal: r.goal,
  interest: r.interest, heardFrom: r.heard_from, message: r.message, origin: r.origin, sessionId: r.session_id, shareDiagnosis: !!r.share_diagnosis,
  promoConsent: !!r.promo_consent, consentVersion: r.consent_version, status: r.status, owner: r.owner, nextStep: r.next_step, nextStepAt: r.next_step_at,
  plan: r.plan, cohort: r.cohort, startDate: r.start_date, endDate: r.end_date, activatedAt: r.activated_at, activatedBy: r.activated_by,
  statusReason: r.status_reason, isDemo: !!r.is_demo,
});
const COL: Record<string, string> = { heardFrom: 'heard_from', sessionId: 'session_id' };
const uuidOrNull = (x: string | null) => (x && /^[0-9a-f-]{36}$/.test(x) ? x : null);

export function supabaseParticipants(): ParticipantsRepo {
  const db = createAdminClient();
  const act = async (a: Omit<ParticipantActivity, 'id' | 'createdAt'>) => { await db.from('participant_activities').insert({ participant_id: a.participantId, kind: a.kind, text: a.text.slice(0, 1000), actor: a.actor }); };
  const must = <T extends { error: unknown }>(r: T) => { if (r.error) throw new Error('Falha no banco de dados'); return r; };
  return {
    kind: 'supabase',
    async upsertFromSignup(p) {
      const email = p.email.toLowerCase();
      const { data: ex } = await db.from('participants').select('id,status,share_diagnosis').ilike('email', email).maybeSingle();
      if (ex) {
        const upd: Row = { updated_at: now(), promo_consent: p.promoConsent, consent_version: p.consentVersion, share_diagnosis: ex.share_diagnosis || p.shareDiagnosis };
        for (const k of MERGE_FIELDS) { const v = k === 'sessionId' ? uuidOrNull(p.sessionId) : p[k]; if (v !== null && v !== undefined && v !== '') upd[COL[k] ?? k] = v; }
        if (ex.status === 'nao_seguiu' && reopens(p)) { upd.status = 'interessado'; upd.status_reason = null; }
        must(await db.from('participants').update(upd).eq('id', ex.id));
        await act({ participantId: ex.id, kind: 'cadastro', text: `Cadastro atualizado (${p.origin})`, actor: 'participante' });
        return { id: ex.id, created: false };
      }
      const { data } = must(await db.from('participants').insert({
        name: p.name, email, whatsapp: p.whatsapp, tiktok: p.tiktok, stage: p.stage, goal: p.goal, interest: p.interest, heard_from: p.heardFrom, message: p.message,
        origin: p.origin, session_id: uuidOrNull(p.sessionId), share_diagnosis: p.shareDiagnosis, promo_consent: p.promoConsent, consent_version: p.consentVersion,
      }).select('id').single());
      await act({ participantId: data!.id, kind: 'cadastro', text: `Cadastro recebido (${p.origin})`, actor: 'participante' });
      return { id: data!.id, created: true };
    },
    async list() { const { data } = must(await db.from('participants').select('*').order('created_at', { ascending: false }).limit(2000)); return (data ?? []).map(toP); },
    async get(id) { if (!uuidOrNull(id)) return null; const { data } = await db.from('participants').select('*').eq('id', id).maybeSingle(); return data ? toP(data) : null; },
    async setStatus(id, status, reason, actor) { must(await db.from('participants').update({ status, status_reason: reason, updated_at: now() }).eq('id', id)); await act({ participantId: id, kind: 'status', text: reason ? `${status}: ${reason}` : status, actor }); },
    async activate(id, a, actor) {
      must(await db.from('participants').update({ status: 'cliente_ativo', plan: a.plan, cohort: a.cohort, start_date: a.startDate, end_date: a.endDate, activated_at: now(), activated_by: actor, status_reason: null, updated_at: now() }).eq('id', id));
      await act({ participantId: id, kind: 'ativacao', text: `Ativado como cliente · ${a.plan}${a.cohort ? ` · ${a.cohort}` : ''} · início ${a.startDate}`, actor });
    },
    async patch(id, x) {
      const upd: Row = { updated_at: now() };
      if (x.owner !== undefined) upd.owner = x.owner; if (x.nextStep !== undefined) upd.next_step = x.nextStep; if (x.nextStepAt !== undefined) upd.next_step_at = x.nextStepAt;
      must(await db.from('participants').update(upd).eq('id', id));
    },
    addActivity: act,
    async listActivities(id) {
      const { data } = await db.from('participant_activities').select('*').eq('participant_id', id).order('created_at', { ascending: false }).limit(200);
      return (data ?? []).map((r: Row) => ({ id: r.id, participantId: r.participant_id, kind: r.kind, text: r.text, actor: r.actor, createdAt: r.created_at }));
    },
    async remove(id) { must(await db.from('participants').delete().eq('id', id)); },
  };
}

let cached: ParticipantsRepo | null = null;
export function getParticipants(): ParticipantsRepo {
  if (cached) return cached;
  if (!flags.supabase && process.env.NODE_ENV === 'production' && process.env.ALLOW_MEMORY_DB !== '1') throw new Error('Supabase não configurado');
  cached = flags.supabase ? supabaseParticipants() : memoryParticipants();
  return cached;
}
