import { FinalCta, RotaSteps, SixRoutes } from '@/components/site/sections';
import { methodologyV1 } from '@/lib/rota/methodology.v1';

export const metadata = { title: 'Metodologia ROTA' };
const DIM_LABEL: Record<string, string> = { objetivos: 'Objetivos declarados', interesses: 'Interesses e repertório', comunicacao: 'Comunicação', estrutura: 'Estrutura e disponibilidade', experiencia: 'Experiência', formato: 'Formato preferido' };

export default function Page() {
  const m = methodologyV1;
  return (
    <>
      <section className="wrap pt-16">
        <p className="eyebrow">Metodologia</p>
        <h1 className="h1 mt-3 max-w-3xl">Método ROTA e Bússola do Criador 360°</h1>
        <p className="lead mt-6 max-w-2xl">A pontuação é calculada por regras fixas e versionadas (versão {m.version}). A mesma resposta gera sempre o mesmo resultado. Respostas “ainda não sei” não viram nota zero: reduzem a confiança do diagnóstico.</p>
      </section>
      <RotaSteps />
      <section className="wrap py-10">
        <h2 className="h2">Como a pontuação é composta</h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(m.weights).map(([k, w]) => (
            <div key={k} className="card">
              <div className="flex items-baseline justify-between"><span className="font-semibold">{DIM_LABEL[k]}</span><span className="text-2xl font-bold text-sun">{w}%</span></div>
              <div className="mt-3 h-2 rounded-full bg-night"><div className="h-2 rounded-full bg-lilac" style={{ width: `${w * 4}%` }} /></div>
            </div>
          ))}
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-4">
          {m.bands.map((b) => <div key={b.key} className="card text-center"><p className="text-sm text-mist/60">a partir de {b.min}</p><p className="mt-1 font-semibold">{b.label}</p></div>)}
        </div>
      </section>
      <SixRoutes />
      <section className="wrap py-10">
        <h2 className="h2">As 14 modalidades de LIVE e conteúdo</h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {m.modalities.map((x) => (
            <div key={x.id} className="card">
              <div className="flex items-center justify-between"><h3 className="font-semibold">{x.name}</h3>{x.isLive ? <span className="chip">LIVE</span> : <span className="chip">conteúdo</span>}</div>
              <p className="mt-2 text-sm text-mist/70">{x.howTo}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap py-10">
        <div className="card text-sm text-mist/70">
          <h2 className="text-lg font-semibold text-mist">Regras de segurança do diagnóstico</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>Menores de 18 anos não recebem recomendação de LIVE, presentes ou monetização.</li>
            <li>LIVE não é recomendada para quem prefere não aparecer; outras rotas são priorizadas.</li>
            <li>Rotas que dependem de acesso (LIVE, TikTok Shop) aparecem como “depende de acesso” até o recurso estar liberado.</li>
            <li>Não existe garantia de seguidores, presentes, vendas ou renda. Práticas proibidas nunca são sugeridas.</li>
          </ul>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
