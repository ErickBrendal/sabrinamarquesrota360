import 'server-only';
import { methodologyV1 } from '../rota/methodology.v1';
import { methodologyV2 } from '../rota/v2/methodology.v2';
import type { Methodology } from '../rota/types';
import type { MethodologyV2 } from '../rota/v2/types';
import { getRepo } from '../data';
import { parseMethodology, parseMethodologyV2 } from './schema';

export type AnyMethodology = Methodology | MethodologyV2;
export const isMethodologyV2 = (m: AnyMethodology): m is MethodologyV2 => (m as MethodologyV2).schema === 2;

/** Versão ativa: a publicada no banco, se válida; senão a v2 embarcada no código. */
export async function activeMethodology(): Promise<AnyMethodology> {
  try {
    const raw = await getRepo().getActiveMethodology();
    if (raw) {
      const p2 = parseMethodologyV2(raw);
      if (p2.ok) return p2.value;
      const p1 = parseMethodology(raw);
      if (p1.ok) return p1.value;
    }
  } catch { /* usa a versão embarcada */ }
  return methodologyV2;
}

/** Cada diagnóstico é calculado com a versão registrada na sessão. Versões antigas continuam disponíveis. */
export async function methodologyByVersion(version: string): Promise<AnyMethodology> {
  if (version === methodologyV1.version) return methodologyV1;
  if (version === methodologyV2.version) return methodologyV2;
  const act = await activeMethodology();
  if (act.version === version) return act;
  return act;
}

export const CONSENT_AI_VERSION = 'consent-ai-2026-12-v1';
export const CONSENT_CONTACT_VERSION = 'consent-contact-2026-12-v1';
export const CONSENT_SHARE_VERSION = 'consent-share-2026-12-v1';
export const CONSENT_PROMO_VERSION = 'consent-promo-2026-12-v1';
