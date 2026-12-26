import Link from 'next/link';
import { Compass } from './Compass';
import { NAV } from '@/lib/nav';


export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-night/85 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 whitespace-nowrap font-bold tracking-tight">
          <Compass size={30} /> <span>Rota do Criador <span className="text-sun">360°</span></span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-mist/80 md:flex">
          {NAV.map((n) => <Link key={n.href} href={n.href} className="hover:text-mist">{n.label}</Link>)}
        </nav>
        <Link href="/diagnostico" className="btn-sun shrink-0 whitespace-nowrap !px-4 !py-2"><span className="hidden sm:inline">Fazer diagnóstico</span><span className="sm:hidden">Diagnóstico</span></Link>
      </div>
    </header>
  );
}
