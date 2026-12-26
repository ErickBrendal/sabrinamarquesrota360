import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { getRepo } from '@/lib/data';
import { runRadar } from '@/lib/radar/check';
import { hashToken, safeEqualHex } from '@/lib/security/token';

export const maxDuration = 300;

// Agendado (ex.: Vercel Cron 1x/dia). Protegido por CRON_SECRET no cabeçalho Authorization.
export async function GET(req: Request) {
  const auth = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!env.cronSecret || !safeEqualHex(hashToken(auth), hashToken(env.cronSecret))) return NextResponse.json({ error: 'não autorizado' }, { status: 401 });
  const report = await runRadar(getRepo());
  return NextResponse.json(report);
}
