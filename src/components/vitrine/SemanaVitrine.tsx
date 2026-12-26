'use client';
import { useEffect, useState } from 'react';
import { LIVE_HORARIO, SEMANA } from '@/lib/vitrine/semana';

// Semana da Vitrine interativa. O progresso fica só neste navegador (autodeclarado); nada é registrado como presença em live.
type Track = 'essencial' | 'intensiva';
const KEY = 'rota-vitrine-v1';
type State = { track: Track; done: Record<string, boolean>; semShop: boolean };

function load(): State { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch { /* sem armazenamento */ } return { track: 'essencial', done: {}, semShop: false }; }

export function SemanaVitrine({ onDayDone }: { onDayDone?: (day: string, track: Track) => void }) {
  const [st, setSt] = useState<State>({ track: 'essencial', done: {}, semShop: false });
  const [open, setOpen] = useState('SEG');
  useEffect(() => { setSt(load()); }, []);
  const save = (n: State) => { setSt(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* ok */ } };
  const tasks = (d: (typeof SEMANA)[number]) => (st.track === 'essencial' ? d.essencial : d.intensiva);
  const dayDone = (d: (typeof SEMANA)[number]) => tasks(d).every((_, i) => st.done[`${st.track}:${d.dia}:${i}`]);
  const total = SEMANA.reduce((n, d) => n + tasks(d).length, 0);
  const doneN = SEMANA.reduce((n, d) => n + tasks(d).filter((_, i) => st.done[`${st.track}:${d.dia}:${i}`]).length, 0);

  function toggle(d: (typeof SEMANA)[number], i: number) {
    const k = `${st.track}:${d.dia}:${i}`;
    const next = { ...st, done: { ...st.done, [k]: !st.done[k] } };
    save(next);
    if (!st.done[k] && tasks(d).every((_, j) => (j === i ? true : next.done[`${st.track}:${d.dia}:${j}`]))) onDayDone?.(d.dia, st.track);
  }

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center justify-between gap-4">
        <div role="radiogroup" aria-label="Trilha" className="flex flex-wrap gap-2">
          {(['essencial', 'intensiva'] as Track[]).map((t) => <button key={t} role="radio" aria-checked={st.track === t} onClick={() => save({ ...st, track: t })} className={`rounded-full border px-4 py-2 text-sm ${st.track === t ? 'border-sun bg-sun/10' : 'border-line'}`}>{t === 'essencial' ? 'Trilha essencial (~15 min/dia)' : 'Trilha intensiva (programação completa)'}</button>)}
        </div>
        <label className="flex items-center gap-2 text-sm"><input id="sv-semshop" type="checkbox" className="h-4 w-4 accent-[#FFD60A]" checked={st.semShop} onChange={(e) => save({ ...st, semShop: e.target.checked })} />Ainda não tenho acesso ao TikTok Shop</label>
      </div>
      <div>
        <div className="flex justify-between text-xs text-mist/60"><span>Progresso da semana ({st.track})</span><span>{doneN}/{total}</span></div>
        <div className="mt-1 h-2 rounded-full bg-deep" role="progressbar" aria-valuenow={doneN} aria-valuemin={0} aria-valuemax={total}><div className="h-2 rounded-full bg-gradient-to-r from-lilac to-sun" style={{ width: `${total ? (doneN / total) * 100 : 0}%` }} /></div>
        <p className="mt-2 text-xs text-mist/50">Progresso salvo só neste navegador. LIVE com a Sabrina todos os dias, das {LIVE_HORARIO.inicio} às {LIVE_HORARIO.fim}; participar é opcional.</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <ol className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Dias">
          {SEMANA.map((d) => (
            <li key={d.dia}><button onClick={() => setOpen(d.dia)} aria-current={open === d.dia ? 'true' : undefined} className={`flex w-full min-w-40 items-center gap-3 rounded-2xl border px-3 py-2 text-left text-sm ${open === d.dia ? 'border-sun bg-sun/10' : 'border-line'}`}>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${dayDone(d) ? 'bg-sun text-night' : 'bg-deep'}`}>{dayDone(d) ? '✓' : d.dia}</span><span className="line-clamp-2">{d.tema}</span>
            </button></li>
          ))}
        </ol>
        {SEMANA.filter((d) => d.dia === open).map((d) => (
          <div key={d.dia} className="card">
            <p className="text-xs font-semibold uppercase tracking-wider text-sun">{d.dia} · {d.tema}</p>
            <h2 className="mt-2 text-2xl font-bold">{d.missao}</h2>
            <ul className="mt-5 space-y-2">{tasks(d).map((t, i) => { const k = `${st.track}:${d.dia}:${i}`; return (
              <li key={k}><label className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${st.done[k] ? 'border-sun/60 bg-sun/5' : 'border-line'}`}><input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#FFD60A]" checked={!!st.done[k]} onChange={() => toggle(d, i)} /><span className={st.done[k] ? 'line-through opacity-70' : ''}>{t}</span></label></li>); })}</ul>
            {st.semShop && <p className="mt-4 rounded-xl border border-lilac/50 p-3 text-sm"><strong>Sem acesso ao Shop:</strong> {d.semAcessoShop}</p>}
            <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2"><p><span className="text-mist/50">Indicador:</span> {d.indicador}</p><p><span className="text-mist/50">Material:</span> {d.material}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}
