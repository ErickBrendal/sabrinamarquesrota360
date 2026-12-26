import Link from 'next/link';
import { TRILHAS } from '@/lib/academy/trilhas';

const NAME: Record<string, string> = { BASE: 'Base', LIVE: 'Rota LIVE', CONTENT: 'Rota CONTENT', GROWTH: 'Rota GROWTH', SHOP: 'Rota SHOP', IA: 'Rota IA', BUSINESS: 'Rota BUSINESS' };

export function Academy() {
  return (
    <>
      <section className="wrap pt-16">
        <p className="eyebrow">ROTA Academy</p>
        <h1 className="h1 mt-3 max-w-3xl">Trilhas para sair do diagnóstico e entrar em ação.</h1>
        <p className="lead mt-6 max-w-2xl">Cada trilha nasce do e-book oficial Rota do Criador 360° e tem objetivo, exercício prático e critério de conclusão. O resultado da Bússola indica por onde começar.</p>
        <nav className="mt-8 flex gap-2 overflow-x-auto pb-2" aria-label="Trilhas">{TRILHAS.map((t) => <a key={t.id} href={`#${t.id}`} className="chip shrink-0 hover:border-lilac">{NAME[t.rota]}</a>)}</nav>
      </section>
      <section className="wrap space-y-6 py-10">
        {TRILHAS.map((t) => (
          <article key={t.id} id={t.id} className="card scroll-mt-24">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs font-semibold uppercase tracking-wider text-lilac">{NAME[t.rota]} · etapa {t.etapa} · {t.nivel}</p><h2 className="mt-1 text-2xl font-bold">{t.titulo}</h2><p className="mt-1 text-sm text-mist/60">Para: {t.paraQuem}</p></div>
              <span className="chip">{t.aulas.length} aulas</span>
            </div>
            <ol className="mt-5 grid gap-3 lg:grid-cols-3">
              {t.aulas.map((a, i) => (
                <li key={a.id} className="rounded-2xl border border-line bg-night/60 p-4">
                  <p className="text-xs font-bold text-sun">AULA {i + 1} · e-book p. {a.paginas}</p>
                  <h3 className="mt-1 font-semibold">{a.titulo}</h3>
                  <p className="mt-2 text-sm text-mist/80"><span className="text-mist/50">Objetivo:</span> {a.objetivo}</p>
                  <p className="mt-1 text-sm text-mist/70">{a.conteudo}</p>
                  <p className="mt-3 text-sm"><span className="font-semibold text-lilac">Exercício:</span> {a.exercicio}</p>
                  <p className="mt-1 text-xs text-mist/60">Concluída quando: {a.concluiQuando}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm"><span className="font-semibold">Próximo passo:</span> <span className="text-mist/80">{t.proximoPasso}</span></p>
          </article>
        ))}
        <div className="card text-sm text-mist/70">O conteúdo completo de cada aula está no e-book Rota do Criador 360° (ver <Link href="/produtos" className="text-lilac underline">Produtos</Link>). Material independente, sem vínculo ou endosso do TikTok; regras da plataforma mudam e devem ser conferidas nas fontes oficiais.</div>
      </section>
    </>
  );
}
