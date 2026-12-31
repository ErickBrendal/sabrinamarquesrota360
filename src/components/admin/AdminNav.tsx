'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ADMIN_GROUPS, ADMIN_TABS } from '@/lib/nav';

// Navegação do painel: barra lateral fixa no computador; no tablet e no celular, um seletor de seção no topo.
export function AdminNav({ active, badges, who }: { active: string; badges: Record<string, number>; who: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  const current = ADMIN_TABS.find(([k]) => k === active)?.[1] ?? 'Início';
  const list = (onPick?: () => void) => (
    <nav aria-label="Seções do painel" className="grid gap-5">
      {ADMIN_GROUPS.map(([g, items]) => (
        <div key={g}>
          <p className="px-3 text-xs font-semibold uppercase tracking-[0.18em] text-mist/40">{g}</p>
          <ul className="mt-1 grid gap-0.5">{items.map(([k, l]) => (
            <li key={k}><Link href={`/admin?tab=${k}`} onClick={onPick} aria-current={active === k ? 'page' : undefined}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition ${active === k ? 'bg-sun font-semibold text-night' : 'text-mist/80 hover:bg-white/5'}`}>
              <span>{l}</span>{badges[k] ? <span className={`min-w-6 rounded-full px-1.5 text-center text-xs font-bold ${active === k ? 'bg-night text-sun' : 'bg-sun/90 text-night'}`}>{badges[k]}</span> : null}
            </Link></li>))}</ul>
        </div>))}
    </nav>
  );
  const total = Object.values(badges).reduce((a, b) => a + b, 0);
  return (
    <>
      <aside className="hidden lg:block">
        <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pb-6 pr-2">
          <p className="px-3 text-sm text-mist/50">Olá, <b className="text-mist">{who}</b></p>
          <div className="mt-4">{list()}</div>
        </div>
      </aside>
      <div className="sticky top-16 z-30 -mx-5 border-b border-line bg-night/95 px-5 py-2 backdrop-blur sm:-mx-8 sm:px-8 lg:hidden">
        <button onClick={() => setOpen(true)} className="flex w-full items-center justify-between rounded-xl border border-line bg-deep px-4 py-3 text-left" aria-haspopup="dialog">
          <span><span className="block text-xs uppercase tracking-wider text-mist/45">Painel · {who}</span><span className="font-semibold">{current}</span></span>
          <span className="flex items-center gap-2 text-sm text-mist/70">{total ? <span className="rounded-full bg-sun px-2 text-xs font-bold text-night">{total}</span> : null}Seções ▾</span>
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Seções do painel">
          <button className="absolute inset-0 bg-black/60" aria-label="Fechar" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-3xl border-t border-line bg-night p-5 pb-8 md:inset-x-auto md:right-0 md:top-0 md:max-h-none md:w-96 md:rounded-none md:border-l md:border-t-0">
            <div className="mb-4 flex items-center justify-between"><p className="font-semibold">Seções</p><button className="rounded-full border border-line px-3 py-1 text-sm" onClick={() => setOpen(false)}>Fechar</button></div>
            <div className="md:[&_nav]:gap-6">{list(() => setOpen(false))}</div>
          </div>
        </div>
      )}
    </>
  );
}
