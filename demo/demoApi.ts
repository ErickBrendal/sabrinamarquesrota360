import { methodologyV2 } from '@/lib/rota/v2/methodology.v2';
import { runEngineV2 } from '@/lib/rota/v2/engine';
import { canFinish, pruneAnswers } from '@/lib/rota/flow';
import { fallbackInterpretacao } from '@/lib/ai/v2/fallback';
import { KB_SEED, retrieveKb } from '@/lib/kb/seed';
import type { Answers } from '@/lib/rota/types';
import type { CheckinRow, MissionRow, ResultRow } from '@/lib/data/types';
import type { DiagnosticApi } from '@/components/diagnostico/api';

// Demonstração: o MESMO motor v2 do site, rodando no navegador. Sem IA, sem banco, sem envio de contato, sem analytics.
const KEY = 'rota360-demo-v2';
type Store = { answers: Answers; result: ResultRow | null; missions: MissionRow[]; checkins: CheckinRow[] };
const empty = (): Store => ({ answers: {}, result: null, missions: [], checkins: [] });
let mem: Store = empty();
const load = (): Store => { try { const s = localStorage.getItem(KEY); if (s) mem = { ...empty(), ...JSON.parse(s) }; } catch { /* sem armazenamento */ } return mem; };
const save = (s: Store) => { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem armazenamento */ } };
const now = () => new Date().toISOString();

export const demoApi: DiagnosticApi = {
  mode: 'demo',
  loadQuestions: async () => ({ version: methodologyV2.version, questions: methodologyV2.questions }),
  start: async (restart) => { const s = load(); if (restart || s.result) { save(empty()); return { answers: {}, resumed: false }; } return { answers: s.answers, resumed: Object.keys(s.answers).length > 0 }; },
  save: async (answers) => { save({ ...load(), answers: pruneAnswers(methodologyV2, answers) }); },
  finish: async () => {
    const s = load();
    if (!canFinish(methodologyV2, s.answers)) throw new Error('Faltam respostas obrigatórias');
    const engine = runEngineV2(methodologyV2, s.answers);
    const kb = retrieveKb(KB_SEED, [engine.topAffinity, engine.startNow, engine.complementary].filter(Boolean) as never[]);
    const result: ResultRow = {
      id: 'demo', sessionId: 'demo', methodologyVersion: methodologyV2.version, agentVersion: 'demonstração (sem IA)', engine,
      diagnostico: engine.protectedFlow ? null : fallbackInterpretacao(engine, kb),
      source: engine.protectedFlow ? 'protegido' : 'fallback', fallbackReason: 'demonstracao', createdAt: now(),
    };
    save({ ...s, result });
  },
  getResult: async () => { const s = load(); return s.result ? { result: s.result, verified: null } : null; },
  deleteAll: async () => { save(empty()); },
  sendContact: async () => ({ ok: false, error: 'Demonstração: o pedido não é enviado. No site publicado, ele chega ao ROTA CRM da equipe.' }),
  tiktokConnectUrl: null,
  track: () => { /* a demonstração não coleta eventos */ },
  rotaViva: {
    get: async () => { const s = load(); return { missions: s.missions, checkins: s.checkins }; },
    mission: async (missionId, status) => { const s = load(); const m = s.missions.filter((x) => x.missionId !== missionId); m.push({ missionId, status, updatedAt: now() }); save({ ...s, missions: m }); return true; },
    checkin: async (c) => { const s = load(); save({ ...s, checkins: [...s.checkins, { id: s.checkins.length + 1, createdAt: now(), executed: c.executed, difficulty: c.difficulty ?? null, availabilityChange: c.availabilityChange ?? null, observed: c.observed ?? null, nextStep: c.nextStep ?? null, quadro: c.quadro }] }); return { ok: true }; },
  },
};
