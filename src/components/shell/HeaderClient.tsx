'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { NAV } from '@/lib/nav';

/** Caminhos onde chamar para o diagnóstico atrapalha (a pessoa já está nele ou em área restrita). */
const NO_CTA = ['/diagnostico', '/resultado', '/admin', '/minha-rota'];
const hide = (p: string, list: string[]) => list.some((x) => p === x || p.startsWith(`${x}/`));

export function HeaderCta() {
  const p = usePathname() ?? '/';
  if (hide(p, NO_CTA)) return null;
  // No celular o menu e a barra fixa já chamam para o diagnóstico; aqui só a partir de sm, para o cabeçalho caber.
  return <Link href="/diagnostico" className="btn-sun hidden shrink-0 whitespace-nowrap !px-4 !py-2 sm:inline-flex">Fazer diagnóstico</Link>;
}

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const p = usePathname();
  useEffect(() => { setOpen(false); }, [p]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  return (
    <div className="lg:hidden">
      <button aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-mist">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-x-0 bottom-0 top-16 z-50 overflow-y-auto overscroll-contain bg-night px-5 pb-10 pt-4">
          <nav className="grid gap-1 text-lg">
            {NAV.map((n) => <Link key={n.href} href={n.href} className={`rounded-xl px-4 py-3 ${p === n.href ? 'bg-deep text-sun' : 'text-mist hover:bg-deep'}`}>{n.label}</Link>)}
            <Link href="/resultado" className="rounded-xl px-4 py-3 text-mist/70 hover:bg-deep">Meu resultado</Link>
          </nav>
          <Link href="/diagnostico" className="btn-sun mt-6 w-full justify-center !py-4">Descobrir minha rota gratuitamente</Link>
          <p className="mt-3 text-center text-xs text-mist/50">Gratuito · sem obrigação de contratar a mentoria</p>
        </div>, document.body,
      )}
    </div>
  );
}

/** Barra fixa no rodapé do celular, depois que a pessoa passa do primeiro botão. */
const NO_STICKY = [...NO_CTA, '/cadastro', '/analise-perfil', '/ebook', '/privacidade', '/termos'];
export function StickyCta() {
  const p = usePathname() ?? '/';
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => {
      const nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 700;
      setShow(window.scrollY > 650 && !nearEnd);
    };
    on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on);
  }, [p]);
  if (hide(p, NO_STICKY)) return null;
  return (
    <div aria-hidden={!show} className={`fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-night/95 px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 lg:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}>
      <div className="flex items-center gap-3">
        <p className="flex-1 text-xs leading-tight text-mist/70"><b className="block text-sm text-mist">Qual rota é a sua?</b>Grátis, sem cadastro</p>
        <Link href="/diagnostico" tabIndex={show ? 0 : -1} className="btn-sun shrink-0 !px-5 !py-3">Descobrir →</Link>
      </div>
    </div>
  );
}
