import type { EventName, EventRow } from '../data/types';

// Indicadores com denominadores documentados (docs/16-catalogo-eventos.md).
// Contagens por JORNADA deduplicada: uma pessoa que repete um passo conta uma vez.

export interface FunnelFilters { source?: string; route?: string; device?: string; version?: string }
export interface UsageRow { at: string; source: string; costUsd?: number | null; latencyMs?: number; fallbackReason?: string | null }

const uniq = (rows: EventRow[], name: EventName) => new Set(rows.filter((r) => r.name === name).map((r) => r.journeyId)).size;
const rate = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : null);
const median = (xs: number[]) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

export function filterEvents(rows: EventRow[], f: FunnelFilters) {
  // filtros de rota e versão valem para a jornada inteira (primeiro valor visto na jornada)
  const routeOf = new Map<string, string>();
  const versionOf = new Map<string, string>();
  for (const r of rows) {
    if (r.route && !routeOf.has(r.journeyId)) routeOf.set(r.journeyId, r.route);
    if (r.methodologyVersion && !versionOf.has(r.journeyId)) versionOf.set(r.journeyId, r.methodologyVersion);
  }
  return rows.filter((r) => (!f.source || r.source === f.source) && (!f.device || r.device === f.device)
    && (!f.route || routeOf.get(r.journeyId) === f.route) && (!f.version || versionOf.get(r.journeyId) === f.version));
}

export function computeFunnel(all: EventRow[], usage: UsageRow[], f: FunnelFilters = {}) {
  const rows = filterEvents(all, f);
  const visitors = uniq(rows, 'landing_view');
  const starts = uniq(rows, 'diagnostic_started');
  const completions = uniq(rows, 'diagnostic_completed');
  const views = uniq(rows, 'result_viewed');
  const shares = uniq(rows, 'result_shared');
  const missionsDone = uniq(rows, 'mission_completed');
  const checkins = uniq(rows, 'weekly_checkin_completed');
  const contacts = uniq(rows, 'contact_requested');
  const qualified = rows.filter((r) => r.name === 'lead_qualified').length;
  const meetings = rows.filter((r) => r.name === 'meeting_scheduled').length;
  const attended = rows.filter((r) => r.name === 'meeting_attended').length;
  const proposals = rows.filter((r) => r.name === 'proposal_sent').length;
  const purchases = rows.filter((r) => r.name === 'mentorship_purchased').length;

  // abandono por bloco: último bloco visto em jornadas que iniciaram e não concluíram
  const lastBlock = new Map<string, number>();
  const done = new Set(rows.filter((r) => r.name === 'diagnostic_completed').map((r) => r.journeyId));
  for (const r of rows) if (r.name === 'diagnostic_step_viewed' && r.block) lastBlock.set(r.journeyId, r.block);
  const abandonByBlock: Record<number, number> = {};
  for (const [j, b] of lastBlock) if (!done.has(j)) abandonByBlock[b] = (abandonByBlock[b] ?? 0) + 1;

  const durations = rows.filter((r) => r.name === 'diagnostic_completed' && r.durationMs).map((r) => r.durationMs!);
  const fallbackCount = usage.filter((u) => u.source === 'fallback').length;
  const costs = usage.map((u) => u.costUsd).filter((x): x is number => typeof x === 'number');
  const totalCost = costs.length ? costs.reduce((a, b) => a + b, 0) : null;
  const by = (key: 'source' | 'device' | 'route') => {
    const m = new Map<string, { starts: number; completions: number; contacts: number }>();
    for (const name of ['diagnostic_started', 'diagnostic_completed', 'contact_requested'] as EventName[]) {
      const seen = new Set<string>();
      for (const r of rows.filter((x) => x.name === name)) {
        if (seen.has(r.journeyId)) continue; seen.add(r.journeyId);
        const k = (r[key] as string | null) ?? 'desconhecido';
        const cur = m.get(k) ?? { starts: 0, completions: 0, contacts: 0 };
        if (name === 'diagnostic_started') cur.starts++; else if (name === 'diagnostic_completed') cur.completions++; else cur.contacts++;
        m.set(k, cur);
      }
    }
    return [...m.entries()].map(([k, v]) => ({ key: k, ...v, conversion: rate(v.contacts, v.completions) }));
  };

  return {
    counts: { visitors, starts, completions, views, shares, missionsDone, checkins, contacts, qualified, meetings, attended, proposals, purchases },
    rates: {
      inicioPorVisitante: rate(starts, visitors), conclusaoPorInicio: rate(completions, starts), contatoPorConclusao: rate(contacts, completions),
      contratacaoPorContato: rate(purchases, contacts), contratacaoPorVisitante: rate(purchases, visitors), missoesPorResultado: rate(missionsDone, views),
      compartilhamentoPorResultado: rate(shares, views), fallback: rate(fallbackCount, usage.length),
    },
    abandonByBlock,
    medianDurationMin: median(durations) === null ? null : Math.round((median(durations)! / 60000) * 10) / 10,
    ai: {
      calls: usage.length, fallbackCount, medianLatencyMs: median(usage.map((u) => u.latencyMs ?? 0).filter(Boolean)),
      totalCostUsd: totalCost, costPerDiagnostic: totalCost !== null && completions ? totalCost / completions : null, costPerOpportunity: totalCost !== null && contacts ? totalCost / contacts : null,
      costKnown: costs.length > 0,
    },
    bySource: by('source'), byDevice: by('device'), byRoute: by('route'),
    enough: starts >= 20,
  };
}
