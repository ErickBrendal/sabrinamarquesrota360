/* eslint-disable @next/next/no-img-element */
import { EbookCheckout } from '@/components/consultoria/EbookCheckout';
import { getConsultoria } from '@/lib/consultoria/repo';
import { asset } from '@/config/site';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'E-book Rota do Criador 360° · R$ 9,90 no Pix', description: 'Guia de 48 páginas do Método ROTA: Bússola do Criador, seis rotas, LIVE, TikTok Shop, IA, prompts e planos de 7 a 90 dias.' };

const CHAPTERS: [string, string[]][] = [
  ['R · Reconhecer', ['Inventário pessoal', 'Bússola do Criador', 'Auditoria do perfil', 'Segurança e tipo de conta']],
  ['O · Orientar', ['As seis rotas do criador', 'Defina seu nicho', 'Como funciona a recomendação', 'Pesquisa e TikTok SEO']],
  ['T · Transformar', ['Sistema de produção de conteúdo', '12 ganchos que entregam valor', 'Roteiro de LIVE de 45 minutos', 'Janelas, co-host e batalhas', 'TikTok Shop: elegibilidade e ética', 'IA: produção responsável e prompts']],
  ['A · Acelerar', ['Rota Business: monetização', 'Oferta, funil e comunidade', 'Indicadores e planos de 7 a 90 dias', 'Calendário e checklists']],
];

export default async function Page() {
  let price = 9.9;
  try { price = await getConsultoria().getEbookPrice(); } catch { /* usa padrão */ }
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="glow absolute -right-40 -top-20 -z-10 h-[36rem] w-[36rem]" />
        <div className="wrap grid items-center gap-12 py-14 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <div className="flex items-center gap-4">
              <img src={asset('brand/capa-ebook.jpg')} alt="" className="w-20 rotate-[-4deg] rounded-md shadow-xl sm:hidden" />
              <div><p className="eyebrow">E-book · Edição dezembro 2026</p><p className="mt-1 text-2xl font-extrabold text-sun sm:hidden">R$ {price.toFixed(2).replace('.', ',')} no Pix</p></div>
            </div>
            <h1 className="h1 mt-3">Pare de postar no escuro.</h1>
            <p className="lead mt-5 max-w-xl">O guia prático do Método ROTA para descobrir qual caminho combina com você — LIVE, conteúdo, Shop, IA ou negócio — e transformar presença em estratégia.</p>
            <ul className="mt-6 grid gap-2 text-sm text-mist/80 sm:grid-cols-2">
              {['48 páginas em PDF', 'Bússola do Criador completa', 'Roteiros de vídeo e de LIVE', 'Prompts de IA prontos', 'Calendário de 30 dias', 'Planos de 7, 15, 30, 60 e 90 dias'].map((x) => <li key={x} className="flex gap-2"><span className="text-sun">✓</span>{x}</li>)}
            </ul>
            <p className="mt-6 text-sm text-mist/60">Por Sabrina Marques e Erick Almeida · fontes oficiais consultadas em 22/12/2026</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-[0.8fr_1fr] lg:grid-cols-1 xl:grid-cols-[0.75fr_1fr]">
            <img src={asset('brand/capa-ebook.jpg')} alt="Capa do e-book Rota do Criador 360°" className="mx-auto hidden w-48 rotate-[-4deg] rounded-xl shadow-2xl shadow-lilac/30 sm:block sm:w-full lg:w-56 xl:w-full" />
            <EbookCheckout price={price} contactHandles="@sabrinamarques ou @papotechsolucoes" />
          </div>
        </div>
      </section>
      <section className="wrap py-14">
        <p className="eyebrow">O que tem dentro</p>
        <h2 className="h2 mt-3 max-w-2xl">Não basta saber que os caminhos existem. É preciso saber como funcionam.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {CHAPTERS.map(([t, items]) => (
            <div key={t} className="card"><p className="font-bold text-sun">{t}</p><ul className="mt-3 space-y-1.5 text-sm text-mist/75">{items.map((i) => <li key={i}>• {i}</li>)}</ul></div>))}
        </div>
        <p className="mt-8 text-center text-lg font-semibold">Não é sobre postar mais. É sobre entender o que você está construindo.</p>
      </section>
    </>
  );
}
