'use client';
import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { addProspect, importProspects, patchProspect, removeProspect } from '@/lib/actions/prospects';
import { isDue, OPEN_STAGES, PROSPECT_SOURCES, PROSPECT_STAGES, prospectSummary, sortForWork, TEMPERATURES, type Prospect } from '@/lib/prospects/types';

const OWNERS = ['Erick', 'Sabrina'] as const;
const label = (l: readonly (readonly [string, string])[], k: string | null) => l.find(([x]) => x === k)?.[1] ?? '—';
const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const br = (d: string | null) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : null);
const TEMP_TONE: Record<string, string> = { quente: 'bg-sun text-night', morno: 'bg-lilac/25 text-lilac', frio: 'bg-mist/10 text-mist/60' };

type R = { ok: true; msg?: string } | { ok: false; error: string };
function useRun() {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null); const [pending, start] = useTransition(); const router = useRouter();
  const run = (fn: () => Promise<R>, ok?: string, after?: () => void) => start(async () => { const r = await fn(); setMsg(r.ok ? { ok: true, t: r.msg ?? ok ?? 'Salvo.' } : { ok: false, t: r.error }); if (r.ok) { after?.(); router.refresh(); } setTimeout(() => setMsg(null), 3500); });
  return { run, pending, msg };
}

export function ProspectsBoard({ list }: { list: Prospect[] }) {
  const [stage, setStage] = useState<string>('abertos'); const [q, setQ] = useState(''); const [owner, setOwner] = useState('');
  const [adding, setAdding] = useState<'none' | 'one' | 'many'>('none'); const [open, setOpen] = useState<string | null>(null);
  const s = prospectSummary(list);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase().replace(/^@/, '');
    return sortForWork(list.filter((p) => (stage === 'abertos' ? OPEN_STAGES.includes(p.stage) : stage === 'hoje' ? isDue(p) : p.stage === stage)
      && (!owner || p.owner === owner) && (!t || p.tiktok.includes(t) || (p.displayName ?? '').toLowerCase().includes(t))));
  }, [list, stage, q, owner]);
  const filters: [string, string, number][] = [['abertos', 'Em aberto', s.open], ['hoje', 'Contatar hoje', s.due], ...PROSPECT_STAGES.map(([k, l]) => [k, l, s.byStage[k]] as [string, string, number])];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Carteira em aberto" value={s.open} hint={`${s.total} no total`} />
        <Kpi label="Contatar hoje" value={s.due} hint="próximo contato vencido" tone={s.due ? 'sun' : undefined} onClick={() => setStage('hoje')} />
        <Kpi label="Quentes" value={s.hot} hint="prioridade de conversa" />
        <Kpi label="Viraram clientes" value={s.byStage.cliente} hint={`${s.noNext} sem próximo passo`} />
      </div>

      <div className="grid gap-3">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {filters.map(([k, l, n]) => <button key={k} onClick={() => setStage(k)} className={`shrink-0 rounded-full border px-3 py-1.5 text-sm transition ${stage === k ? 'border-sun bg-sun text-night font-semibold' : 'border-line text-mist/75 hover:border-lilac'}`}>{l} <span className="opacity-60">{n}</span></button>)}
        </div>
        <div className="flex gap-2">
          <input className="field !py-2 sm:!w-72" placeholder="Buscar @ ou nome" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar possível cliente" />
          <select className="field !w-auto !py-2" value={owner} onChange={(e) => setOwner(e.target.value)} aria-label="Responsável"><option value="">Todos</option>{OWNERS.map((o) => <option key={o}>{o}</option>)}</select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className={adding === 'one' ? 'btn-sun !py-2' : 'btn-ghost !py-2'} onClick={() => setAdding(adding === 'one' ? 'none' : 'one')}>+ Adicionar perfil</button>
        <button className={adding === 'many' ? 'btn-sun !py-2' : 'btn-ghost !py-2'} onClick={() => setAdding(adding === 'many' ? 'none' : 'many')}>Importar lista</button>
      </div>
      {adding === 'one' && <AddOne onDone={() => setAdding('none')} />}
      {adding === 'many' && <ImportMany onDone={() => setAdding('none')} />}

      {!shown.length ? (
        <div className="card text-center text-sm text-mist/60">{list.length ? 'Nada neste filtro.' : 'A carteira está vazia. Adicione um @ ou importe a lista dos favoritos do TikTok.'}</div>
      ) : (
        <ul className="grid gap-2">{shown.map((p) => <Row key={p.id} p={p} open={open === p.id} toggle={() => setOpen(open === p.id ? null : p.id)} />)}</ul>
      )}
      <p className="text-xs text-mist/45">Guardamos só o @, o nome de exibição e o acompanhamento. O conteúdo das conversas continua no TikTok.</p>
    </div>
  );
}

function Kpi({ label, value, hint, tone, onClick }: { label: string; value: number; hint: string; tone?: 'sun'; onClick?: () => void }) {
  const C = onClick ? 'button' : 'div';
  return <C onClick={onClick} className={`card !p-4 text-left ${tone === 'sun' ? '!border-sun/60 !bg-sun/10' : ''}`}><p className="text-[11px] font-semibold uppercase tracking-wider text-mist/55">{label}</p><p className={`mt-1 text-3xl font-bold ${tone === 'sun' ? 'text-sun' : ''}`}>{value}</p><p className="text-xs text-mist/45">{hint}</p></C>;
}

function Row({ p, open, toggle }: { p: Prospect; open: boolean; toggle: () => void }) {
  const { run, pending, msg } = useRun();
  const due = isDue(p);
  const contacted = () => run(() => patchProspect({ id: p.id, lastContactAt: today(), nextContactAt: plusDays(3), ...(p.stage === 'novo' ? { stage: 'primeiro_contato' } : {}) }), 'Contato registrado · próximo em 3 dias');
  return (
    <li className={`rounded-2xl border bg-deep transition ${due ? 'border-sun/50' : 'border-line'} ${open ? 'ring-1 ring-lilac/40' : ''}`}>
      <div className="flex items-center gap-3 p-3 sm:p-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lilac/15 font-bold uppercase text-lilac">{(p.displayName ?? p.tiktok).replace(/[^\p{L}\p{N}]/gu, '').charAt(0) || '@'}</span>
        <button onClick={toggle} className="min-w-0 flex-1 text-left" aria-expanded={open}>
          <p className="truncate font-semibold">{p.displayName ?? `@${p.tiktok}`}</p>
          <p className="truncate text-xs text-mist/55">{p.displayName ? `@${p.tiktok}` : label(PROSPECT_SOURCES, p.source)}{p.interest ? ` · ${p.interest}` : ''}</p>
        </button>
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${TEMP_TONE[p.temperature]}`}>{label(TEMPERATURES, p.temperature)}</span>
          <span className="chip">{label(PROSPECT_STAGES, p.stage)}</span>
        </div>
        <div className="shrink-0 text-right text-xs">
          {p.nextContactAt ? <p className={due ? 'font-semibold text-sun' : 'text-mist/60'}>{due ? 'Contatar' : 'Próximo'} {br(p.nextContactAt)}</p> : OPEN_STAGES.includes(p.stage) ? <p className="text-mist/40">sem data</p> : null}
          {p.owner && <p className="text-mist/40">{p.owner}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line/70 px-3 py-2 sm:px-4">
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold sm:hidden ${TEMP_TONE[p.temperature]}`}>{label(TEMPERATURES, p.temperature)}</span>
        <span className="chip sm:hidden">{label(PROSPECT_STAGES, p.stage)}</span>
        <a className="text-xs text-lilac underline" href={`https://www.tiktok.com/@${p.tiktok}`} target="_blank" rel="noopener noreferrer">Perfil ↗</a>
        <a className="text-xs text-lilac underline" href="https://www.tiktok.com/messages" target="_blank" rel="noopener noreferrer">Conversa ↗</a>
        <span className="flex-1" />
        {OPEN_STAGES.includes(p.stage) && <button className="rounded-full bg-sun/90 px-3 py-1 text-xs font-semibold text-night disabled:opacity-50" disabled={pending} onClick={contacted}>Falei hoje</button>}
        <button className="rounded-full border border-line px-3 py-1 text-xs text-mist/80" onClick={toggle}>{open ? 'Fechar' : 'Editar'}</button>
      </div>
      {msg && <p role="status" className={`px-4 pb-2 text-xs ${msg.ok ? 'text-lilac' : 'text-sun'}`}>{msg.t}</p>}
      {open && <Editor p={p} run={run} pending={pending} />}
    </li>
  );
}

function Editor({ p, run, pending }: { p: Prospect; run: ReturnType<typeof useRun>['run']; pending: boolean }) {
  const [f, setF] = useState({ displayName: p.displayName ?? '', stage: p.stage as string, temperature: p.temperature, owner: p.owner ?? '', interest: p.interest ?? '', nextContactAt: p.nextContactAt ?? '', notes: p.notes ?? '', lostReason: p.lostReason ?? '' });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="grid gap-3 border-t border-line/70 p-3 text-sm sm:grid-cols-2 sm:p-4 lg:grid-cols-4" onSubmit={(e) => { e.preventDefault(); run(() => patchProspect({ id: p.id, displayName: f.displayName || null, stage: f.stage, temperature: f.temperature, owner: f.owner || null, interest: f.interest || null, nextContactAt: f.nextContactAt || null, notes: f.notes || null, lostReason: f.stage === 'perdido' ? f.lostReason || null : null })); }}>
      <L t="Nome"><input className="field !py-2" maxLength={80} value={f.displayName} onChange={set('displayName')} /></L>
      <L t="Etapa"><select className="field !py-2" value={f.stage} onChange={set('stage')}>{PROSPECT_STAGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></L>
      <L t="Temperatura"><select className="field !py-2" value={f.temperature} onChange={set('temperature')}>{TEMPERATURES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></L>
      <L t="Responsável"><select className="field !py-2" value={f.owner} onChange={set('owner')}><option value="">Sem responsável</option>{OWNERS.map((o) => <option key={o}>{o}</option>)}</select></L>
      <L t="Interesse"><input className="field !py-2" maxLength={120} placeholder="Ex.: Mentoria Essencial, Shop" value={f.interest} onChange={set('interest')} /></L>
      <L t="Próximo contato"><input type="date" className="field !py-2" value={f.nextContactAt} onChange={set('nextContactAt')} /></L>
      {f.stage === 'perdido' && <L t="Motivo"><input className="field !py-2" maxLength={200} value={f.lostReason} onChange={set('lostReason')} /></L>}
      <L t="Notas" wide><textarea className="field min-h-20 !py-2" maxLength={2000} placeholder="Contexto, objeções, combinados" value={f.notes} onChange={set('notes')} /></L>
      <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-4">
        <button className="btn-sun !py-2" disabled={pending}>{pending ? 'Salvando…' : 'Salvar'}</button>
        <span className="text-xs text-mist/40">Origem: {label(PROSPECT_SOURCES, p.source)} · na carteira desde {new Date(p.createdAt).toLocaleDateString('pt-BR')}{p.lastContactAt ? ` · último contato ${br(p.lastContactAt)}` : ''}</span>
        <span className="flex-1" />
        <button type="button" className="text-xs text-sun underline" disabled={pending} onClick={() => { if (confirm(`Remover @${p.tiktok} da carteira?`)) run(() => removeProspect(p.id), 'Removido.'); }}>Remover</button>
      </div>
    </form>
  );
}
const L = ({ t, wide, children }: { t: string; wide?: boolean; children: React.ReactNode }) => <label className={`grid gap-1 ${wide ? 'sm:col-span-2 lg:col-span-4' : ''}`}><span className="text-xs text-mist/55">{t}</span>{children}</label>;

function AddOne({ onDone }: { onDone: () => void }) {
  const { run, pending, msg } = useRun();
  const [f, setF] = useState({ tiktok: '', displayName: '', temperature: 'morno', owner: '', interest: '', nextContactAt: '' });
  return (
    <form className="card grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-6" onSubmit={(e) => { e.preventDefault(); run(() => addProspect({ ...f, owner: f.owner || null, source: 'tiktok_favoritos' }), undefined, () => { setF({ ...f, tiktok: '', displayName: '', interest: '' }); }); }}>
      <L t="@ do TikTok *"><input className="field !py-2" required placeholder="@usuario ou link" value={f.tiktok} onChange={(e) => setF({ ...f, tiktok: e.target.value })} /></L>
      <L t="Nome"><input className="field !py-2" maxLength={80} value={f.displayName} onChange={(e) => setF({ ...f, displayName: e.target.value })} /></L>
      <L t="Temperatura"><select className="field !py-2" value={f.temperature} onChange={(e) => setF({ ...f, temperature: e.target.value })}>{TEMPERATURES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></L>
      <L t="Responsável"><select className="field !py-2" value={f.owner} onChange={(e) => setF({ ...f, owner: e.target.value })}><option value="">—</option>{OWNERS.map((o) => <option key={o}>{o}</option>)}</select></L>
      <L t="Próximo contato"><input type="date" className="field !py-2" value={f.nextContactAt} onChange={(e) => setF({ ...f, nextContactAt: e.target.value })} /></L>
      <div className="flex items-end gap-2"><button className="btn-sun !py-2" disabled={pending}>Adicionar</button><button type="button" className="text-xs text-mist/60 underline" onClick={onDone}>Fechar</button></div>
      {msg && <p role="status" className={`text-xs sm:col-span-2 lg:col-span-6 ${msg.ok ? 'text-lilac' : 'text-sun'}`}>{msg.t}</p>}
    </form>
  );
}

function ImportMany({ onDone }: { onDone: () => void }) {
  const { run, pending, msg } = useRun();
  const [text, setText] = useState(''); const [source, setSource] = useState('tiktok_favoritos');
  return (
    <form className="card grid gap-3 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => importProspects(text, source), undefined, () => setText('')); }}>
      <p className="text-mist/70">Cole um perfil por linha: <code>@usuario</code>, <code>@usuario | Nome</code> ou o link do perfil. Quem já está na carteira é ignorado.</p>
      <textarea className="field min-h-36 font-mono !text-sm" value={text} onChange={(e) => setText(e.target.value)} placeholder={'@perfil1 | Ana\n@perfil2\nhttps://www.tiktok.com/@perfil3'} />
      <div className="flex flex-wrap items-center gap-2">
        <select className="field !w-auto !py-2" value={source} onChange={(e) => setSource(e.target.value)} aria-label="Origem">{PROSPECT_SOURCES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <button className="btn-sun !py-2" disabled={pending || !text.trim()}>{pending ? 'Importando…' : 'Importar'}</button>
        <button type="button" className="text-xs text-mist/60 underline" onClick={onDone}>Fechar</button>
        {msg && <p role="status" className={`text-xs ${msg.ok ? 'text-lilac' : 'text-sun'}`}>{msg.t}</p>}
      </div>
    </form>
  );
}
