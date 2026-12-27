import { NextResponse } from 'next/server';
import { getRepo } from '@/lib/data';
import { getConsultoria } from '@/lib/consultoria/repo';
import { getParticipants } from '@/lib/participants/repo';
import { sanitizeAnswers, summarize } from '@/lib/analise/questions';
import { AnaliseContactSchema } from '@/lib/consultoria/types';
import { CONSENT_CADASTRO_VERSION } from '@/lib/participants/types';
import { bad, limited, noStore } from '@/lib/http/session';

// Pedido de análise de perfil: grava as 24 respostas + contato para avaliação humana de Sabrina e Erick.
export async function POST(req: Request) {
  const rl = await limited('analise', 4, 60 * 60 * 1000); if (rl) return rl;
  const body = await req.json().catch(() => null) as { contact?: unknown; answers?: unknown } | null;
  const c = AnaliseContactSchema.safeParse(body?.contact);
  if (!c.success) return bad(c.error.issues[0]?.message ?? 'Dados inválidos');
  const a = sanitizeAnswers(body?.answers);
  if (!a.ok) return bad(a.error);
  const summary = summarize(a.answers);
  const d = c.data;
  const tiktok = d.tiktok ? d.tiktok.replace(/^@?/, '@') : null;
  await getConsultoria().createAnalysis({ name: d.name, email: d.email, whatsapp: d.whatsapp || null, tiktok, message: d.message || null, answers: a.answers, summary, consentVersion: d.consentVersion, promoConsent: d.promoConsent });
  await getParticipants().upsertFromSignup({
    name: d.name, email: d.email, whatsapp: d.whatsapp || null, tiktok, stage: null, goal: null, interest: 'analise_perfil', heardFrom: null, message: null,
    origin: 'cadastro', sessionId: null, shareDiagnosis: false, promoConsent: d.promoConsent, consentVersion: CONSENT_CADASTRO_VERSION,
  }).catch(() => undefined);
  await getRepo().audit('visitor', 'analise.create', 'profile_analysis', undefined, { rota: summary.rota });
  return NextResponse.json({ ok: true, summary }, { headers: noStore });
}
