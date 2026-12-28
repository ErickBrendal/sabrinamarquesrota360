import { NextResponse } from 'next/server';
import { env, flags } from '@/lib/env';
import { getRepo } from '@/lib/data';
import { runRadar } from '@/lib/radar/check';
import { summarizeGuidelineChange } from '@/lib/ai/consultoria';
import { hashToken, safeEqualHex } from '@/lib/security/token';

export const maxDuration = 300;

// Central de Diretrizes: a Vercel Cron lê as páginas oficiais de hora em hora (minuto 7).
// Protegido por CRON_SECRET no cabeçalho Authorization. Devolve as páginas que mudaram para o aviso.
export async function GET(req: Request) {
  const auth = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!env.cronSecret || !safeEqualHex(hashToken(auth), hashToken(env.cronSecret))) return NextResponse.json({ error: 'não autorizado' }, { status: 401 });
  // ?modo=status: só informa as mudanças detectadas na última hora (usado pelo aviso por e-mail do GitHub).
  if (new URL(req.url).searchParams.get('modo') === 'status') {
    const since = Date.now() - 65 * 60000;
    const { sources, events } = await getRepo().listRadar();
    const recent = events.filter((e) => e.kind === 'changed' && new Date(e.detectedAt).getTime() >= since);
    return NextResponse.json({ changed: recent.map((e) => e.sourceId), changedTitles: recent.map((e) => sources.find((x) => x.id === e.sourceId)?.titulo ?? e.sourceId), lastCheckedAt: sources.map((x) => x.lastCheckedAt).filter(Boolean).sort().pop() ?? null });
  }
  const report = await runRadar(getRepo(), { delayMs: 800, summarize: flags.ai ? summarizeGuidelineChange : undefined });
  return NextResponse.json(report);
}
