import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { getRepo } from '@/lib/data';
import { flags } from '@/lib/env';
import { limited, visitor } from '@/lib/http/session';
import { CLIENT_EVENTS, deviceFromUA, safeProps, sourceOf } from '@/lib/analytics/shared';
import { ROUTES } from '@/lib/rota/types';

// Coleta de eventos do navegador. Sem respostas, nomes, e-mails ou telefones.
const Body = z.object({
  name: z.enum(CLIENT_EVENTS as [string, ...string[]]),
  journeyId: z.string().regex(/^[A-Za-z0-9_-]{16,40}$/),
  source: z.string().max(40).optional(),
  block: z.number().int().min(1).max(9).optional(),
  route: z.enum(ROUTES).optional(),
  variant: z.string().regex(/^[\w-]{1,20}$/).optional(),
  fallback: z.boolean().optional(),
  durationMs: z.number().int().min(0).max(24 * 3600 * 1000).optional(),
  methodologyVersion: z.string().regex(/^\d+\.\d+\.\d+$/).optional(),
  props: z.record(z.unknown()).optional(),
});

export async function POST(req: Request) {
  const rl = await limited('events', 240, 60 * 1000); if (rl) return rl;
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ ok: false }, { status: 400 });
  const d = p.data;
  const v = await visitor();
  const jar = await cookies();
  const source = sourceOf(d.source ?? jar.get('rota_src')?.value);
  await getRepo().trackEvent({
    name: d.name as never, journeyId: d.journeyId, sessionId: v?.id ?? null, methodologyVersion: d.methodologyVersion ?? null, source,
    device: deviceFromUA(req.headers.get('user-agent') ?? ''), block: d.block ?? null, route: d.route ?? null, variant: d.variant ?? null,
    fallback: d.fallback ?? null, durationMs: d.durationMs ?? null, isDemo: flags.analyticsIsDemo, props: safeProps(d.props),
  });
  const res = NextResponse.json({ ok: true });
  res.cookies.set('rota_j', d.journeyId, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 180 });
  if (d.source) res.cookies.set('rota_src', source, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  return res;
}
