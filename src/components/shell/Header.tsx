import Link from 'next/link';
import { Compass } from './Compass';
import { NAV } from '@/lib/nav';
import { HeaderCta, MobileMenu } from './HeaderClient';

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-night/85 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex min-h-11 items-center gap-2 whitespace-nowrap font-bold tracking-tight">
          <Compass size={30} /> <span>Rota do Criador <span className="text-sun">360°</span></span>
        </Link>
        <nav className="hidden items-center gap-5 whitespace-nowrap text-sm text-mist/80 lg:flex xl:gap-7">
          {NAV.map((n) => <Link key={n.href} href={n.href} className="tap-row hover:text-mist">{n.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2"><HeaderCta /><MobileMenu /></div>
      </div>
    </header>
  );
}
