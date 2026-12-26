import type { Answers, Question } from '@/lib/rota/types';
import { track } from '@/lib/analytics/client';
import type { CheckinRow, MissionRow, ResultRow } from '@/lib/data/types';

// Interface única usada pelo assistente e pela página de resultado.
// No site: chamadas às rotas /api. Na demonstração: motor local, sem IA e sem banco.
export interface ContactInput { firstName: string; preferredChannel: 'email' | 'whatsapp'; email?: string; whatsapp?: string; interest?: string; need?: string; consentContact: true; consentVersion: string; shareDiagnosis?: boolean; promoConsent?: boolean; origin?: string; website?: string }
export interface CheckinInput { executed: string; difficulty?: string; availabilityChange?: string; observed?: string; nextStep?: string; quadro: Record<string, number> }
export interface RotaVivaApi {
  get(): Promise<{ missions: MissionRow[]; checkins: CheckinRow[] } | null>;
  mission(missionId: string, status: 'iniciada' | 'concluida'): Promise<boolean>;
  checkin(c: CheckinInput): Promise<{ ok: boolean; error?: string }>;
}
export interface DiagnosticApi {
  mode: 'site' | 'demo';
  loadQuestions(): Promise<{ version: string; questions: Question[] }>;
  start(restart?: boolean): Promise<{ answers: Answers; resumed: boolean }>;
  save(answers: Answers): Promise<void>;
  finish(): Promise<void>;
  getResult(): Promise<{ result: ResultRow; verified: unknown | null } | null>;
  deleteAll(): Promise<void>;
  sendContact(c: ContactInput): Promise<{ ok: boolean; error?: string }>;
  tiktokConnectUrl: string | null;
  /** Eventos de analytics (sem dados pessoais). Na demonstração, não envia nada. */
  track(name: string, extra?: Record<string, unknown>): void;
  rotaViva: RotaVivaApi | null;
}

export const CONSENT_AI_VERSION = 'consent-ai-2026-12-v1';
export const CONSENT_CONTACT_VERSION = 'consent-contact-2026-12-v1';

async function j<T>(r: Response): Promise<T> {
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((body as { error?: string }).error ?? `Erro ${r.status}`);
  return body as T;
}

export function siteApi(tiktokEnabled: boolean, rotaVivaEnabled = false): DiagnosticApi {
  return {
    mode: 'site',
    loadQuestions: () => fetch('/api/diagnostico/methodology').then((r) => j(r)),
    start: (restart) => fetch('/api/diagnostico/start', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ consentAi: true, consentVersion: CONSENT_AI_VERSION, restart }) }).then((r) => j(r)),
    save: async (answers) => { await fetch('/api/diagnostico/answers', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ answers }) }).then((r) => j(r)); },
    finish: async () => { await fetch('/api/diagnostico/finish', { method: 'POST' }).then((r) => j(r)); },
    getResult: async () => { const r = await fetch('/api/diagnostico/result', { cache: 'no-store' }); return r.status === 404 ? null : j(r); },
    deleteAll: async () => { await fetch('/api/diagnostico/result', { method: 'DELETE' }); },
    sendContact: async (c) => { const r = await fetch('/api/diagnostico/contato', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(c) }); const b = await r.json().catch(() => ({})); return r.ok ? { ok: true } : { ok: false, error: b.error }; },
    tiktokConnectUrl: tiktokEnabled ? '/api/tiktok/login' : null,
    track,
    rotaViva: rotaVivaEnabled ? {
      get: async () => { const r = await fetch('/api/rota-viva', { cache: 'no-store' }); return r.ok ? r.json() : null; },
      mission: async (missionId, status) => (await fetch('/api/rota-viva', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'mission', missionId, status }) })).ok,
      checkin: async (c) => { const r = await fetch('/api/rota-viva', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'checkin', ...c }) }); const b = await r.json().catch(() => ({})); return r.ok ? { ok: true } : { ok: false, error: b.error }; },
    } : null,
  };
}
