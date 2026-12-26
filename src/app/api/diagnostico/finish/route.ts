import { NextResponse } from 'next/server';
import { getRepo } from '@/lib/data';
import { isMethodologyV2, methodologyByVersion } from '@/lib/methodology/active';
import { canFinish } from '@/lib/rota/flow';
import { runEngine } from '@/lib/rota/engine';
import { runEngineV2 } from '@/lib/rota/v2/engine';
import { diagnose } from '@/lib/ai/diagnose';
import { diagnoseV2 } from '@/lib/ai/v2/diagnose';
import { AGENT_VERSION } from '@/lib/ai/prompt';
import { AGENT_VERSION_V2 } from '@/lib/ai/v2/prompt';
import { KB_SEED } from '@/lib/kb/seed';
import { bad, limited, noStore, visitor } from '@/lib/http/session';

export const maxDuration = 60;

const startOfDay = () => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); return d.toISOString(); };
const startOfMonth = () => { const d = new Date(); d.setUTCDate(1); d.setUTCHours(0, 0, 0, 0); return d.toISOString(); };

export async function POST() {
  const rl = await limited('finish', 6, 60 * 60 * 1000); if (rl) return rl; // custo de IA controlado por IP
  const v = await visitor(); if (!v) return bad('Sessão não encontrada', 401);
  const repo = getRepo();
  const s = await repo.getSession(v.id, v.token); if (!s) return bad('Sessão não encontrada', 401);
  const existing = await repo.getResult(v.id, v.token);
  if (existing) return NextResponse.json({ ok: true, id: s.id, reused: true }, { headers: noStore }); // idempotente
  const m = await methodologyByVersion(s.methodologyVersion);
  if (!canFinish(m, s.answers)) return bad('Faltam respostas obrigatórias', 422);

  let kb = KB_SEED;
  try { const fromDb = await repo.listKb(); if (fromDb.length) kb = fromDb; } catch { /* semente */ }
  const t0 = Date.now();

  if (isMethodologyV2(m)) {
    const engine = runEngineV2(m, s.answers);
    if (engine.protectedFlow) {
      await repo.saveResult(v.id, v.token, { methodologyVersion: m.version, agentVersion: AGENT_VERSION_V2, engine, diagnostico: null, source: 'protegido', fallbackReason: null });
      await repo.audit('visitor', 'session.finish', 'diagnostic_session', s.id, { source: 'protegido' });
      return NextResponse.json({ ok: true, id: s.id }, { headers: noStore });
    }
    const [today, month] = await Promise.all([repo.countAiCalls(startOfDay()), repo.countAiCalls(startOfMonth())]);
    const out = await diagnoseV2(s.id, s.answers, engine, kb, { aiCallsToday: today, aiCallsMonth: month });
    await repo.recordUsage({ model: out.model, source: out.source, fallbackReason: out.reason, inputTokens: out.usage?.input_tokens, outputTokens: out.usage?.output_tokens, latencyMs: Date.now() - t0, agentVersion: out.agentVersion, costUsd: out.costUsd ?? null });
    await repo.saveResult(v.id, v.token, { methodologyVersion: m.version, agentVersion: out.agentVersion, engine, diagnostico: out.interpretacao, source: out.source, fallbackReason: out.reason ?? null });
    await repo.audit('visitor', 'session.finish', 'diagnostic_session', s.id, { source: out.source, reason: out.reason ?? null, validationErrors: out.validationErrors?.length ?? 0 });
    return NextResponse.json({ ok: true, id: s.id }, { headers: noStore });
  }

  // Metodologia v1 (sessões iniciadas antes da v2): mantém o comportamento original.
  const engine = runEngine(m, s.answers);
  if (engine.protectedFlow) {
    await repo.saveResult(v.id, v.token, { methodologyVersion: m.version, agentVersion: AGENT_VERSION, engine, diagnostico: null, source: 'protegido', fallbackReason: null });
    return NextResponse.json({ ok: true, id: s.id }, { headers: noStore });
  }
  const out = await diagnose(s.answers, engine, kb);
  await repo.recordUsage({ model: out.model, source: out.source, fallbackReason: out.reason, inputTokens: out.usage?.input_tokens, outputTokens: out.usage?.output_tokens, latencyMs: Date.now() - t0, agentVersion: out.agentVersion });
  await repo.saveResult(v.id, v.token, { methodologyVersion: m.version, agentVersion: out.agentVersion, engine, diagnostico: out.diagnostico, source: out.source, fallbackReason: out.reason ?? null });
  await repo.audit('visitor', 'session.finish', 'diagnostic_session', s.id, { source: out.source, reason: out.reason ?? null });
  return NextResponse.json({ ok: true, id: s.id }, { headers: noStore });
}
