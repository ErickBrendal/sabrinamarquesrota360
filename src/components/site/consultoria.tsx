/* eslint-disable @next/next/no-img-element */
// Home orientada à consultoria: portas de entrada, caminhos de monetização, tecnologia própria e e-book.
import Link from 'next/link';
import { asset } from '@/config/site';
import { OpenRotaIA } from '@/components/consultoria/RotaIA';

export function Portas({ ebookPrice }: { ebookPrice: string }) {
  const doors = [
    { tag: 'Grátis · na hora', title: 'Bússola do Criador', text: 'Questionário inteligente que calcula sua afinidade com as 6 rotas e entrega primeira missão e plano de 7 dias.', who: 'Para quem quer descobrir por onde começar.', href: '/diagnostico', cta: 'Descobrir minha rota', accent: 'border-sun/60', tone: 'text-sun' },
    { tag: 'Avaliação humana', title: 'Análise de Perfil', text: '31 perguntas sobre você, sua comunicação, objetivos, recursos e histórico de crescimento (inclusive pago). Sabrina e Erick analisam e voltam com direcionamento.', who: 'Para quem quer o olhar de mentores.', href: '/analise-perfil', cta: 'Pedir minha análise', accent: 'border-lilac/60', tone: 'text-lilac' },
    { tag: `${ebookPrice} no Pix`, title: 'E-book Rota 360°', text: '48 páginas com o método completo: roteiros de LIVE, Shop, IA, prompts, calendário e planos de 7 a 90 dias.', who: 'Para quem quer estudar no próprio ritmo.', href: '/ebook', cta: 'Ver o e-book', accent: 'border-line', tone: 'text-mist' },
  ];
  return (
    <section className="wrap py-16">
      <p className="eyebrow">Como começar</p>
      <h2 className="h2 mt-3 max-w-3xl">Três portas de entrada. Uma estratégia feita para você.</h2>
      <div className="snap-row mt-8 md:grid md:grid-cols-3 md:gap-4">
        {doors.map((d, i) => (
          <Link key={d.title} href={d.href} className={`card snap-item group flex flex-col border ${d.accent} transition hover:-translate-y-1`}>
            <div className="flex items-center justify-between"><span className={`text-xs font-bold uppercase tracking-wider ${d.tone}`}>{d.tag}</span><span className="text-4xl font-extrabold text-mist/10">0{i + 1}</span></div>
            <h3 className="mt-3 text-2xl font-bold">{d.title}</h3>
            <p className="mt-2 text-sm text-mist/75">{d.text}</p>
            <p className="mt-3 text-xs text-mist/50">{d.who}</p>
            <span className={`mt-auto pt-6 text-sm font-semibold ${d.tone}`}>{d.cta} →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Caminhos() {
  const paths = [
    ['TikTok Shop', 'Aprenda a trabalhar com produtos, vídeos estratégicos e oportunidades de comissão — com elegibilidade e regras de conteúdo em dia.', 'SHOP'],
    ['LIVE de crescimento', 'Construa audiência, fortaleça a comunidade e desenvolva presença ao vivo com roteiro, moderação e indicadores.', 'LIVE'],
    ['Monetização por visualizações', 'Entenda os requisitos, os conteúdos elegíveis e como planejar vídeos que retêm sem depender de sorte.', 'CONTENT'],
    ['Batalhas', 'Conheça a dinâmica das batalhas, estratégias de interação e os limites para participar sem pressionar a audiência.', 'LIVE'],
  ] as const;
  return (
    <section className="relative overflow-hidden py-16">
      <div className="glow absolute -left-40 top-0 -z-10 h-[34rem] w-[34rem]" />
      <div className="wrap">
        <p className="eyebrow">Você está no TikTok para passar tempo ou para construir oportunidades?</p>
        <h2 className="h2 mt-3 max-w-3xl">4 caminhos. Um objetivo: <span className="text-sun">monetizar com estratégia.</span></h2>
        <p className="lead mt-4 max-w-2xl">Não basta saber que existem. É preciso saber como funcionam — e qual faz sentido para o seu perfil agora.</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {paths.map(([t, d, r], i) => (
            <div key={t} className="group relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-deep to-night p-6 transition hover:border-lilac/60">
              <span className="absolute right-4 top-4 font-mono text-xs text-mist/30">0{i + 1} · ROTA {r}</span>
              <h3 className="text-xl font-bold">{t}</h3>
              <p className="mt-2 text-sm text-mist/70">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 grid gap-3 rounded-2xl border border-line bg-deep/70 p-6 md:grid-cols-[1fr_auto] md:items-center">
          <ul className="grid gap-x-8 gap-y-1.5 text-sm text-mist/80 sm:grid-cols-2">
            {['Direcionamento para analisar e desenvolver seu perfil', 'Oportunidades de monetização para o seu momento', 'Estratégias para vídeos e transmissões ao vivo', 'Planejamento para sair da improvisação', 'Calendário de conteúdo de 30 dias', 'IA no planejamento, com uso responsável'].map((x) => <li key={x} className="flex gap-2"><span className="text-sun">✓</span>{x}</li>)}
          </ul>
          <Link href="/analise-perfil" className="btn-sun justify-center whitespace-nowrap">Quero sair do achismo →</Link>
        </div>
      </div>
    </section>
  );
}

export function Inovacao() {
  const items = [
    ['ROTA IA', 'Assistente treinado no Método ROTA que tira dúvidas, indica o próximo passo e prepara a leitura inicial das análises de perfil para os mentores.', '✦'],
    ['Motor da Bússola', 'Regras versionadas que cruzam afinidade, prontidão e acesso aos recursos: a mesma resposta gera sempre o mesmo resultado.', '◎'],
    ['Central de Diretrizes', 'Leitura de hora em hora de 25 páginas oficiais do TikTok. Mudou a regra? Veja tudo explicado na Central de Diretrizes do site.', '◈'],
    ['Painel da mentoria', 'CRM próprio com o histórico de cada participante, análises, metas e indicadores — decisões com dado, não com palpite.', '▣'],
  ];
  return (
    <section className="wrap py-16">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-[#0d0a24] p-7 md:p-12">
        <img src={asset('brand/papotech-waves.jpg')} alt="" className="absolute inset-x-0 bottom-0 h-1/2 w-full object-cover opacity-30" />
        <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow">Mentoria + tecnologia</p>
            <h2 className="h2 mt-3">A experiência de quem vive o TikTok. A precisão de quem trabalha com dados.</h2>
            <p className="lead mt-4">Criamos uma plataforma própria para que cada orientação seja personalizada, rastreável e atualizada com as regras oficiais. A tecnologia organiza; os mentores decidem com você.</p>
            <div className="mt-7 flex flex-wrap gap-3"><OpenRotaIA className="btn-sun" label="Conversar com a ROTA IA" /><Link href="/metodologia" className="btn-ghost">Ver o método</Link></div>
            <p className="mt-4 text-xs text-mist/50">A IA nunca muda uma pontuação, não promete resultados e não recebe seu nome ou contatos.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map(([t, d, ic]) => (
              <div key={t} className="rounded-2xl border border-lilac/20 bg-night/70 p-5 backdrop-blur">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lilac/15 text-lg text-lilac">{ic}</span>
                <h3 className="mt-4 font-bold">{t}</h3>
                <p className="mt-1.5 text-sm text-mist/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function EbookBand({ price }: { price: string }) {
  return (
    <section className="wrap py-16">
      <div className="grid items-center gap-8 rounded-3xl border border-sun/40 bg-gradient-to-br from-[#2a1f5c] via-deep to-night p-7 md:grid-cols-[auto_1fr] md:p-10 lg:grid-cols-[auto_1fr_auto]">
        <img src={asset('brand/capa-ebook.jpg')} alt="Capa do e-book Rota do Criador 360°" className="mx-auto w-36 rotate-[-4deg] rounded-lg shadow-2xl md:w-40" />
        <div className="text-center md:text-left">
          <p className="eyebrow">E-book completo em PDF</p>
          <h2 className="mt-2 text-3xl font-bold">Todo o Método ROTA por <span className="text-sun">{price}</span></h2>
          <p className="mt-2 text-mist/70">48 páginas: Bússola do Criador, seis rotas, roteiros de LIVE, Shop, IA, prompts e planos de 7 a 90 dias. Pagamento único no Pix.</p>
        </div>
        <Link href="/ebook" className="btn-sun justify-center !px-7 !py-4 md:col-start-2 md:justify-self-start lg:col-start-auto">Quero o e-book →</Link>
      </div>
    </section>
  );
}
