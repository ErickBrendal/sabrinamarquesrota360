import type { ResultRow, SessionRow, Stats } from './types';
import { methodologyV1 } from '../rota/methodology.v1';
import { methodologyV2 } from '../rota/v2/methodology.v2';
import { challengesOf, nichesOf, primaryRouteOf } from '../rota/compat';

// Indicadores agregados (HU15). Sem dados pessoais: só contagens.
export function computeStats(sessions: SessionRow[], results: ResultRow[], leads: number, usage: { source: string; inputTokens?: number; outputTokens?: number }[]): Stats {
  const live = sessions.filter((s) => s.status !== 'deleted');
  const completed = live.filter((s) => s.status === 'completed').length;
  const byRoute: Record<string, number> = {};
  const niches = new Map<string, number>();
  const challenges = new Map<string, number>();
  for (const r of results) {
    const p = primaryRouteOf(r.engine);
    if (p) byRoute[p] = (byRoute[p] ?? 0) + 1;
    for (const n of nichesOf(r.engine)) niches.set(n, (niches.get(n) ?? 0) + 1);
    for (const c of challengesOf(r.engine)) challenges.set(c, (challenges.get(c) ?? 0) + 1);
  }
  const abandon = new Map<string, number>();
  for (const s of live.filter((x) => x.status !== 'completed' && x.lastQuestion)) abandon.set(s.lastQuestion!, (abandon.get(s.lastQuestion!) ?? 0) + 1);
  const label = (id: string) => (methodologyV2.questions.find((q) => q.id === id) ?? methodologyV1.questions.find((q) => q.id === id))?.label ?? id;
  const top = (m: Map<string, number>, f = (x: string) => x) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => ({ name: f(k), n }));
  const fallback = usage.filter((u) => u.source === 'fallback').length;
  return {
    started: live.length,
    completed,
    completionRate: live.length ? Math.round((completed / live.length) * 100) : 0,
    byRoute,
    topNiches: top(niches),
    topChallenges: top(challenges),
    abandonByQuestion: top(abandon, label).map((x) => ({ question: x.name, n: x.n })),
    leads,
    fallbackRate: usage.length ? Math.round((fallback / usage.length) * 100) : 0,
    tokens: { input: usage.reduce((t, u) => t + (u.inputTokens ?? 0), 0), output: usage.reduce((t, u) => t + (u.outputTokens ?? 0), 0) },
  };
}
