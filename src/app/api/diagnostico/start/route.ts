import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepo } from '@/lib/data';
import { activeMethodology, CONSENT_AI_VERSION } from '@/lib/methodology/active';
import { bad, limited, noStore, setVisitor, visitor } from '@/lib/http/session';

const Body = z.object({ consentAi: z.literal(true), consentVersion: z.literal(CONSENT_AI_VERSION), restart: z.boolean().optional() });

export async function POST(req: Request) {
  const rl = await limited('start', 10, 60 * 60 * 1000); if (rl) return rl;
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad('É preciso aceitar o uso das respostas para gerar o diagnóstico.');
  const repo = getRepo();
  const cur = await visitor();
  if (cur && !p.data.restart) {
    const s = await repo.getSession(cur.id, cur.token);
    if (s && s.status === 'started') return NextResponse.json({ id: s.id, answers: s.answers, resumed: true }, { headers: noStore });
  }
  const m = await activeMethodology();
  const { id, token } = await repo.createSession({ methodologyVersion: m.version, consentTextVersion: CONSENT_AI_VERSION });
  await setVisitor(id, token);
  await repo.audit('visitor', 'session.start', 'diagnostic_session', id);
  return NextResponse.json({ id, answers: {}, resumed: false }, { headers: noStore });
}
