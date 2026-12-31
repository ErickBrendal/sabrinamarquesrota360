/* eslint-disable @next/next/no-img-element */
// Seções de vitrine com as fotos dos mentores (uso autorizado por Sabrina Marques e Erick Almeida).
import Link from 'next/link';
import { asset, SITE } from '@/config/site';
import { methodologyV1 } from '@/lib/rota/methodology.v1';
import { Compass } from '../shell/Compass';

const ICON: Record<string, string> = { LIVE: '◉', CONTENT: '▶', GROWTH: '↗', SHOP: '◈', IA: '✦', BUSINESS: '◆' };

/** Anel de 360 marcações, como no vídeo de apresentação da ROTA. */
function TickRing({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 120 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
      {ticks.map((i) => {
        const a = (i / 120) * 2 * Math.PI; const long = i % 10 === 0;
        const r1 = long ? 178 : 186, r2 = 196;
        return <line key={i} x1={200 + r1 * Math.cos(a)} y1={200 + r1 * Math.sin(a)} x2={200 + r2 * Math.cos(a)} y2={200 + r2 * Math.sin(a)} stroke={long ? '#FFD60A' : '#BD9BFF'} strokeOpacity={long ? 0.9 : 0.35} strokeWidth={long ? 2 : 1} />;
      })}
    </svg>
  );
}

export function Hero() {
  const routes = methodologyV1.routes;
  return (
    <section className="relative isolate overflow-hidden">
      <div className="noise absolute inset-0 -z-10 opacity-60" />
      <div className="glow absolute -right-40 -top-20 -z-10 h-[46rem] w-[46rem]" />
      <div className="wrap grid items-center gap-10 py-14 md:grid-cols-[1.1fr_0.9fr] md:gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-20">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip border-sun/50 text-sun"><span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-[#ff3b5c]" />Sabrina ao vivo todos os dias · 19h às 22h30</span>
          </div>
          <h1 className="h1 mt-6">Descubra qual caminho faz sentido para você <span className="text-sun">no TikTok.</span></h1>
          <p className="lead mt-6 max-w-xl">Encontre seu nicho, conheça seu potencial para lives, conteúdo ou vendas e receba um plano personalizado para começar.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/diagnostico" className="btn-sun !px-7 !py-4 !text-base">Descobrir minha rota gratuitamente →</Link>
            <Link href="/analise-perfil" className="btn-ghost !py-4">Pedir análise de perfil</Link>
          </div>
          <p className="mt-3 text-sm text-mist/60">Sem obrigação de contratar a mentoria.</p>
          <div className="mt-8 flex items-center gap-4">
            <div className="flex shrink-0 -space-x-3">
              <img src={asset('brand/sabrina-rota.webp')} alt="" className="h-12 w-12 rounded-full ring-2 ring-night" />
              <img src={asset('brand/erick-rota.webp')} alt="" className="h-12 w-12 rounded-full ring-2 ring-night" />
            </div>
            <p className="text-sm text-mist/70">Com <strong className="text-mist">Sabrina Marques</strong> e <strong className="text-mist">Erick Almeida</strong> · sem cadastro, sem telefone para ver o resultado</p>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[26rem] md:max-w-none lg:mb-10 lg:max-w-[34rem]">
          <TickRing className="absolute inset-0 animate-orbit" />
          <div className="rings absolute inset-[6%] rounded-full" />
          <div className="absolute inset-[10%] rounded-full border border-dashed border-lilac/25 animate-orbit-rev" />
          {routes.map((r, i) => {
            const a = (i / routes.length) * 2 * Math.PI - Math.PI / 2;
            return (
              <div key={r.id} className="absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-full border border-line bg-night/90 px-3 py-1.5 text-xs font-semibold shadow-lg backdrop-blur"
                style={{ left: `${50 + 47 * Math.cos(a)}%`, top: `${50 + 47 * Math.sin(a)}%` }}>
                <span className="text-sun">{ICON[r.id]}</span> {r.id}
              </div>
            );
          })}
          <div className="absolute inset-[19%] animate-float">
            <img src={asset('brand/sabrina-rota.webp')} alt="Sabrina Marques, idealizadora da Rota do Criador 360°" className="h-full w-full rounded-full drop-shadow-[0_25px_60px_rgba(189,155,255,.45)]" />
          </div>
          <div className="absolute left-[56%] top-[74%] z-20 w-[24%]">
            <img src={asset('brand/erick-rota.webp')} alt="Erick Almeida, Papo Tech, tecnologia da ROTA" className="w-full rounded-full drop-shadow-[0_15px_40px_rgba(0,0,0,.6)]" />
          </div>
          <div className="absolute -left-6 top-[80%] z-20 hidden w-44 rounded-2xl border border-line bg-night/90 p-4 shadow-2xl backdrop-blur lg:block">
            <p className="text-xs font-semibold uppercase tracking-wider text-lilac">Exemplo de mapa</p>
            <p className="mt-1 text-lg font-bold">Rota LIVE <span className="text-sun">89</span></p>
            <p className="text-xs text-mist/50">afinidade</p>
            {[['LIVE', 89], ['CONTENT', 56], ['GROWTH', 44]].map(([n, v]) => (
              <div key={n} className="mt-2"><div className="flex justify-between text-xs text-mist/60"><span>{n}</span><span>{v}</span></div><div className="h-1.5 rounded-full bg-deep"><div className={`h-1.5 rounded-full ${n === 'LIVE' ? 'bg-sun' : 'bg-lilac'}`} style={{ width: `${v}%` }} /></div></div>
            ))}
            <p className="mt-2 text-xs text-mist/40">Ilustração com perfil fictício</p>
          </div>
        </div>
      </div>
      <div className="border-y border-line/70 bg-deep/60 py-4">
        <div className="wrap flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm text-mist/70">
          {['Reconhecer', 'Orientar', 'Transformar', 'Acelerar'].map((w, i) => <span key={w} className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-sun text-xs font-extrabold text-night">{w[0]}</span>{w}{i < 3 && <span className="ml-6 hidden text-line sm:inline">—</span>}</span>)}
        </div>
      </div>
    </section>
  );
}

export function Founders() {
  return (
    <section className="wrap py-20">
      <p className="eyebrow">Quem está por trás</p>
      <h2 className="h2 mt-3 max-w-3xl">Prática de quem está ao vivo todos os dias. Método e tecnologia de quem trabalha com dados.</h2>
      <div className="mt-12 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <article className="group relative overflow-hidden rounded-3xl border border-line bg-deep">
          <div className="grid sm:grid-cols-[1fr_1.1fr]">
            <div className="relative min-h-80 overflow-hidden">
              <img src={asset('brand/sabrina-retrato.jpg')} alt="Retrato de Sabrina Marques" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-deep via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-transparent sm:to-deep" />
            </div>
            <div className="relative p-7 sm:p-9">
              <p className="text-sm font-semibold text-sun">Idealizadora</p>
              <h3 className="mt-1 text-3xl font-bold">Sabrina Marques</h3>
              <p className="mt-4 text-mist/80">Criadora e streamer no TikTok, ao vivo todos os dias das 19h às 22h30. Ensina na prática a fazer lives, liberar a vitrine e vender com responsabilidade — o que funciona ela testa antes na própria conta.</p>
              <blockquote className="mt-6 border-l-2 border-sun pl-4 text-lg font-medium leading-snug">Idealizou a Rota do Criador 360° para ajudar cada criador a decidir por onde começar.</blockquote>
              <div className="mt-6 flex flex-wrap gap-2"><span className="chip">LIVE</span><span className="chip">TikTok Shop</span><span className="chip">Semana da Vitrine</span></div>
            </div>
          </div>
        </article>
        <article className="group relative overflow-hidden rounded-3xl border border-line bg-[#0d0a24]">
          <img src={asset('brand/papotech-waves.jpg')} alt="" className="absolute inset-x-0 bottom-0 h-2/3 w-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d0a24] via-[#0d0a24]/70 to-transparent" />
          <div className="relative flex h-full flex-col p-7 sm:p-9">
            <img src={asset('brand/erick-rota.webp')} alt="Erick Almeida, Papo Tech" className="h-32 w-32 rounded-full shadow-[0_0_50px_-5px_rgba(189,155,255,.7)]" />
            <p className="mt-6 text-sm font-semibold text-lilac">Tecnologia e IA · Papo Tech</p>
            <h3 className="mt-1 text-3xl font-bold">Erick Almeida</h3>
            <p className="mt-4 text-mist/80">Especialista em CRM, dados e inteligência artificial, à frente do Papo Tech. Construiu a tecnologia da ROTA: a Bússola, a ROTA IA, o Radar de diretrizes e o painel que acompanha cada mentorado.</p>
            <div className="mt-auto flex flex-wrap gap-2 pt-6"><span className="chip">Rota IA</span><span className="chip">Dados</span><span className="chip">Automação</span></div>
          </div>
        </article>
      </div>
    </section>
  );
}

const WEEK = [
  ['SEG', 'Do zero à liberação da vitrine'],
  ['TER', 'Vitrine, produtos e amostras'],
  ['QUA', 'Saúde da conta, diretrizes e violações'],
  ['QUI', 'Live Shop, vídeos POV e TikTok Studio'],
  ['SEX', 'Gancho, CTA, descrição e agendamento'],
  ['SÁB', 'Tema livre'],
  ['DOM', 'Tema livre'],
];

export function LiveWeek() {
  return (
    <section className="relative overflow-hidden py-20">
      <div className="glow absolute -left-40 top-10 -z-10 h-[40rem] w-[40rem]" />
      <div className="wrap grid items-center gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div className="relative mx-auto w-full max-w-[15rem] sm:max-w-sm">
          <div className="absolute -inset-4 rotate-3 rounded-[2rem] bg-gradient-to-br from-lilac/40 to-sun/30 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] border-4 border-deep shadow-2xl">
            <img src={asset('brand/sabrina-live.jpg')} alt="Chamada da live de interação da Sabrina" className="w-full" />
          </div>
          <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#ff3b5c] px-5 py-2 text-sm font-bold shadow-xl">● AO VIVO · 19h às 22h30</div>
        </div>
        <div>
          <p className="eyebrow">Semana da Vitrine</p>
          <h2 className="h2 mt-3">Uma regra de ensino por dia. Uma live por noite.</h2>
          <p className="lead mt-4">O cronograma que a Sabrina já usa nos stories vira a porta de entrada da Rota SHOP: sete dias para sair do zero e abrir a vitrine com segurança.</p>
          <ol className="mt-8 grid gap-2">
            {WEEK.map(([d, t], i) => (
              <li key={d} className={`flex items-center gap-3 rounded-2xl border px-3 py-2 text-sm sm:gap-4 sm:px-4 sm:py-3 sm:text-base ${i < 5 ? 'border-line bg-deep' : 'border-dashed border-line/70'}`}>
                <span className={`flex h-9 w-9 shrink-0 sm:h-11 sm:w-11 items-center justify-center rounded-xl text-xs font-extrabold ${i < 5 ? 'bg-sun text-night' : 'bg-night text-mist/60'}`}>{d}</span>
                <span className="font-medium">{t}</span>
                <span className="ml-auto hidden text-xs text-mist/50 sm:inline">+ LIVE</span>
              </li>
            ))}
          </ol>
          <Link href="/produtos" className="btn-ghost mt-8">Conhecer a Semana da Vitrine</Link>
        </div>
      </div>
    </section>
  );
}

export function Dial() {
  return (
    <section className="wrap py-20">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-deep p-8 md:p-14">
        <div className="grid items-center gap-10 md:grid-cols-[1fr_0.8fr]">
          <div>
            <p className="eyebrow">Por que 360°?</p>
            <h2 className="h2 mt-3">Em qualquer nicho, da escolha do primeiro tema até a profissionalização.</h2>
            <p className="lead mt-4">A Bússola avalia três coisas em cada rota: <strong className="text-mist">afinidade</strong> (combina com você), <strong className="text-mist">prontidão</strong> (dá para executar agora) e <strong className="text-mist">acesso</strong> (o recurso existe para a sua conta). Regras fixas e versionadas: a mesma resposta dá sempre o mesmo resultado.</p>
            <Link href="/diagnostico" className="btn-ghost mt-8">Descobrir minha rota gratuitamente</Link>
          </div>
          <div className="relative mx-auto hidden aspect-square w-full max-w-xs md:block">
            <TickRing className="absolute inset-0 animate-orbit-rev" />
            <div className="absolute inset-[18%] flex items-center justify-center rounded-full border border-lilac/40 bg-night">
              <div className="animate-needle"><Compass size={130} /></div>
            </div>
            <p className="absolute inset-x-0 -bottom-2 text-center text-5xl font-extrabold text-sun/90">360°</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FinalCtaFaces() {
  return (
    <section className="wrap py-20">
      <div className="relative overflow-hidden rounded-3xl border border-sun/40 bg-gradient-to-br from-deep via-[#2a1f5c] to-deep p-10 text-center md:p-16">
        <div className="rings absolute left-1/2 top-1/2 h-[60rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full" />
        <div className="relative">
          <div className="mx-auto flex w-fit -space-x-5">
            <img src={asset('brand/sabrina-rota.webp')} alt="Sabrina Marques" className="h-24 w-24 rounded-full ring-4 ring-deep" />
            <img src={asset('brand/erick-rota.webp')} alt="Erick Almeida" className="h-24 w-24 rounded-full ring-4 ring-deep" />
          </div>
          <h2 className="h2 mx-auto mt-8 max-w-2xl">{SITE.slogan}</h2>
          <p className="lead mx-auto mt-4 max-w-xl">Você não precisa dominar tudo para começar. Descubra qual rota faz sentido agora.</p>
          <Link href="/diagnostico" className="btn-sun mt-8 !px-8 !py-4 !text-base">Descobrir minha rota gratuitamente →</Link>
          <p className="mt-4 text-sm text-mist/70">Já quer fazer parte da mentoria? <Link href="/cadastro" className="text-sun underline">Faça seu cadastro</Link>.</p>
          <p className="mt-3 text-sm text-mist/60">Sem obrigação de contratar a mentoria.</p>
          <p className="mt-4 text-xs text-mist/50">{SITE.disclaimer}</p>
        </div>
      </div>
    </section>
  );
}

export function Benefits() {
  const items = [
    ['Sua rota de maior afinidade', 'Entre LIVE, CONTENT, GROWTH, SHOP, IA e BUSINESS, com a justificativa ligada às suas respostas.'],
    ['A rota para começar agora', 'Nem sempre é a mesma: consideramos seu tempo, seus recursos e o acesso aos recursos da plataforma.'],
    ['Nichos para testar', 'Hipóteses com público, problema, formato e viabilidade. Nada de "nicho mágico".'],
    ['A live que combina com você', 'Entre 12 modalidades, com formato, roteiro inicial, cuidados e alternativa se o recurso não estiver liberado.'],
    ['Uma primeira missão', 'Algo simples que dá para fazer ainda esta semana, compatível com seu limite de exposição.'],
    ['Plano de 7 dias e trilhas', 'Passos diários e aulas recomendadas na ROTA Academy, baseadas no e-book oficial.'],
  ];
  return (
    <section className="wrap py-16">
      <p className="eyebrow">O que você recebe de graça</p>
      <h2 className="h2 mt-3 max-w-2xl">Um diagnóstico que entrega valor antes de qualquer oferta.</h2>
      <p className="mt-6 text-xs text-mist/50 md:hidden">Deslize para o lado →</p>
      <div className="snap-row mt-3 md:mt-10 md:grid md:grid-cols-2 md:gap-4 lg:grid-cols-3">{items.map(([t, d], i) => (
        <div key={t} className="card snap-item"><span className="text-3xl font-extrabold text-sun/90">{String(i + 1).padStart(2, '0')}</span><h3 className="mt-3 text-lg font-semibold">{t}</h3><p className="mt-2 text-sm text-mist/70">{d}</p></div>
      ))}</div>
    </section>
  );
}

export function ResultPreview() {
  const bars: [string, number, number][] = [['LIVE', 58, 70], ['CONTENT', 84, 66], ['GROWTH', 49, 40], ['SHOP', 72, 61], ['IA', 45, 63], ['BUSINESS', 31, 36]];
  return (
    <section className="wrap py-16">
      <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <p className="eyebrow">Prévia ilustrativa</p>
          <h2 className="h2 mt-3">É assim que o seu mapa aparece.</h2>
          <p className="lead mt-4">Primeiro, a resposta que importa: sua rota e uma missão para começar. Depois, se quiser, o mapa completo com as seis rotas, nichos, modalidades de LIVE, plano e trilhas.</p>
          <p className="mt-4 text-xs text-mist/50">Exemplo com perfil fictício. Pontuações são indicadores autorais de orientação, não probabilidades de sucesso.</p>
        </div>
        <div className="card relative overflow-hidden p-6">
          <p className="text-sm text-mist/70">Existe uma rota que faz sentido para você.</p>
          <p className="mt-2 text-4xl font-extrabold text-sun">Rota CONTENT</p>
          <p className="mt-2 text-sm">Seu caminho: transformar conhecimento em conteúdo.</p>
          <div className="mt-5 space-y-2">{bars.map(([r, a, p]) => (
            <div key={r} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 text-xs"><span className={r === 'CONTENT' ? 'font-bold text-sun' : ''}>{r}</span>
              <div className="space-y-1"><div className="h-1.5 rounded-full bg-night"><div className="h-1.5 rounded-full bg-sun" style={{ width: `${a}%` }} /></div><div className="h-1.5 rounded-full bg-night"><div className="h-1.5 rounded-full bg-lilac" style={{ width: `${p}%` }} /></div></div></div>
          ))}</div>
          <div className="mt-4 flex gap-4 text-xs text-mist/60"><span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-sun" />afinidade</span><span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-lilac" />prontidão</span><span className="chip !py-0 border-sun/60 text-sun">SHOP: em preparação</span></div>
          <div className="mt-5 rounded-xl border border-lilac/50 p-3 text-sm"><p className="text-xs font-semibold uppercase text-lilac">Primeira missão</p><p className="mt-1">Grave um vídeo respondendo uma dúvida sobre algo que você conhece.</p></div>
        </div>
      </div>
    </section>
  );
}

export function AiTransparency() {
  return (
    <section className="wrap py-16">
      <div className="card grid gap-8 md:grid-cols-2">
        <div>
          <p className="eyebrow">Transparência</p>
          <h2 className="h2 mt-3">Como usamos inteligência artificial</h2>
          <p className="mt-4 text-mist/75">A pontuação vem de regras fixas da metodologia ROTA. A IA (ROTA Intelligence) só escreve a explicação personalizada, com base em fontes revisadas, e é conferida pelo sistema: ela não pode mudar nenhum número, inventar regras do TikTok nem prometer resultados. Se a IA estiver fora do ar, você recebe o resultado do mesmo jeito.</p>
        </div>
        <ul className="grid grid-cols-2 gap-2 text-xs sm:gap-3 sm:text-sm md:grid-cols-1">
          {[
            ['O que vai para a IA', 'Suas respostas sobre perfil e preferências, sem nome, links, e-mail ou telefone.'],
            ['O que nunca vai', 'Dados de contato, documentos, senhas. A gente não pede nada disso.'],
            ['Seus dados', 'Guardados por até 180 dias. Você apaga tudo quando quiser, na página do resultado.'],
            ['Sua conta do TikTok', 'Não acessamos. Um link de perfil não é auditoria. Acessos são sempre "declarados", nunca confirmados por nós.'],
          ].map(([t, d]) => <li key={t} className="rounded-xl border border-line bg-night/50 p-3 sm:p-4"><p className="font-semibold">{t}</p><p className="mt-1 text-mist/70">{d}</p></li>)}
          <li className="col-span-2 text-xs text-mist/50 md:col-span-1">Detalhes na <Link href="/privacidade" className="text-lilac underline">política de privacidade</Link>.</li>
        </ul>
      </div>
    </section>
  );
}

export function OffersTeaser() {
  return (
    <section className="wrap py-16">
      <p className="eyebrow">Serviços e produtos</p>
      <h2 className="h2 mt-3 max-w-2xl">Quando quiser ir além do gratuito</h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[['Sessão Zero e consultoria', 'Revisão do seu mapa com a equipe.', '/servicos'], ['Mentoria ROTA', 'Acompanhamento pelas 4 etapas.', '/servicos'], ['ROTA Academy', 'Trilhas do e-book por rota.', '/academy'], ['Semana da Vitrine', 'Sete dias para preparar a vitrine.', '/semana-da-vitrine']].map(([t, d, h]) => (
          <Link key={t} href={h} className="card block transition hover:border-lilac"><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm text-mist/70">{d}</p><p className="mt-3 text-sm text-lilac">Conhecer →</p></Link>
        ))}
      </div>
      <p className="mt-4 text-xs text-mist/50">Valores sob consulta. Nenhuma compra é necessária para receber o diagnóstico.</p>
    </section>
  );
}
