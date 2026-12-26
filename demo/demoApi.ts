import { methodologyV1 } from '@/lib/rota/methodology.v1';
import { runEngine } from '@/lib/rota/engine';
import { canFinish, pruneAnswers } from '@/lib/rota/flow';
import { fallbackDiagnostico } from '@/lib/ai/fallback';
import { KB_SEED, retrieveKb } from '@/lib/kb/seed';
import type { Answers } from '@/lib/rota/types';
import type { ResultRow } from '@/lib/data/types';
import type { DiagnosticApi } from '@/components/diagnostico/api';

// Demonstração: o mesmo motor do site, rodando no navegador. Sem IA, sem banco, sem envio de contato.
const KEY = 'rota360-demo-v1';
type Store = { answers: Answers; result: ResultRow | null };
let mem: Store = { answers: {}, result: null };
const load = (): Store => { try { const s = localStorage.getItem(KEY); if (s) mem = JSON.parse(s); } catch { /* sem armazenamento */ } return mem; };
const save = (s: Store) => { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem armazenamento */ } };

export const demoApi: DiagnosticApi = {
  mode: 'demo',
  loadQuestions: async () => ({ version: methodologyV1.version, questions: methodologyV1.questions }),
  start: async (restart) => { const s = load(); if (restart || s.result) { save({ answers: {}, result: null }); return { answers: {}, resumed: false }; } return { answers: s.answers, resumed: Object.keys(s.answers).length > 0 }; },
  save: async (answers) => { save({ ...load(), answers: pruneAnswers(methodologyV1, answers) }); },
  finish: async () => {
    const s = load();
    if (!canFinish(methodologyV1, s.answers)) throw new Error('Faltam respostas obrigatórias');
    const engine = runEngine(methodologyV1, s.answers);
    const routes = [engine.primary?.route, engine.secondary?.route].filter(Boolean) as ('LIVE')[];
    const result: ResultRow = {
      id: 'demo', sessionId: 'demo', methodologyVersion: methodologyV1.version, agentVersion: 'demonstração', engine,
      diagnostico: engine.protectedFlow ? null : fallbackDiagnostico(engine, retrieveKb(KB_SEED, routes)),
      source: engine.protectedFlow ? 'protegido' : 'fallback', fallbackReason: 'demonstracao', createdAt: new Date().toISOString(),
    };
    save({ ...s, result });
  },
  getResult: async () => { const s = load(); return s.result ? { result: s.result, verified: null } : null; },
  deleteAll: async () => { save({ answers: {}, result: null }); },
  sendContact: async () => ({ ok: false, error: 'Demonstração: o contato não é enviado. No site publicado, o pedido chega ao painel da equipe.' }),
  tiktokConnectUrl: null,
};
