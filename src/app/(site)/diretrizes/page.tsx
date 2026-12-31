import Link from 'next/link';
import { getRepo } from '@/lib/data';
import { KB_SEED, type KbItem } from '@/lib/kb/seed';
import { RADAR_SOURCES } from '@/lib/radar/sources';

export const revalidate = 300;
export const metadata = {
  title: 'Central de Diretrizes TikTok · atualizações oficiais explicadas',
  description: 'Regras oficiais do TikTok para criadores, LIVE e TikTok Shop, monitoradas de hora em hora e explicadas pelos mentores do Método ROTA.',
};

const CAT: Record<string, string> = { diretrizes: 'Diretrizes da Comunidade', live: 'LIVE', shop: 'TikTok Shop', monetizacao: 'Monetização', ia: 'Conteúdo com IA', seguranca: 'Segurança da conta', studio: 'TikTok Studio', comercial: 'Conteúdo comercial' };
const ORDER = ['diretrizes', 'live', 'shop', 'monetizacao', 'ia', 'studio', 'seguranca', 'comercial'];
const d = (iso: string | null | undefined) => (iso ? new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) : '');
function ago(iso: string) { const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000); if (m < 60) return `há ${Math.max(1, m)} min`; const h = Math.round(m / 60); return h < 48 ? `há ${h} h` : `há ${Math.round(h / 24)} dias`; }

export default async function Page() {
  let sources: { id: string; titulo: string; url: string; lastCheckedAt: string | null }[] = RADAR_SOURCES.map((s) => ({ ...s, lastCheckedAt: null }));
  let updates: { id: number; titulo: string; url: string; summary: string; at: string; effectiveAt: string | null; routes: string[] }[] = [];
  let kb: KbItem[] = KB_SEED;
  try {
    const repo = getRepo();
    const [{ sources: s, events }, items] = await Promise.all([repo.listRadar(), repo.listKb()]);
    if (s.length) sources = s;
    updates = events.filter((e) => ['publicado', 'aplicado'].includes(e.workflow ?? '') && e.summary).map((e) => { const src = s.find((x) => x.id === e.sourceId); return { id: e.id, titulo: src?.titulo ?? 'Página oficial do TikTok', url: src?.url ?? '', summary: e.summary!, at: e.publishedAt ?? e.detectedAt, effectiveAt: e.effectiveAt ?? null, routes: e.routesImpacted ?? [] }; }).slice(0, 30);
    if (items.length) kb = items;
  } catch { /* sem banco: mostra a base do código */ }
  const rules = kb.filter((i) => i.tipo === 'regra_oficial' && i.status === 'valido');
  const groups = ORDER.map((c) => [c, rules.filter((r) => r.categoria === c)] as const).filter(([, l]) => l.length);
  const last = sources.map((s) => s.lastCheckedAt).filter(Boolean).sort().pop() as string | undefined;

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="glow absolute -right-40 -top-24 -z-10 h-[34rem] w-[34rem]" />
        <div className="wrap py-14 lg:py-20">
          <p className="eyebrow">Central de Diretrizes TikTok</p>
          <h1 className="h1 mt-3 max-w-4xl">As regras do TikTok mudam. <span className="text-sun">Você fica sabendo.</span></h1>
          <p className="lead mt-5 max-w-2xl">Acompanhamos as páginas oficiais de diretrizes, LIVE, monetização e TikTok Shop. Quando algo muda, Sabrina e Erick conferem na fonte e explicam aqui o que muda para quem cria.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
            <span className="chip border-lilac/50"><span className="relative mr-2 flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lilac opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-lilac" /></span>{sources.length} páginas oficiais monitoradas</span>
            <span className="chip">Verificação de hora em hora</span>
            {last && <span className="chip">Última leitura {ago(last)}</span>}
          </div>
        </div>
      </section>

      <section className="wrap pb-14">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">Últimas atualizações</p><h2 className="h2 mt-2">O que mudou recentemente</h2></div></div>
        {updates.length ? (
          <ol className="mt-6 grid gap-3">{updates.map((u) => (
            <li key={u.id} className="card">
              <div className="flex flex-wrap items-center gap-2 text-xs"><span className="chip border-sun/50 text-sun">Atualizado em {d(u.at)}</span>{u.effectiveAt && <span className="chip">Vale a partir de {d(u.effectiveAt)}</span>}{u.routes.map((r) => <span key={r} className="chip">{r}</span>)}</div>
              <h3 className="mt-3 font-semibold">{u.titulo}</h3>
              <p className="mt-2 whitespace-pre-line text-mist/75">{u.summary}</p>
              {u.url && <a href={u.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-lilac underline">Ler na página oficial ↗</a>}
            </li>))}</ol>
        ) : (
          <div className="card mt-6 text-mist/70">Nenhuma mudança relevante publicada desde a última revisão da base. As regras abaixo foram conferidas nas fontes oficiais e seguem em vigor.</div>
        )}
      </section>

      <section className="border-y border-line/70 bg-deep/40 py-14">
        <div className="wrap">
          <p className="eyebrow">Regras em vigor</p>
          <h2 className="h2 mt-2">O que a base oficial diz hoje</h2>
          <p className="mt-3 max-w-2xl text-mist/65">Resumo das regras oficiais que usamos nas recomendações da Bússola e das mentorias. Requisitos como idade, seguidores e elegibilidade são sempre confirmados no app e na página oficial.</p>
          <div className="mt-8 grid gap-8">{groups.map(([c, list]) => (
            <div key={c}>
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-lilac">{CAT[c] ?? c}</h3>
              <div className="mt-3 grid gap-3 md:grid-cols-2">{list.map((r) => (
                <article key={r.id} className="card">
                  <h4 className="font-semibold">{r.titulo}</h4>
                  <p className="mt-2 text-sm text-mist/70">{r.conteudo}</p>
                  <p className="mt-3 text-xs text-mist/45">Conferido em {d(r.data_verificacao)}{r.url ? <> · <a className="text-lilac underline" href={r.url} target="_blank" rel="noopener noreferrer">{r.fonte}</a></> : ` · ${r.fonte}`}</p>
                </article>))}</div>
            </div>))}</div>
        </div>
      </section>

      <section className="wrap py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow">Transparência</p>
            <h2 className="h2 mt-2">Como funciona</h2>
            <ol className="mt-5 grid gap-3 text-sm text-mist/75">
              <li><b className="text-mist">1. Leitura automática.</b> De hora em hora, o sistema lê as páginas oficiais e compara com a leitura anterior.</li>
              <li><b className="text-mist">2. Aviso imediato.</b> Se o texto mudar, os mentores recebem o aviso com o que entrou e o que saiu.</li>
              <li><b className="text-mist">3. Conferência humana.</b> Ninguém publica boato: a mudança é conferida na fonte e explicada em linguagem simples.</li>
              <li><b className="text-mist">4. Publicação.</b> A explicação entra aqui e passa a valer nas recomendações.</li>
            </ol>
            <div className="mt-6 flex flex-wrap gap-3"><Link href="/diagnostico" className="btn-sun">Descobrir minha rota</Link><Link href="/analise-perfil" className="btn-ghost">Pedir análise de perfil</Link></div>
          </div>
          <details className="card self-start" open>
            <summary className="cursor-pointer font-semibold">Páginas oficiais monitoradas ({sources.length})</summary>
            <ul className="mt-3 grid gap-1.5 text-sm">{sources.map((s) => <li key={s.id}><a className="block py-2.5 text-mist/70 hover:text-mist hover:underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.titulo}</a></li>)}</ul>
          </details>
        </div>
        <p className="mt-10 text-xs text-mist/45">A Rota do Criador 360° é independente, sem vínculo ou endosso do TikTok. A fonte de verdade é sempre a página oficial.</p>
      </section>
    </>
  );
}
