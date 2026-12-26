import type { RouteScore } from '@/lib/rota/types';

const ORDER = ['LIVE', 'CONTENT', 'GROWTH', 'SHOP', 'IA', 'BUSINESS'];

// Mapa das seis rotas (radar em hexágono, círculos concêntricos da identidade ROTA).
export function RouteRadar({ routes, primary }: { routes: RouteScore[]; primary?: string }) {
  const by = new Map(routes.map((r) => [r.route, r]));
  const c = 160, R = 120;
  const pt = (i: number, v: number) => { const a = (i / 6) * 2 * Math.PI - Math.PI / 2; return [c + R * (v / 100) * Math.cos(a), c + R * (v / 100) * Math.sin(a)]; };
  const poly = ORDER.map((id, i) => pt(i, by.get(id as RouteScore['route'])?.score ?? 0).join(',')).join(' ');
  return (
    <svg viewBox="-30 -12 380 350" className="mx-auto w-full max-w-sm" role="img" aria-label={`Mapa das seis rotas: ${ORDER.map((id) => `${id} ${by.get(id as RouteScore['route'])?.score ?? 0}`).join(', ')}`}>
      {[25, 50, 75, 100].map((v) => <circle key={v} cx={c} cy={c} r={(R * v) / 100} fill="none" stroke="#BD9BFF" strokeOpacity={v === 100 ? 0.5 : 0.18} />)}
      {ORDER.map((_, i) => { const [x, y] = pt(i, 100); return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#BD9BFF" strokeOpacity=".18" />; })}
      <polygon points={poly} fill="#BD9BFF" fillOpacity=".28" stroke="#BD9BFF" strokeWidth="2" />
      {ORDER.map((id, i) => {
        const s = by.get(id as RouteScore['route']); const [x, y] = pt(i, s?.score ?? 0); const [lx, ly] = pt(i, 122);
        const on = id === primary;
        return (
          <g key={id}>
            <circle cx={x} cy={y} r={on ? 6 : 4} fill={on ? '#FFD60A' : '#F4F1FF'} />
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="600" fill={on ? '#FFD60A' : '#F4F1FF'}>{id}</text>
            <text x={lx} y={ly + 14} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="#F4F1FF" fillOpacity=".6">{s?.score ?? '—'}</text>
          </g>
        );
      })}
    </svg>
  );
}
