import Link from 'next/link';
import { SITE } from '@/config/site';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line/60 py-10 text-sm text-mist/60">
      <div className="wrap grid gap-6 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-semibold text-mist">{SITE.name}</p>
          <p className="mt-1">{SITE.slogan}</p>
          <p className="mt-4 max-w-md text-xs">{SITE.disclaimer}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/diagnostico">Bússola do Criador 360°</Link>
          <Link href="/metodologia">Metodologia ROTA</Link>
          <Link href="/produtos">Produtos</Link>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/termos">Termos de uso</Link>
          <Link href="/resultado">Meu resultado</Link>
        </div>
      </div>
    </footer>
  );
}
