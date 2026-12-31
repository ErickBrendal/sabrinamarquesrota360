import Link from 'next/link';
import { SITE } from '@/config/site';
import { FOOTER_NAV } from '@/lib/nav';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line/60 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-10 text-sm text-mist/60 lg:pb-10">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <p className="font-semibold text-mist">{SITE.name}</p>
          <p className="mt-1">{SITE.slogan}</p>
          <p className="mt-4 max-w-md text-xs">{SITE.disclaimer}</p>
        </div>
        {FOOTER_NAV.map((col, i) => (
          <div key={i} className="flex flex-col">{col.map((l) => <Link key={l.href} href={l.href} className="tap-row hover:text-mist">{l.label}</Link>)}</div>
        ))}
      </div>
    </footer>
  );
}
