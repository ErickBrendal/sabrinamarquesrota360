import { NextResponse } from 'next/server';
import { getRepo } from '@/lib/data';
import { methodologyByVersion } from '@/lib/methodology/active';
import { canFinish } from '@/lib/rota/flow';
import { runEngine } from '@/lib/rota/engine';
import { diagnose } from '@/lib/ai/diagnose';
import { AGENT_VERSION } from '@/lib/ai/prompt';
import { KB_SEED } from '@/lib/kb/seed';
import { bad, limited, noStore, visitor } from '@/lib/http/session';

export const maxDuration = 60;

export async function POST() {
  const rl = await limited('finish', 6, 60 * 60 * 1000); if (rl) return rl; // custo de IA controlado
  const v = await visitor(); if (!v) return bad('Sessão não encontrada', 401);
  const repo = getRepo();
  const s = await repo.getSession(v.id, v.token); if (!s) return bad('Sessão não encontrada', 401);
  const existing = await repo.getResult(v.id, v.token);
  if (existing) return NextResponse.json({ ok: true, id: s.id }, { headers: noStore });
  const m = await methodologyByVersion(s.methodologyVersion);
  if (!canFinish(m, s.answers)) return bad('Faltam respostas obrigatórias', 422);
  const engine = runEngine(m, s.answers);

  if (engine.protectedFlow) {
    await repo.saveResult(v.id, v.token, { methodologyVersion: m.version, agentVersion: AGENT_VERSION, engine, diagnostico: null, source: 'protegido', fallbackReason: null });
    await repo.audit('visitor', 'session.finish', 'diagnostic_session', s.id, { source: 'protegido' });
    return NextResponse.json({ ok: true, id: s.id }, { headers: noStore });
  }

  let kb = KB_SEED;
  try { const fromDb = await repo.listKb(); if (fromDb.length) kb = fromDb; } catch { /* semente */ }
  const t0 = Date.now();
  const out = await diagnose(s.answers, engine, kb);
  await repo.recordUsage({ model: out.model, source: out.source, fallbackReason: out.reason, inputTokens: out.usage?.input_tokens, outputTokens: out.usage?.output_tokens, latencyMs: Date.now() - t0 });
  await repo.saveResult(v.id, v.token, { methodologyVersion: m.version, agentVersion: out.agentVersion, engine, diagnostico: out.diagnostico, source: out.source, fallbackReason: out.reason ?? null });
  // auditoria sem respostas pessoais
  await repo.audit('visitor', 'session.finish', 'diagnostic_session', s.id, { source: out.source, reason: out.reason ?? null, validationErrors: out.validationErrors?.length ?? 0 });
  return NextResponse.json({ ok: true, id: s.id }, { headers: noStore });
}
