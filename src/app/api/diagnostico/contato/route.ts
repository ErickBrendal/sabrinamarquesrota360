import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepo } from '@/lib/data';
import { CONSENT_CONTACT_VERSION } from '@/lib/methodology/active';
import { bad, limited, noStore, visitor } from '@/lib/http/session';

// Contato é OPCIONAL, pedido só depois do resultado, com consentimento separado e não pré-marcado.
// Esses dados nunca são enviados à OpenAI.
const Body = z.object({
  firstName: z.string().trim().min(2).max(40),
  preferredChannel: z.enum(['email', 'whatsapp']),
  email: z.string().trim().email().max(120).optional().or(z.literal('')),
  whatsapp: z.string().trim().regex(/^\+?[\d\s()-]{10,20}$/).optional().or(z.literal('')),
  interest: z.enum(['consultoria', 'mentoria', 'ebook', 'semana-vitrine', 'duvida']).optional(),
  consentContact: z.literal(true),
  consentVersion: z.literal(CONSENT_CONTACT_VERSION),
  website: z.string().max(0).optional(), // honeypot
}).refine((d) => (d.preferredChannel === 'email' ? !!d.email : !!d.whatsapp), { message: 'Informe o canal escolhido' });

export async function POST(req: Request) {
  const rl = await limited('contato', 5, 60 * 60 * 1000); if (rl) return rl;
  const v = await visitor(); if (!v) return bad('Conclua o diagnóstico antes', 401);
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? 'Dados inválidos');
  const d = p.data;
  if (!(await getRepo().getResult(v.id, v.token))) return bad('Conclua o diagnóstico antes', 409);
  const ok = await getRepo().createLead(v.id, v.token, {
    firstName: d.firstName, email: d.email || null, whatsapp: d.whatsapp || null, preferredChannel: d.preferredChannel, interest: d.interest ?? null, consentTextVersion: CONSENT_CONTACT_VERSION,
  });
  if (!ok) return bad('Não foi possível registrar', 400);
  await getRepo().audit('visitor', 'lead.create', 'lead', undefined, { channel: d.preferredChannel });
  return NextResponse.json({ ok: true }, { headers: noStore });
}
