import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepo } from '@/lib/data';
import { methodologyByVersion } from '@/lib/methodology/active';
import { isMinor, nextQuestion, progress, pruneAnswers, sanitizeAnswer } from '@/lib/rota/flow';
import type { Answers } from '@/lib/rota/types';
import { bad, limited, noStore, visitor } from '@/lib/http/session';

const Body = z.object({ answers: z.record(z.union([z.string().max(600), z.array(z.string().max(60)).max(20), z.number(), z.boolean(), z.null()])) });

// Salva o progresso (HU05). Respostas são saneadas pela metodologia e respostas que deixaram de valer são removidas (HU04).
export async function PUT(req: Request) {
  const rl = await limited('answers', 120, 60 * 1000); if (rl) return rl;
  const v = await visitor(); if (!v) return bad('Sessão não encontrada', 401);
  const p = Body.safeParse(await req.json().catch(() => null)); if (!p.success) return bad('Respostas inválidas');
  const repo = getRepo();
  const s = await repo.getSession(v.id, v.token); if (!s) return bad('Sessão não encontrada', 401);
  if (s.status !== 'started') return bad('Diagnóstico já concluído', 409);
  const m = await methodologyByVersion(s.methodologyVersion);
  const byId = new Map(m.questions.map((q) => [q.id, q]));
  const clean: Answers = {};
  for (const [k, val] of Object.entries(p.data.answers)) {
    const q = byId.get(k); if (!q) continue;
    const sv = sanitizeAnswer(q, val); if (sv !== undefined) clean[k] = sv;
  }
  const answers = pruneAnswers(m, clean);
  const next = nextQuestion(m, answers);
  const pr = progress(m, answers);
  await repo.saveAnswers(v.id, v.token, { answers, lastQuestion: next?.id ?? null, answeredCount: pr.answered, protectedFlow: isMinor(answers) });
  return NextResponse.json({ ok: true, progress: pr, next: next?.id ?? null, protectedFlow: isMinor(answers) }, { headers: noStore });
}
