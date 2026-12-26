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
      <div className="wrap grid items-center gap-10 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip border-sun/50 text-sun"><span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-[#ff3b5c]" />Sabrina ao vivo todos os dias · 19h às 22h30</span>
          </div>
          <h1 className="h1 mt-6">Descubra a rota certa para <span className="bg-gradient-to-r from-sun to-[#ffe98a] bg-clip-text text-transparent">crescer como criador.</span></h1>
          <p className="lead mt-6 max-w-xl">A Bússola do Criador 360° analisa seu perfil em cerca de 10 minutos e mostra sua rota principal entre LIVE, CONTENT, GROWTH, SHOP, IA e BUSINESS, com nichos, a live que combina com você e um plano de 7 dias.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/diagnostico" className="btn-sun !px-7 !py-4 !text-base">Fazer meu diagnóstico gratuito →</Link>
            <Link href="/metodologia" className="btn-ghost !py-4">Ver a metodologia</Link>
          </div>
          <div className="mt-8 flex items-center gap-4">
            <div className="flex shrink-0 -space-x-3">
              <img src={asset('brand/sabrina-rota.webp')} alt="" className="h-12 w-12 rounded-full ring-2 ring-night" />
              <img src={asset('brand/erick-rota.webp')} alt="" className="h-12 w-12 rounded-full ring-2 ring-night" />
            </div>
            <p className="text-sm text-mist/70">Com <strong className="text-mist">Sabrina Marques</strong> e <strong className="text-mist">Erick Almeida</strong> · sem cadastro para começar</p>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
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
          <div className="absolute -left-6 top-[80%] z-20 hidden w-44 rounded-2xl border border-line bg-night/90 p-4 shadow-2xl backdrop-blur sm:block">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-lilac">Exemplo de mapa</p>
            <p className="mt-1 text-lg font-bold">Rota LIVE <span className="text-sun">89</span></p>
            {[['LIVE', 89], ['CONTENT', 56], ['GROWTH', 44]].map(([n, v]) => (
              <div key={n} className="mt-2"><div className="flex justify-between text-[10px] text-mist/60"><span>{n}</span><span>{v}</span></div><div className="h-1.5 rounded-full bg-deep"><div className={`h-1.5 rounded-full ${n === 'LIVE' ? 'bg-sun' : 'bg-lilac'}`} style={{ width: `${v}%` }} /></div></div>
            ))}
            <p className="mt-2 text-[10px] text-mist/40">Ilustração com perfil fictício</p>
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
      <h2 className="h2 mt-3 max-w-3xl">Uma criadora que vive o TikTok todos os dias. Um especialista em dados e IA ao lado dela.</h2>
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
              <p className="mt-4 text-mist/80">Streamer no TikTok, ao vivo todos os dias. Ensina criadores a fazer lives, liberar a vitrine e vender com responsabilidade.</p>
              <blockquote className="mt-6 border-l-2 border-sun pl-4 text-lg font-medium leading-snug">Idealizou a Rota do Criador 360° para ajudar cada criador a decidir por onde começar.</blockquote>
              <div className="mt-6 flex flex-wrap gap-2"><span className="chip">LIVE</span><span className="chip">TikTok Shop</span><span className="chip">Semana da Vitrine</span></div>
            </div>
          </div>
        </article>
        <article className="group relative overflow-hidden rounded-3xl border border-line bg-[#0d0a24]">
          <img src={asset('brand/papotech-waves.jpg')} alt="" className="absolute inset-x-0 bottom-0 h-2/3 w-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d0a24] via-[#0d0a24]/70 to-transparent" />
          <div className="relative flex h-full flex-col p-7 sm:p-9">
            <img src={asset('brand/papotech.jpg')} alt="Erick Almeida no perfil Papo Tech" className="h-28 w-28 rounded-full border-2 border-lilac object-cover shadow-[0_0_50px_-5px_rgba(189,155,255,.7)]" />
            <p className="mt-6 text-sm font-semibold text-lilac">Tecnologia e IA · Papo Tech</p>
            <h3 className="mt-1 text-3xl font-bold">Erick Almeida</h3>
            <p className="mt-4 text-mist/80">Especialista em CRM, dados e inteligência artificial. Convidado por Sabrina para cuidar da tecnologia da ROTA: a Bússola, os indicadores e o uso responsável de IA.</p>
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
      <div className="wrap grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative mx-auto w-full max-w-sm">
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
              <li key={d} className={`flex items-center gap-4 rounded-2xl border px-4 py-3 ${i < 5 ? 'border-line bg-deep' : 'border-dashed border-line/70'}`}>
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${i < 5 ? 'bg-sun text-night' : 'bg-night text-mist/60'}`}>{d}</span>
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
            <p className="lead mt-4">A Bússola olha seis dimensões do seu perfil: objetivos, interesses, comunicação, estrutura, experiência e formato. A pontuação segue regras fixas e versionadas: a mesma resposta dá sempre o mesmo resultado.</p>
            <Link href="/diagnostico" className="btn-sun mt-8">Girar a minha bússola</Link>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-xs">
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
          <Link href="/diagnostico" className="btn-sun mt-8 !px-8 !py-4 !text-base">Fazer diagnóstico gratuito →</Link>
          <p className="mt-4 text-xs text-mist/50">{SITE.disclaimer}</p>
        </div>
      </div>
    </section>
  );
}
