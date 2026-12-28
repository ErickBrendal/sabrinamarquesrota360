import { NextResponse } from 'next/server';
import { env, flags } from '@/lib/env';
import { getRepo } from '@/lib/data';
import { runRadar } from '@/lib/radar/check';
import { summarizeGuidelineChange } from '@/lib/ai/consultoria';
import { hashToken, safeEqualHex } from '@/lib/security/token';

export const maxDuration = 300;

// Central de Diretrizes: chamado de hora em hora (GitHub Actions) e 1x/dia (Vercel Cron).
// Protegido por CRON_SECRET no cabeçalho Authorization. Devolve as páginas que mudaram para o aviso.
export async function GET(req: Request) {
  const auth = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!env.cronSecret || !safeEqualHex(hashToken(auth), hashToken(env.cronSecret))) return NextResponse.json({ error: 'não autorizado' }, { status: 401 });
  const report = await runRadar(getRepo(), { delayMs: 800, summarize: flags.ai ? summarizeGuidelineChange : undefined });
  return NextResponse.json(report);
}
