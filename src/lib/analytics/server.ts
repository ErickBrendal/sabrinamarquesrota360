import 'server-only';
import { cookies } from 'next/headers';
import { getRepo } from '../data';
import { flags } from '../env';
import type { EventName } from '../data/types';
import { deviceFromUA, sourceOf } from './shared';

/** Evento gerado pelo servidor (contato, etapas do CRM). Usa o identificador de jornada do navegador, se houver. */
export async function trackServerEvent(req: Request | null, e: { name: EventName; sessionId?: string | null; route?: string | null; methodologyVersion?: string | null; props?: Record<string, string | number | boolean> }) {
  try {
    const jar = await cookies();
    await getRepo().trackEvent({
      name: e.name, journeyId: jar.get('rota_j')?.value ?? 'servidor', sessionId: e.sessionId ?? null, methodologyVersion: e.methodologyVersion ?? null,
      source: sourceOf(jar.get('rota_src')?.value), device: deviceFromUA(req?.headers.get('user-agent') ?? ''), block: null, route: e.route ?? null,
      variant: null, fallback: null, durationMs: null, isDemo: flags.analyticsIsDemo, props: e.props ?? {},
    });
  } catch { /* analytics nunca derruba o fluxo */ }
}
