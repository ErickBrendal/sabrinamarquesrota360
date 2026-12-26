import Link from 'next/link';
import { SITE } from '@/config/site';
import { FOOTER_NAV } from '@/lib/nav';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line/60 py-10 text-sm text-mist/60">
      <div className="wrap grid gap-6 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-semibold text-mist">{SITE.name}</p>
          <p className="mt-1">{SITE.slogan}</p>
          <p className="mt-4 max-w-md text-xs">{SITE.disclaimer}</p>
        </div>
        {FOOTER_NAV.map((col, i) => (
          <div key={i} className="flex flex-col gap-2">{col.map((l) => <Link key={l.href} href={l.href} className="hover:text-mist">{l.label}</Link>)}</div>
        ))}
      </div>
    </footer>
  );
}
