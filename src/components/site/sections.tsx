/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { Compass } from '@/components/shell/Compass';
import { FREE_VS_PAID, asset, type Offer } from '@/config/site';
import { methodologyV1 } from '@/lib/rota/methodology.v1';
import { RADAR_SOURCES } from '@/lib/radar/sources';

export const ROTA_STEPS = [
  { k: 'R', t: 'Reconhecer', d: 'Mapear repertório, interesses, disponibilidade, habilidades, restrições e situação da conta.', e: 'Diagnóstico e linha de base' },
  { k: 'O', t: 'Orientar', d: 'Definir público, promessa editorial, nicho, formato prioritário e indicadores.', e: 'Posicionamento e rota de 30 dias' },
  { k: 'T', t: 'Transformar', d: 'Executar vídeos, lives, comunidade e testes de oferta com conformidade e frequência sustentável.', e: 'Portfólio e rotina operacional' },
  { k: 'A', t: 'Acelerar', d: 'Analisar evidências, aprimorar o que funciona e descartar experimentos fracos.', e: 'Painel e plano de evolução' },
];

const ROUTE_ICON: Record<string, string> = { LIVE: '◉', CONTENT: '▶', GROWTH: '↗', SHOP: '◈', IA: '✦', BUSINESS: '◆' };

export function RotaSteps() {
  return (
    <section className="wrap py-16">
      <p className="eyebrow">O método</p>
      <h2 className="h2 mt-3 max-w-2xl">Não existe uma única rota ideal. Existe a rota certa para o seu momento.</h2>
<p className="mt-6 text-xs text-mist/50 md:hidden">Deslize para o lado →</p>
      <div className="snap-row mt-3 md:mt-10 md:grid md:grid-cols-4 md:gap-4">
        {ROTA_STEPS.map((s) => (
          <div key={s.k} className="card snap-item">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sun text-xl font-extrabold text-night">{s.k}</div>
            <h3 className="mt-5 text-lg font-semibold">{s.t}</h3>
            <p className="mt-2 text-sm text-mist/70">{s.d}</p>
            <p className="mt-4 text-xs font-semibold text-lilac">Entrega: {s.e}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-mist/60">Se uma etapa falhar, volte à anterior. O ciclo é contínuo.</p>
    </section>
  );
}

export function SixRoutes() {
  return (
    <section className="wrap py-16">
      <p className="eyebrow">As seis rotas</p>
      <h2 className="h2 mt-3">Seis caminhos, uma bússola.</h2>
<p className="mt-6 text-xs text-mist/50 md:hidden">Deslize para o lado →</p>
      <div className="snap-row mt-3 md:mt-10 md:grid md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {methodologyV1.routes.map((r) => (
          <div key={r.id} className="card snap-item group transition hover:border-lilac/70">
            <div className="flex items-center justify-between">
              <span className="text-2xl text-sun">{ROUTE_ICON[r.id]}</span>
              <span className="chip">{r.id}</span>
            </div>
            <h3 className="mt-4 text-xl font-semibold">{r.name}</h3>
            <p className="mt-2 text-sm text-mist/70">{r.short}</p>
            <p className="mt-4 text-xs text-mist/50">Indicador-foco: <span className="text-mist/80">{r.focusMetric}</span></p>
            {r.requires?.length ? <p className="mt-1 text-xs text-mist/50">Depende de: {r.requires.map((x) => x.label).join(', ')}</p> : null}
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    ['1', 'Responda com calma', 'Oito blocos curtos, uma pergunta por vez. As próximas perguntas se adaptam às suas respostas. Dá para voltar e revisar.'],
    ['2', 'Receba o seu mapa', 'Afinidade, prontidão e acesso nas seis rotas, a rota para começar agora, nichos para testar e as modalidades de live mais coerentes.'],
    ['3', 'Cumpra a primeira missão', 'Uma ação simples para esta semana, um plano de 7 dias ajustado ao seu tempo e trilhas da ROTA Academy.'],
  ];
  return (
    <section className="wrap py-16">
      <div className="card rings relative overflow-hidden p-8 md:p-12">
        <p className="eyebrow">Bússola do Criador 360°</p>
        <h2 className="h2 mt-3 max-w-2xl">Como funciona o diagnóstico gratuito</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map(([n, t, d]) => (
            <div key={n}>
              <p className="text-5xl font-extrabold text-sun/90">{n}</p>
              <h3 className="mt-3 text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-mist/70">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-xl border border-lilac/30 bg-night/60 p-4 text-sm text-mist/70">
          <strong className="text-mist">Transparência:</strong> o diagnóstico usa o que você declara. Ele não acessa sua conta e não é uma auditoria. A pontuação vem de regras fixas e versionadas; a inteligência artificial só explica o resultado, com base em fontes oficiais revisadas.
        </div>
        <Link href="/diagnostico" className="btn-sun mt-8">Descobrir minha rota gratuitamente</Link>
      </div>
    </section>
  );
}

export function FreeVsPaid() {
  return (
    <section className="wrap py-16">
      <p className="eyebrow">Diagnóstico e mentoria</p>
      <h2 className="h2 mt-3 max-w-2xl">O gratuito mostra a direção. A mentoria caminha com você.</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="card">
          <h3 className="text-lg font-semibold">Bússola gratuita</h3>
          <ul className="mt-4 space-y-2 text-sm text-mist/80">{FREE_VS_PAID.free.map((x) => <li key={x} className="flex gap-2"><span className="text-lilac">✓</span>{x}</li>)}</ul>
        </div>
        <div className="card border-sun/50">
          <h3 className="text-lg font-semibold">Consultoria e mentoria ROTA</h3>
          <ul className="mt-4 space-y-2 text-sm text-mist/80">{FREE_VS_PAID.paid.map((x) => <li key={x} className="flex gap-2"><span className="text-sun">★</span>{x}</li>)}</ul>
          <Link href="/servicos" className="btn-ghost mt-6">Ver serviços</Link>
        </div>
      </div>
    </section>
  );
}

export function RadarSection({ lastCheck = '22/12/2026' }: { lastCheck?: string }) {
  return (
    <section className="wrap py-16">
      <div className="card grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-center">
        <div>
          <p className="eyebrow">Sempre atualizado</p>
          <h2 className="h2 mt-3">Radar de diretrizes oficiais</h2>
          <p className="mt-4 text-mist/70">Regras do TikTok mudam. Monitoramos {RADAR_SOURCES.length} páginas oficiais (diretrizes, LIVE, presentes, TikTok Shop, Studio e conteúdo gerado por IA). Quando algo muda, a equipe revisa e atualiza a base antes de qualquer recomendação.</p>
          <p className="mt-4 text-xs text-mist/50">Última revisão das fontes: {lastCheck}. Exigências como idade, seguidores e elegibilidade são sempre conferidas na fonte oficial.</p>
        </div>
        <div>
          <ul className="hidden gap-2 text-sm md:grid md:grid-cols-2">
            {RADAR_SOURCES.slice(0, 10).map((s) => <li key={s.id} className="truncate rounded-lg border border-line bg-night/50 px-3 py-2 text-mist/70" title={s.titulo}>{s.titulo}</li>)}
          </ul>
          <details className="md:hidden">
            <summary className="cursor-pointer text-sm text-lilac underline">Ver as fontes monitoradas</summary>
            <ul className="mt-3 grid gap-2 text-sm">
              {RADAR_SOURCES.slice(0, 10).map((s) => <li key={s.id} className="truncate rounded-lg border border-line bg-night/50 px-3 py-2 text-mist/70" title={s.titulo}>{s.titulo}</li>)}
            </ul>
          </details>
        </div>
      </div>
    </section>
  );
}

export const FAQ = [
  ['Qual a diferença entre a Bússola e a Análise de Perfil?', 'A Bússola é gratuita e automática: em poucos minutos mostra sua rota, primeira missão e plano de 7 dias. A Análise de Perfil é avaliada pessoalmente por Sabrina e Erick, que voltam com direcionamento de nicho, formato de LIVE e monetização.'],
  ['Como funciona a compra do e-book?', 'Você informa nome e e-mail, recebe um Pix com o valor e o código do pedido e paga no app do seu banco. Assim que a equipe confirma o pagamento, o PDF é enviado para o seu e-mail.'],
  ['O que a ROTA IA faz com o que eu escrevo?', 'Ela responde dúvidas sobre o método e indica o próximo passo. A conversa não é gravada pelo site e não deve conter dados pessoais. A IA não muda pontuações nem promete resultados.'],
  ['Vocês acessam minha conta do TikTok?', 'Não. Usamos só o que você responde e o que é público no seu perfil. Um link de perfil não é auditoria da conta, e nunca pedimos senha.'],
  ['Existe garantia de crescimento?', 'Não. Ninguém pode garantir seguidores, presentes, vendas ou renda. O método organiza testes e decisões com base em evidências e nas regras oficiais.'],
  ['Menores de 18 anos podem participar?', 'Lives, presentes e TikTok Shop são recursos para adultos. Para menores, orientamos conteúdo com apoio de um responsável e não recomendamos essas rotas.'],
];

export function FaqSection() {
  return (
    <section className="wrap py-16">
      <p className="eyebrow">Perguntas frequentes</p>
      <div className="mt-6 divide-y divide-line rounded-2xl border border-line">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group p-5">
            <summary className="cursor-pointer list-none font-semibold marker:hidden">{q}<span className="float-right text-lilac transition group-open:rotate-45">+</span></summary>
            <p className="mt-3 text-sm text-mist/70">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="wrap py-16 text-center">
      <Compass size={56} className="mx-auto" />
      <h2 className="h2 mx-auto mt-6 max-w-2xl">Seu potencial. Sua direção. Sua evolução.</h2>
      <p className="lead mx-auto mt-4 max-w-xl">Descubra qual rota faz sentido para você agora.</p>
      <Link href="/diagnostico" className="btn-sun mt-8">Descobrir minha rota gratuitamente</Link>
    </section>
  );
}

export function OfferCards({ offers, kind, ebookPrice }: { offers: Offer[]; kind: Offer['kind']; ebookPrice?: number }) {
  const list = offers.filter((o) => o.kind === kind);
  return (
    <div className="mt-10 grid gap-4 md:grid-cols-2">
      {list.map((o) => (
        <div key={o.id} className="card flex flex-col">
          {o.id === 'ebook-rota' && (
            <img src={asset('brand/capa-ebook.jpg')} alt="Capa do e-book Rota do Criador 360°" className="mb-5 h-56 w-40 rounded-lg object-cover shadow-lg" />
          )}
          <h3 className="text-xl font-semibold">{o.name}</h3>
          <p className="mt-2 text-sm text-mist/70">{o.summary}</p>
          <ul className="mt-4 space-y-1 text-sm text-mist/80">{o.includes.map((x) => <li key={x}>• {x}</li>)}</ul>
          <div className="mt-auto flex items-center justify-between pt-6">
            <span className="text-sm font-semibold text-sun">{o.id === 'ebook-rota' && ebookPrice ? `${ebookPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} no Pix` : o.price ? o.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Valor sob consulta'}</span>
            {o.id === 'ebook-rota' && ebookPrice ? <Link href="/ebook" className="btn-sun !py-2">Comprar no Pix</Link>
              : !o.available ? <span className="chip">Em breve</span>
              : o.checkoutUrl ? <a href={o.checkoutUrl} className="btn-sun !py-2" rel="noopener noreferrer" target="_blank">Quero este</a>
              : <Link href={`/cadastro?oferta=${o.id}`} className="btn-sun !py-2">Tenho interesse</Link>}
          </div>
          {o.available && !o.checkoutUrl && <p className="mt-3 text-right text-xs text-mist/50">ou <Link href="/diagnostico" className="inline-block py-3 underline">comece pela Bússola gratuita</Link></p>}
        </div>
      ))}
    </div>
  );
}
