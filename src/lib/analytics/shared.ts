import type { EventName, EventRow } from '../data/types';

// Regras do catálogo de eventos (docs/16-catalogo-eventos.md). Nenhum dado pessoal em propriedades.
export const CLIENT_EVENTS: EventName[] = [
  'landing_view', 'diagnostic_started', 'diagnostic_step_viewed', 'diagnostic_step_completed', 'diagnostic_completed',
  'result_viewed', 'result_shared', 'mission_started', 'mission_completed', 'weekly_checkin_completed',
];
export const ALLOWED_PROPS = ['question', 'format', 'mission', 'track', 'day', 'cta', 'page'] as const;

/** Remove qualquer valor que pareça dado pessoal ou texto livre. */
export function safeProps(input: unknown): EventRow['props'] {
  const out: EventRow['props'] = {};
  if (!input || typeof input !== 'object') return out;
  for (const k of ALLOWED_PROPS) {
    const v = (input as Record<string, unknown>)[k];
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (typeof v === 'boolean') out[k] = v;
    else if (typeof v === 'string' && /^[a-z0-9_.:-]{1,40}$/i.test(v) && !/\d{6,}/.test(v)) out[k] = v;
  }
  return out;
}

export function deviceFromUA(ua: string): EventRow['device'] {
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'tiktok_inapp';
  if (/iPad|Tablet/i.test(ua)) return 'tablet';
  if (/Mobi|Android|iPhone/i.test(ua)) return 'mobile';
  if (ua) return 'desktop';
  return 'desconhecido';
}

export const sourceOf = (s: unknown) => (typeof s === 'string' && /^[\w.-]{1,40}$/.test(s) ? s.toLowerCase() : 'direto');
