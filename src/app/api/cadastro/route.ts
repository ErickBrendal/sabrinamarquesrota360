import { NextResponse } from 'next/server';
import { getRepo } from '@/lib/data';
import { getParticipants } from '@/lib/participants/repo';
import { CadastroSchema } from '@/lib/participants/types';
import { bad, limited, noStore, visitor } from '@/lib/http/session';

// Cadastro público de participantes. Resposta sempre igual (não revela se o e-mail já existia).
// Esses dados nunca são enviados à OpenAI.
export async function POST(req: Request) {
  const rl = await limited('cadastro', 5, 60 * 60 * 1000); if (rl) return rl;
  const p = CadastroSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? 'Dados inválidos');
  const d = p.data;
  const v = await visitor();
  // Diagnóstico só é vinculado se a pessoa tiver um resultado nesta mesma sessão do navegador.
  const sessionId = v && (await getRepo().getResult(v.id, v.token)) ? v.id : null;
  await getParticipants().upsertFromSignup({
    name: d.name, email: d.email, whatsapp: d.whatsapp || null, tiktok: d.tiktok ? d.tiktok.replace(/^@?/, '@') : null, stage: d.stage, goal: d.goal,
    interest: d.interest, heardFrom: d.heardFrom ?? null, message: d.message || null, origin: 'cadastro', sessionId,
    shareDiagnosis: !!sessionId && d.shareDiagnosis, promoConsent: d.promoConsent, consentVersion: d.consentVersion,
  });
  await getRepo().audit('visitor', 'participant.signup', 'participant', undefined, { interest: d.interest, linked: !!sessionId });
  return NextResponse.json({ ok: true, linkedDiagnosis: !!sessionId }, { headers: noStore });
}
