import 'server-only';
import { methodologyV1 } from '../rota/methodology.v1';
import type { Methodology } from '../rota/types';
import { getRepo } from '../data';
import { parseMethodology } from './schema';

// Versão ativa: a publicada no banco, se válida; senão a v1 embarcada no código.
export async function activeMethodology(): Promise<Methodology> {
  try {
    const raw = await getRepo().getActiveMethodology();
    if (raw) {
      const p = parseMethodology(raw);
      if (p.ok) return p.value;
    }
  } catch { /* usa a versão embarcada */ }
  return methodologyV1;
}

/** Diagnósticos antigos são recalculados com a versão registrada neles, nunca com a atual (HU11). */
export async function methodologyByVersion(version: string): Promise<Methodology> {
  const act = await activeMethodology();
  if (act.version === version) return act;
  if (methodologyV1.version === version) return methodologyV1;
  return act;
}

export const CONSENT_AI_VERSION = 'consent-ai-2026-12-v1';
export const CONSENT_CONTACT_VERSION = 'consent-contact-2026-12-v1';
