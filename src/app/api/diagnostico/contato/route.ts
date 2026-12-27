import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepo } from '@/lib/data';
import { CONSENT_CONTACT_VERSION, CONSENT_PROMO_VERSION, CONSENT_SHARE_VERSION } from '@/lib/methodology/active';
import { startRouteOf, isV2 } from '@/lib/rota/compat';
import { bad, limited, noStore, visitor } from '@/lib/http/session';
import { trackServerEvent } from '@/lib/analytics/server';
import { getParticipants } from '@/lib/participants/repo';

// Sessão Zero: contato OPCIONAL, pedido só depois do resultado completo.
// Quatro autorizações separadas: diagnóstico (já dada), contato, compartilhar o diagnóstico com a equipe, comunicação promocional.
// Esses dados nunca são enviados à OpenAI.
const NEEDS = ['posicionamento', 'comunicacao_live', 'shop_preparacao', 'tecnologia_ia', 'constancia', 'outro'] as const;
const Body = z.object({
  firstName: z.string().trim().min(2).max(40),
  preferredChannel: z.enum(['email', 'whatsapp']),
  email: z.string().trim().email().max(120).optional().or(z.literal('')),
  whatsapp: z.string().trim().regex(/^\+?[\d\s()-]{10,20}$/).optional().or(z.literal('')),
  interest: z.enum(['consultoria', 'mentoria', 'ebook', 'semana-vitrine', 'duvida']).optional(),
  need: z.enum(NEEDS).optional(),
  consentContact: z.literal(true),
  consentVersion: z.literal(CONSENT_CONTACT_VERSION),
  shareDiagnosis: z.boolean().default(false),
  promoConsent: z.boolean().default(false),
  origin: z.string().max(40).regex(/^[\w.-]*$/).optional(),
  website: z.string().max(0).optional(), // honeypot
}).refine((d) => (d.preferredChannel === 'email' ? !!d.email : !!d.whatsapp), { message: 'Informe o canal escolhido' });

export async function POST(req: Request) {
  const rl = await limited('contato', 5, 60 * 60 * 1000); if (rl) return rl;
  const v = await visitor(); if (!v) return bad('Conclua o diagnóstico antes', 401);
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? 'Dados inválidos');
  const d = p.data;
  const repo = getRepo();
  const result = await repo.getResult(v.id, v.token);
  if (!result) return bad('Conclua o diagnóstico antes', 409);
  const maturity = isV2(result.engine) ? result.engine.readinessLevel : result.engine.readiness;
  const ok = await repo.createLead(v.id, v.token, {
    firstName: d.firstName, email: d.email || null, whatsapp: d.whatsapp || null, preferredChannel: d.preferredChannel, interest: d.interest ?? null,
    consentTextVersion: [CONSENT_CONTACT_VERSION, d.shareDiagnosis ? CONSENT_SHARE_VERSION : '', d.promoConsent ? CONSENT_PROMO_VERSION : ''].filter(Boolean).join('+'),
    need: d.need ?? null, origin: d.origin ?? null, routeInterest: startRouteOf(result.engine), maturity, shareDiagnosis: d.shareDiagnosis, promoConsent: d.promoConsent,
  });
  if (!ok) return bad('Não foi possível registrar', 400);
  await repo.audit('visitor', 'lead.create', 'lead', undefined, { channel: d.preferredChannel, share: d.shareDiagnosis });
  // Quem pediu contato com e-mail entra também na lista de participantes (como interessado).
  if (d.email) {
    await getParticipants().upsertFromSignup({
      name: d.firstName, email: d.email, whatsapp: d.whatsapp || null, tiktok: null, stage: null, goal: null, interest: d.interest === 'mentoria' || d.interest === 'consultoria' ? d.interest : 'mentoria',
      heardFrom: 'diagnostico', message: null, origin: 'sessao_zero', sessionId: v.id, shareDiagnosis: d.shareDiagnosis, promoConsent: d.promoConsent, consentVersion: CONSENT_CONTACT_VERSION,
    }).catch(() => undefined);
  }
  await trackServerEvent(req, { name: 'contact_requested', sessionId: v.id, route: startRouteOf(result.engine), methodologyVersion: result.methodologyVersion });
  return NextResponse.json({ ok: true }, { headers: noStore });
}
