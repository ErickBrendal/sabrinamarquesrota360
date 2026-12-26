import type { EngineResult } from './types';
import type { EngineResultV2 } from './v2/types';

// Compatibilidade entre diagnósticos v1 (preservados) e v2. Nenhum resultado antigo é recalculado em silêncio.
export const isV2 = (e: EngineResult | EngineResultV2): e is EngineResultV2 => (e as EngineResultV2).schema === 2;
export const primaryRouteOf = (e: EngineResult | EngineResultV2) => (isV2(e) ? e.topAffinity : e.primary?.route ?? null);
export const startRouteOf = (e: EngineResult | EngineResultV2) => (isV2(e) ? e.startNow : e.primary?.route ?? null);
export const nichesOf = (e: EngineResult | EngineResultV2) => e.niches.map((n) => n.name);
export const challengesOf = (e: EngineResult | EngineResultV2) => e.challenges;
