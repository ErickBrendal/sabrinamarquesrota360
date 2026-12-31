import { BusinessModel } from '@/components/admin/BusinessModel';
import Link from 'next/link';
import { ADMIN_TABS } from '@/lib/nav';
import { Badge, EmptyState, Stat } from '@/components/ui/primitives';
import { AdminNav } from '@/components/admin/AdminNav';
import { CheckNow, GuidelineEditor, Unpublish } from '@/components/admin/Diretrizes';
import { ProspectsBoard } from '@/components/admin/Prospects';
import { getProspects } from '@/lib/prospects/repo';
import { isDue, prospectSummary, sortForWork, type Prospect } from '@/lib/prospects/types';
import { env, flags } from '@/lib/env';
import { requireStaff } from '@/lib/supabase/server';
import { getRepo } from '@/lib/data';
import { AdminLogin } from '@/components/admin/Login';
import { JsonEditor, KbRestore, PublishVersion, StageSelect } from '@/components/admin/Actions';
import { computeFunnel } from '@/lib/analytics/funnel';
import { PIPELINE, pipelineOf } from '@/lib/data/types';
import { methodologyV2 } from '@/lib/rota/v2/methodology.v2';
import { getOffers } from '@/lib/commercial/offers';
import { methodologyV1 } from '@/lib/rota/methodology.v1';
import { KB_SEED } from '@/lib/kb/seed';
import { getParticipants } from '@/lib/participants/repo';
import { filterParticipants, OWNERS, PARTICIPANT_STATUS, summarize } from '@/lib/participants/types';
import { ParticipantsBoard } from '@/components/participants/Board';
import { getConsultoria } from '@/lib/consultoria/repo';
import { ANALISE_STATUS, ORDER_STATUS, PRICE_SOURCE } from '@/lib/consultoria/types';
import { OrderStatusSelect, PixForm, TierEditor } from '@/components/admin/ConsultoriaAdmin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Painel', robots: { index: false } };

const dt = (s: string | null) => (s ? new Date(s).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—');

export default async function Admin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const staff = await requireStaff();
  if (!staff) return <section className="wrap py-16"><AdminLogin supabaseUrl={env.supabaseUrl} anonKey={env.supabaseAnon} devMode={flags.devAdmin} /></section>;
  const sp = await searchParams;
  const tab = ADMIN_TABS.some(([k]) => k === sp.tab) ? sp.tab! : sp.tab === 'oportunidades' ? 'crm' : 'inicio';
  const c = getConsultoria();
  const [prospects, analyses, orders, radar] = await Promise.all([getProspects().list(), c.listAnalyses(), c.listOrders(), getRepo().listRadar()]);
  const guidelineQueue = radar.events.filter((e) => e.kind === 'changed' && ['identificado', 'em_analise', 'revisado', 'aprovado'].includes(e.workflow ?? 'identificado')).length;
  const ps = prospectSummary(prospects);
  const badges = { carteira: ps.due, analises: analyses.filter((a) => a.status === 'nova').length, pedidos: orders.filter((o) => o.status === 'aguardando_pagamento').length, radar: guidelineQueue };
  const title = ADMIN_TABS.find(([k]) => k === tab)?.[1] ?? 'Início';
  return (
    <section className="wrap pb-16 pt-4 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 lg:pt-8">
      <AdminNav active={tab} badges={badges} who={staff.name} />
      <div className="min-w-0 pt-4 lg:pt-0">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div><p className="eyebrow hidden lg:block">Painel · Rota do Criador 360°</p><h1 className="text-2xl font-bold sm:text-3xl lg:mt-1">{tab === 'inicio' ? `Olá, ${staff.name}` : title}</h1></div>
          {staff.dev && <Badge tone="sun">modo desenvolvimento</Badge>}
        </header>
        {tab === 'inicio' && <Home prospects={prospects} analyses={analyses} orders={orders} repoKind={getRepo().kind} guidelines={guidelineQueue} lastCheck={radar.sources.map((x) => x.lastCheckedAt).filter(Boolean).sort().pop() ?? null} />}
        {tab === 'carteira' && <ProspectsBoard list={prospects} />}
        {tab === 'participantes' && <Participants sp={sp} />}
        {tab === 'analises' && <Analyses sp={sp} />}
        {tab === 'pedidos' && <Orders />}
        {tab === 'mentorias' && <Mentorships />}
        {tab === 'visao' && <Overview />}
        {tab === 'analytics' && <Analytics sp={sp} />}
        {tab === 'diagnosticos' && <Diagnostics />}
        {tab === 'crm' && <Crm />}
        {tab === 'radar' && <Radar />}
        {tab === 'base' && <Kb />}
        {tab === 'metodologia' && <Methodology />}
        {tab === 'comercial' && <Commercial />}
      </div>
    </section>
  );
}

type Analysis = Awaited<ReturnType<ReturnType<typeof getConsultoria>['listAnalyses']>>[number];
type Order = Awaited<ReturnType<ReturnType<typeof getConsultoria>['listOrders']>>[number];
async function Home({ prospects, analyses, orders, repoKind, guidelines, lastCheck }: { prospects: Prospect[]; analyses: Analysis[]; orders: Order[]; repoKind: string; guidelines: number; lastCheck: string | null }) {
  const participants = await getParticipants().list();
  const ps = prospectSummary(prospects); const pa = summarize(participants);
  const due = sortForWork(prospects.filter((p) => isDue(p))).slice(0, 5);
  const novas = analyses.filter((a) => a.status === 'nova');
  const aguardando = orders.filter((o) => o.status === 'aguardando_pagamento');
  const pagosSemEnvio = orders.filter((o) => o.status === 'pago');
  const todo: [string, number, string, string][] = [
    ['Contatar hoje', ps.due, 'possíveis clientes com contato vencido', '/admin?tab=carteira'],
    ['Análises novas', novas.length, 'pedidos de análise para avaliar', '/admin?tab=analises&status=nova'],
    ['Pix para conferir', aguardando.length, 'pedidos do e-book aguardando pagamento', '/admin?tab=pedidos'],
    ['E-books para enviar', pagosSemEnvio.length, 'pagos e ainda sem PDF enviado', '/admin?tab=pedidos'],
  ];
  const funnel: [string, number][] = [['Possíveis clientes', ps.open], ['Cadastros', pa.total], ['Análises', analyses.length], ['Clientes ativos', pa.activeClients]];
  return (
    <div className="space-y-6">
      <Link href="/admin?tab=radar" className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition hover:border-lilac ${guidelines ? 'border-sun bg-sun/10' : 'border-line bg-deep'}`}>
        <span className="flex items-center gap-3"><span className={`grid h-10 w-10 place-items-center rounded-full text-lg ${guidelines ? 'bg-sun text-night' : 'bg-lilac/15 text-lilac'}`}>{guidelines ? '!' : '✓'}</span>
          <span><b className="block">{guidelines ? `${guidelines} mudança(s) nas diretrizes do TikTok para revisar` : 'Diretrizes do TikTok sem mudanças novas'}</b><span className="text-xs text-mist/55">Central de Diretrizes · última verificação {lastCheck ? ago(lastCheck) : 'ainda não feita'}</span></span></span>
        <span className="text-sm text-lilac underline">{guidelines ? 'Revisar agora' : 'Abrir Central'}</span>
      </Link>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {todo.map(([l, n, h, href]) => (
          <Link key={l} href={href} className={`card !p-4 transition hover:border-lilac ${n ? '!border-sun/60' : ''}`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-mist/55">{l}</p>
            <p className={`mt-1 text-3xl font-bold ${n ? 'text-sun' : 'text-mist/40'}`}>{n}</p>
            <p className="text-xs text-mist/50">{h}</p>
          </Link>))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="card">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Próximas conversas</h2><Link href="/admin?tab=carteira" className="inline-flex min-h-11 items-center text-sm text-lilac underline">Ver carteira</Link></div>
          {due.length ? <ul className="mt-3 divide-y divide-line/70">{due.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm"><span className="min-w-0"><b className="block truncate">{p.displayName ?? `@${p.tiktok}`}</b><span className="text-xs text-mist/50">@{p.tiktok}{p.owner ? ` · ${p.owner}` : ''}</span></span><a className="shrink-0 rounded-full border border-line px-3 py-1 text-xs" href={`https://www.tiktok.com/@${p.tiktok}`} target="_blank" rel="noopener noreferrer">Perfil ↗</a></li>))}</ul>
            : <p className="mt-3 text-sm text-mist/55">Nenhum contato vencido. {ps.noNext ? `${ps.noNext} perfil(is) em aberto estão sem data de próximo contato.` : ''}</p>}
        </div>
        <div className="card">
          <h2 className="font-semibold">Funil da consultoria</h2>
          <div className="mt-4 space-y-3">{funnel.map(([l, n]) => { const max = Math.max(1, ...funnel.map(([, v]) => v)); return (
            <div key={l}><div className="flex justify-between text-sm"><span className="text-mist/75">{l}</span><b>{n}</b></div><div className="mt-1 h-2 rounded-full bg-night"><div className="h-2 rounded-full bg-gradient-to-r from-lilac to-sun" style={{ width: `${Math.max(4, (n / max) * 100)}%` }} /></div></div>); })}</div>
        </div>
      </div>
      {novas.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Análises esperando vocês</h2><Link href="/admin?tab=analises" className="inline-flex min-h-11 items-center text-sm text-lilac underline">Todas</Link></div>
          <ul className="mt-3 divide-y divide-line/70">{novas.slice(0, 4).map((a) => <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm"><Link href={`/admin/analises/${a.id}`} className="min-w-0 truncate font-semibold hover:underline">{a.name}</Link><span className="shrink-0 text-xs text-mist/50">{a.summary.rota} · {dtf(a.createdAt)}</span></li>)}</ul>
        </div>)}
      <p className="text-xs text-mist/40">Sistema: banco {repoKind === 'memory' ? 'em memória (local)' : 'Supabase'} · IA {flags.ai ? 'ativa' : 'desligada'} · TikTok Login Kit {flags.tiktokLogin ? 'ativo' : 'aguardando aprovação'}</p>
    </div>
  );
}

const dtf = (s: string) => new Date(s).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const brlf = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

async function Analyses({ sp }: { sp: Record<string, string | undefined> }) {
  const all = await getConsultoria().listAnalyses();
  const list = sp.status ? all.filter((a) => a.status === sp.status) : all;
  const count = (k: string) => all.filter((a) => a.status === k).length;
  const label = Object.fromEntries(ANALISE_STATUS);
  return (
    <div className="space-y-5">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]"><Link href="/admin?tab=analises" className={pillCls(!sp.status)}>Todas <span className="opacity-60">{all.length}</span></Link>{ANALISE_STATUS.map(([k, l]) => <Link key={k} href={`/admin?tab=analises&status=${k}`} className={pillCls(sp.status === k)}>{l} <span className="opacity-60">{count(k)}</span></Link>)}</div>
      <div className="flex items-center justify-between"><p className="text-sm text-mist/60">{list.length} análise(s){sp.status ? ` · ${label[sp.status]}` : ''}</p><a className="inline-flex min-h-11 items-center text-sm text-lilac underline" href="/analise-perfil" target="_blank">Abrir formulário público ↗</a></div>
      {!list.length ? <div className="card text-center text-sm text-mist/60">Nenhuma análise ainda. Os pedidos feitos em <b>/analise-perfil</b> aparecem aqui com todas as respostas.</div> : (
        <>
        <ul className="grid gap-2 md:hidden">{list.map((a) => (
          <li key={a.id}><Link href={`/admin/analises/${a.id}`} className="block rounded-2xl border border-line bg-deep p-4">
            <div className="flex items-center justify-between gap-2"><b className="truncate">{a.name}</b><span className="chip shrink-0">{label[a.status]}</span></div>
            <p className="mt-1 truncate text-xs text-mist/55">{a.tiktok ?? a.email}</p>
            <p className="mt-2 text-xs"><b className="text-sun">{a.summary.rota}</b> · {a.summary.nichos.slice(0, 2).join(', ')}</p>
            <p className="mt-1 text-xs text-mist/40">{dtf(a.createdAt)}{a.aiDraft ? ' · rascunho da IA pronto' : ''}</p>
          </Link></li>))}</ul>
        <div className="hidden overflow-x-auto rounded-2xl border border-line md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-deep text-xs uppercase text-mist/60"><tr><th className="p-3">Pessoa</th><th>Rota</th><th>Nicho</th><th>Momento</th><th>Status</th><th>IA</th><th>Recebida</th></tr></thead>
            <tbody>{list.map((a) => (
              <tr key={a.id} className="border-t border-line">
                <td className="p-3"><Link href={`/admin/analises/${a.id}`} className="font-semibold hover:underline">{a.name}</Link><div className="text-xs text-mist/50">{a.tiktok ?? a.email}</div></td>
                <td className="font-semibold text-sun">{a.summary.rota}</td><td className="text-xs">{a.summary.nichos.slice(0, 2).join(', ')}</td><td className="text-xs">{a.summary.momento}</td>
                <td><span className="chip">{label[a.status]}</span></td><td className="text-xs">{a.aiDraft ? '✓' : '—'}</td><td className="text-xs">{dtf(a.createdAt)}</td>
              </tr>))}</tbody>
          </table>
        </div></>)}
    </div>
  );
}

const pillCls = (on: boolean) => `shrink-0 rounded-full border px-3 py-1.5 text-sm transition ${on ? 'border-sun bg-sun font-semibold text-night' : 'border-line text-mist/75 hover:border-lilac'}`;

async function Orders() {
  const repo = getConsultoria();
  const [orders, pix, price] = await Promise.all([repo.listOrders(), repo.getPix(), repo.getEbookPrice()]);
  const label = Object.fromEntries(ORDER_STATUS);
  const paid = orders.filter((o) => o.status === 'pago' || o.status === 'enviado');
  return (
    <div className="space-y-6">
      {!pix && <p className="rounded-xl border border-sun/60 bg-sun/10 px-4 py-3 text-sm text-sun">Cadastre a chave Pix abaixo: sem ela, a página do e-book registra o pedido e orienta a pessoa a chamar no chat do TikTok.</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {([['Pedidos', orders.length], ['Aguardando Pix', orders.filter((o) => o.status === 'aguardando_pagamento').length], ['Pagos', paid.length], ['Recebido (confirmado)', brlf(paid.reduce((t, o) => t + o.amount, 0))]] as const).map(([l, v]) => <div key={l} className="card !p-4"><p className="text-xs uppercase tracking-wider text-mist/60">{l}</p><p className="text-2xl font-bold">{v}</p></div>)}
      </div>
      <ul className="grid gap-2 md:hidden">{orders.map((o) => (
        <li key={o.id} className="rounded-2xl border border-line bg-deep p-4 text-sm">
          <div className="flex items-center justify-between gap-2"><b className="truncate">{o.name}</b><span className="font-semibold">{brlf(o.amount)}</span></div>
          <p className="mt-1 truncate text-xs text-mist/55">{o.email}{o.whatsapp ? ` · ${o.whatsapp}` : ''}</p>
          <p className="mt-1 font-mono text-xs text-mist/40">{o.code} · {dtf(o.createdAt)}</p>
          <div className="mt-3"><OrderStatusSelect id={o.id} status={o.status} /></div>
        </li>))}
        {!orders.length && <li className="card text-center text-sm text-mist/50">Nenhum pedido ainda.</li>}</ul>
      <div className="hidden overflow-x-auto rounded-2xl border border-line md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-deep text-xs uppercase text-mist/60"><tr><th className="p-3">Código</th><th>Comprador</th><th>Valor</th><th>Status</th><th>Criado</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o.id} className="border-t border-line"><td className="p-3 font-mono text-xs">{o.code}</td><td className="text-xs"><b className="text-sm">{o.name}</b><br />{o.email}{o.whatsapp ? ` · ${o.whatsapp}` : ''}</td><td>{brlf(o.amount)}</td><td><OrderStatusSelect id={o.id} status={o.status} /><span className="sr-only">{label[o.status]}</span></td><td className="text-xs">{dtf(o.createdAt)}</td></tr>))}
            {!orders.length && <tr><td colSpan={5} className="p-6 text-center text-mist/50">Nenhum pedido ainda.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-mist/50">Fluxo: a pessoa gera o Pix com o código do pedido → vocês conferem o recebimento no banco → marcam “Pagamento confirmado” → enviam o PDF por e-mail → marcam “E-book enviado”.</p>
      <PixForm pix={pix} price={price} />
    </div>
  );
}

async function Mentorships() {
  const tiers = await getConsultoria().listTiers();
  return (
    <div className="space-y-5">
      <BusinessModel />
      <div className="card text-sm text-mist/70">
        <p><b className="text-mist">Como o preço médio é calculado:</b> horas de trabalho (encontros + preparo e revisões) × valor-hora de referência de consultoria remota do Sebrae SP — <b>Padrão R$ 122,00/h</b> para níveis básico e intermediário e <b>Avançada R$ 260,00/h</b> para avançado e especialista.</p>
        <p className="mt-2">É uma referência, não uma tabela obrigatória: o preço final é decisão de vocês e só aparece aqui no painel. No site, as mentorias continuam “sob consulta”.</p>
        <p className="mt-2 text-xs">Fonte: <a className="text-lilac underline" href={PRICE_SOURCE.url} target="_blank" rel="noopener noreferrer">{PRICE_SOURCE.title}</a> · conferido em {new Date(PRICE_SOURCE.checkedAt + 'T12:00:00').toLocaleDateString('pt-BR')}.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">{tiers.map((t) => <TierEditor key={t.id} t={t} />)}</div>
    </div>
  );
}

async function Participants({ sp }: { sp: Record<string, string | undefined> }) {
  const all = await getParticipants().list();
  const list = filterParticipants(all, { q: sp.q, status: sp.status, owner: sp.resp });
  const href = (k: string, v: string) => { const n = new URLSearchParams({ tab: 'participantes', ...Object.fromEntries(Object.entries(sp).filter(([, x]) => x)) as Record<string, string> }); if (v) n.set(k, v); else n.delete(k); return `/admin?${n}`; };
  return (
    <ParticipantsBoard list={list} summary={summarize(all)} linkFor={(id) => `/admin/participantes/${id}`} view={sp.ver === 'lista' ? 'lista' : 'quadro'} viewHref={(v) => href('ver', v === 'quadro' ? '' : v)}
      toolbar={<div className="grid w-full gap-3">
        <form action="/admin" className="flex gap-2"><input type="hidden" name="tab" value="participantes" />{sp.ver && <input type="hidden" name="ver" value={sp.ver} />}
          <input name="q" defaultValue={sp.q ?? ''} placeholder="Buscar nome, e-mail, @ ou turma" className="field !py-2 sm:!w-72" aria-label="Buscar participante" /><button className="btn-ghost !py-2">Buscar</button><a className="btn-ghost hidden !py-2 sm:inline-flex" href="/api/admin/participantes">Exportar CSV</a></form>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          <Link href={href('status', '')} className={pillCls(!sp.status)}>Todos</Link>
          {PARTICIPANT_STATUS.map(([k, l]) => <Link key={k} href={href('status', k)} className={pillCls(sp.status === k)}>{l}</Link>)}
          {OWNERS.map((o) => <Link key={o} href={href('resp', sp.resp === o ? '' : o)} className={pillCls(sp.resp === o)}>Com {o}</Link>)}
        </div>
      </div>} />
  );
}

async function Overview() {
  const s = await getRepo().adminStats();
  const max = Math.max(1, ...Object.values(s.byRoute));
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[['Iniciados', s.started], ['Concluídos', s.completed], ['Taxa de conclusão', `${s.completionRate}%`], ['Oportunidades', s.leads], ['Respostas sem IA (fallback)', `${s.fallbackRate}%`], ['Tokens (entrada/saída)', `${s.tokens.input.toLocaleString('pt-BR')} / ${s.tokens.output.toLocaleString('pt-BR')}`]].map(([l, v]) => (
          <Stat key={l as string} label={l as string} value={v} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card"><h2 className="font-semibold">Rotas principais</h2><div className="mt-4 space-y-2">{Object.entries(s.byRoute).sort((a, b) => b[1] - a[1]).map(([r, n]) => <div key={r}><div className="flex justify-between text-sm"><span>{r}</span><span>{n}</span></div><div className="h-2 rounded-full bg-night"><div className="h-2 rounded-full bg-lilac" style={{ width: `${(n / max) * 100}%` }} /></div></div>)}</div></div>
        <div className="card"><h2 className="font-semibold">Nichos mais sugeridos</h2><ol className="mt-4 space-y-1 text-sm text-mist/80">{s.topNiches.map((x) => <li key={x.name}>{x.name} · {x.n}</li>)}</ol></div>
        <div className="card"><h2 className="font-semibold">Principais desafios</h2><ol className="mt-4 space-y-1 text-sm text-mist/80">{s.topChallenges.map((x) => <li key={x.name}>{x.name} · {x.n}</li>)}</ol></div>
      </div>
      <div className="card"><h2 className="font-semibold">Onde as pessoas param</h2><p className="text-xs text-mist/50">Última pergunta visível em diagnósticos não concluídos.</p><ol className="mt-3 space-y-1 text-sm text-mist/80">{s.abandonByQuestion.map((x) => <li key={x.question}>{methodologyV1.questions.find((q) => q.id === x.question)?.label ?? x.question} · {x.n}</li>)}</ol></div>
    </div>
  );
}

async function Diagnostics() {
  const rows = await getRepo().adminListSessions({ limit: 200 });
  return (
    <div className="overflow-x-auto rounded-2xl border border-line">
      <table className="w-full text-left text-sm"><thead className="bg-deep text-xs uppercase text-mist/60"><tr><th className="p-3">Início</th><th>Status</th><th>Rota</th><th>Explicação</th><th>Versão</th><th></th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-line"><td className="p-3">{dt(r.createdAt)}</td><td>{r.status}{r.protectedFlow ? ' · protegido' : ''}</td><td>{r.primaryRoute ?? '—'}</td><td>{r.source ?? '—'}</td><td>{r.methodologyVersion}</td><td><Link className="inline-flex min-h-11 min-w-11 items-center text-lilac underline" href={`/admin/diagnosticos/${r.id}`}>abrir</Link></td></tr>)}</tbody>
      </table>
      {!rows.length && <p className="p-6 text-sm text-mist/60">Nenhum diagnóstico ainda.</p>}
    </div>
  );
}

async function Crm() {
  const rows = await getRepo().adminListLeads();
  const cols = PIPELINE.map(([k, l]) => ({ k, l, items: rows.filter((r) => pipelineOf(r.status) === k) }));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-mist/60">Só pessoas que pediram contato, com consentimento. Diagnósticos anônimos não são leads. O diagnóstico só aparece quando a pessoa autorizou o compartilhamento.</p>
        <a className="btn-ghost !py-2" href="/api/admin/export">Exportar CSV</a>
      </div>
      {!rows.length ? <EmptyState title="Nenhuma oportunidade ainda">Os pedidos da Sessão Zero aparecem aqui.</EmptyState> : (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {cols.map((c) => (
            <div key={c.k} className="w-72 shrink-0 rounded-2xl border border-line bg-deep/60 p-3">
              <p className="flex justify-between text-xs font-semibold uppercase tracking-wider text-mist/70"><span>{c.l}</span><span>{c.items.length}</span></p>
              <div className="mt-3 space-y-2">
                {c.items.map((l) => (
                  <div key={l.id} className="rounded-xl border border-line bg-night p-3 text-sm">
                    <Link href={`/admin/leads/${l.id}`} className="font-semibold underline-offset-2 hover:underline">{l.firstName}</Link>
                    <p className="mt-1 text-xs text-mist/60">{l.need ?? l.interest ?? '—'} · {l.routeInterest ?? l.primaryRoute ?? '—'} · {l.preferredChannel}</p>
                    {l.nextStep && <p className="mt-1 text-xs text-sun">→ {l.nextStep}{l.nextStepAt ? ` · ${dt(l.nextStepAt)}` : ''}</p>}
                    <div className="mt-2"><StageSelect id={l.id} status={pipelineOf(l.status)} /></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const BLOCK_V2 = ['', 'Contexto', 'Repertório', 'Comunicação', 'Recursos', 'Maturidade', 'Formatos', 'Comercial', 'Direcionamento', 'Aprofundamentos'];
async function Analytics({ sp }: { sp: Record<string, string | undefined> }) {
  const days = Number(sp.dias ?? 30);
  const from = new Date(Date.now() - days * 864e5).toISOString();
  const includeDemo = sp.demo === '1';
  const repo = getRepo();
  const [events, usage] = await Promise.all([repo.listEvents({ from, includeDemo }), repo.listUsage({ from })]);
  const f = computeFunnel(events, usage, { source: sp.origem || undefined, route: sp.rota || undefined, device: sp.disp || undefined, version: sp.versao || undefined });
  const c = f.counts, r = f.rates;
  const pct = (x: number | null) => (x === null ? '—' : `${x}%`);
  const q = (k: string, v: string) => { const n = new URLSearchParams({ tab: 'analytics', ...Object.fromEntries(Object.entries(sp).filter(([, x]) => x)) as Record<string, string> }); if (v) n.set(k, v); else n.delete(k); return `/admin?${n}`; };
  const maxAb = Math.max(1, ...Object.values(f.abandonByBlock));
  const steps: [string, number, string, string | null][] = [
    ['Visitantes', c.visitors, 'jornadas com landing_view', null],
    ['Inícios', c.starts, 'diagnostic_started', pct(r.inicioPorVisitante) + ' dos visitantes'],
    ['Conclusões', c.completions, 'diagnostic_completed', pct(r.conclusaoPorInicio) + ' dos inícios'],
    ['Resultados vistos', c.views, 'result_viewed', null],
    ['Contatos', c.contacts, 'contact_requested', pct(r.contatoPorConclusao) + ' das conclusões'],
    ['Contratações', c.purchases, 'mentorship_purchased', pct(r.contratacaoPorContato) + ' dos contatos'],
  ];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {[7, 30, 90].map((d) => <Link key={d} href={q('dias', String(d))} className={`rounded-full border px-3 py-1 ${days === d ? 'border-sun bg-sun/10' : 'border-line'}`}>{d} dias</Link>)}
        <span className="mx-2 text-mist/40">|</span>
        {['', 'LIVE', 'CONTENT', 'GROWTH', 'SHOP', 'IA', 'BUSINESS'].map((x) => <Link key={x || 'todas'} href={q('rota', x)} className={`rounded-full border px-3 py-1 ${(sp.rota ?? '') === x ? 'border-sun bg-sun/10' : 'border-line'}`}>{x || 'Todas as rotas'}</Link>)}
        <span className="mx-2 text-mist/40">|</span>
        {['', 'mobile', 'tiktok_inapp', 'desktop'].map((x) => <Link key={x || 'tod'} href={q('disp', x)} className={`rounded-full border px-3 py-1 ${(sp.disp ?? '') === x ? 'border-sun bg-sun/10' : 'border-line'}`}>{x || 'Todos os dispositivos'}</Link>)}
        <span className="mx-2 text-mist/40">|</span>
        <Link href={q('demo', includeDemo ? '' : '1')} className={`rounded-full border px-3 py-1 ${includeDemo ? 'border-sun bg-sun/10 text-sun' : 'border-line'}`}>{includeDemo ? 'Incluindo dados de demonstração' : 'Só produção'}</Link>
      </div>
      {!f.enough && <EmptyState title="Ainda não há dados suficientes">Com menos de 20 inícios no período, as taxas oscilam muito. Os números abaixo são reais, mas use-os com cautela. Nada é estimado ou inventado.</EmptyState>}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">{steps.map(([l, n, ev, sub]) => <Stat key={l} label={l} value={n} hint={sub ? `${sub} · ${ev}` : ev} />)}</div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2"><h2 className="font-semibold">Abandono por bloco</h2><p className="text-xs text-mist/50">Último bloco visto em jornadas que iniciaram e não concluíram.</p>
          <div className="mt-4 space-y-2">{Object.keys(f.abandonByBlock).length ? Object.entries(f.abandonByBlock).sort((a, b) => Number(a[0]) - Number(b[0])).map(([b, n]) => <div key={b} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-2 text-sm"><span>{b}. {BLOCK_V2[Number(b)]}</span><div className="h-2 rounded-full bg-night"><div className="h-2 rounded-full bg-sun" style={{ width: `${(n / maxAb) * 100}%` }} /></div><span className="text-right">{n}</span></div>) : <p className="text-sm text-mist/50">Sem abandono registrado no período.</p>}</div>
        </div>
        <div className="card space-y-2 text-sm"><h2 className="font-semibold">Engajamento</h2>
          <p>Tempo mediano de preenchimento: <b>{f.medianDurationMin === null ? '—' : `${f.medianDurationMin} min`}</b></p>
          <p>Compartilhamentos: <b>{c.shares}</b> ({pct(r.compartilhamentoPorResultado)} dos resultados)</p>
          <p>Missões concluídas: <b>{c.missionsDone}</b> ({pct(r.missoesPorResultado)} dos resultados)</p>
          <p>Check-ins semanais: <b>{c.checkins}</b></p>
          <p className="pt-2 text-xs text-mist/50">Atendimentos: {c.meetings} agendados · {c.attended} realizados · {c.proposals} propostas</p>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card overflow-x-auto"><h2 className="font-semibold">Conversão por origem</h2>
          <table className="mt-3 w-full text-sm"><thead className="text-xs uppercase text-mist/50"><tr><th className="text-left">Origem</th><th>Inícios</th><th>Conclusões</th><th>Contatos</th><th>Contato/conclusão</th></tr></thead>
            <tbody>{f.bySource.map((x) => <tr key={x.key} className="border-t border-line/60 text-center"><td className="py-1 text-left">{x.key}</td><td>{x.starts}</td><td>{x.completions}</td><td>{x.contacts}</td><td>{pct(x.conversion)}</td></tr>)}</tbody></table></div>
        <div className="card text-sm"><h2 className="font-semibold">IA: custo e qualidade</h2>
          <p className="mt-3">Chamadas: <b>{f.ai.calls}</b> · Fallback: <b>{pct(r.fallback)}</b> · Latência mediana: <b>{f.ai.medianLatencyMs ?? '—'} ms</b></p>
          <p className="mt-2">Custo total: <b>{f.ai.costKnown ? `US$ ${f.ai.totalCostUsd!.toFixed(4)}` : 'não calculado'}</b></p>
          <p>Custo por diagnóstico: <b>{f.ai.costPerDiagnostic === null ? '—' : `US$ ${f.ai.costPerDiagnostic.toFixed(4)}`}</b> · por oportunidade: <b>{f.ai.costPerOpportunity === null ? '—' : `US$ ${f.ai.costPerOpportunity.toFixed(4)}`}</b></p>
          {!f.ai.costKnown && <p className="mt-2 text-xs text-mist/50">Para calcular custo, informe os preços oficiais vigentes do modelo em OPENAI_PRICE_INPUT_PER_1M e OPENAI_PRICE_OUTPUT_PER_1M.</p>}
        </div>
      </div>
      <p className="text-xs text-mist/50">Denominadores: inícios ÷ visitantes; conclusões ÷ inícios; contatos ÷ conclusões; contratações ÷ contatos; missões ÷ resultados vistos. Jornadas deduplicadas pelo identificador aleatório do navegador. Catálogo completo em docs/16-catalogo-eventos.md.</p>
    </div>
  );
}

async function Radar() {
  const { sources, events } = await getRepo().listRadar();
  const src = (id: string) => sources.find((s) => s.id === id);
  const queue = events.filter((e) => e.kind === 'changed' && ['identificado', 'em_analise', 'revisado', 'aprovado'].includes(e.workflow ?? 'identificado'));
  const published = events.filter((e) => ['publicado', 'aplicado'].includes(e.workflow ?? '')).slice(0, 20);
  const last = sources.map((s) => s.lastCheckedAt).filter(Boolean).sort().pop() ?? null;
  const limited = sources.filter((s) => s.lastText != null && s.lastText.length < 500);
  const failing = sources.filter((s) => s.lastStatus == null || s.lastStatus >= 400);
  return (
    <div className="space-y-6">
      <div className="card grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <p className="flex items-center gap-2 text-sm"><span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lilac opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lilac" /></span><b>Monitorando {sources.length || 25} páginas oficiais do TikTok</b></p>
          <p className="mt-1 text-sm text-mist/65">Última verificação: <b className="text-mist">{last ? `${ago(last)} (${dt(last)})` : 'ainda não feita'}</b> · verificação automática de hora em hora · vocês recebem um e-mail quando uma página mudar.</p>
          <p className="mt-1 text-xs text-mist/45">O TikTok não avisa mudanças por API. A Central lê as páginas oficiais, compara com a leitura anterior e mostra o que entrou e o que saiu. Nada vai para o site sem a revisão de vocês.</p>
        </div>
        <CheckNow />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className={`card !p-4 ${queue.length ? '!border-sun/60' : ''}`}><p className="text-xs font-semibold uppercase tracking-wider text-mist/55">Para revisar</p><p className={`mt-1 text-3xl font-bold ${queue.length ? 'text-sun' : 'text-mist/40'}`}>{queue.length}</p></div>
        <div className="card !p-4"><p className="text-xs font-semibold uppercase tracking-wider text-mist/55">Publicadas no site</p><p className="mt-1 text-3xl font-bold">{published.length}</p></div>
        <div className="card !p-4"><p className="text-xs font-semibold uppercase tracking-wider text-mist/55">Páginas com alerta</p><p className="mt-1 text-3xl font-bold">{failing.length + limited.length}</p></div>
      </div>

      <section>
        <h2 className="text-lg font-semibold">Mudanças para revisar</h2>
        {!queue.length && <div className="card mt-3 text-sm text-mist/60">Nenhuma mudança nova nas páginas oficiais. Quando algo mudar, aparece aqui com o que entrou e o que saiu, e chega um e-mail para vocês.</div>}
        <ul className="mt-3 grid gap-3">{queue.map((e) => { const s = src(e.sourceId); return (
          <li key={e.id} className="card !border-sun/50">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs text-sun">Mudou em {dt(e.detectedAt)}</p><h3 className="font-semibold">{s?.titulo ?? e.sourceId}</h3></div>{s && <a href={s.url} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-1.5 !text-xs">Abrir página oficial ↗</a>}</div>
            {e.changeDetected ? <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-night p-3 text-xs leading-relaxed text-mist/80">{e.changeDetected}</pre> : <p className="mt-3 text-sm text-mist/60">{e.excerpt}</p>}
            <GuidelineEditor id={e.id} summary={e.summary ?? null} routes={e.routesImpacted ?? []} effectiveAt={e.effectiveAt ?? null} />
          </li>); })}</ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Publicadas no site</h2>
        {!published.length ? <p className="mt-2 text-sm text-mist/55">Nada publicado ainda. A página pública <a href="/diretrizes" className="text-lilac underline" target="_blank">/diretrizes</a> mostra as regras oficiais em vigor da base enquanto isso.</p>
          : <ul className="mt-3 grid gap-2">{published.map((e) => <li key={e.id} className="rounded-2xl border border-line bg-deep p-4 text-sm"><div className="flex flex-wrap justify-between gap-2"><b>{src(e.sourceId)?.titulo ?? e.sourceId}</b><span className="text-xs text-mist/50">publicada {e.publishedAt ? dt(e.publishedAt) : ''} · <Unpublish id={e.id} /></span></div><p className="mt-1 text-mist/70">{e.summary}</p></li>)}</ul>}
      </section>

      <details className="card">
        <summary className="cursor-pointer font-semibold">Páginas monitoradas ({sources.length})</summary>
        {(failing.length > 0 || limited.length > 0) && <p className="mt-3 text-xs text-sun">{failing.length ? `${failing.length} página(s) não abriram na última leitura. ` : ''}{limited.length ? `${limited.length} página(s) são montadas por JavaScript e mostram pouco texto: confiram de vez em quando direto no link.` : ''}</p>}
        <ul className="mt-3 divide-y divide-line/70 text-sm">{sources.map((s) => <li key={s.id} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <a className="min-w-0 hover:underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.titulo}</a>
          <span className="shrink-0 text-xs text-mist/50">{s.lastStatus == null || s.lastStatus >= 400 ? <span className="text-sun">não abriu</span> : s.lastText != null && s.lastText.length < 500 ? <span className="text-sun">leitura limitada</span> : 'ok'} · lida {s.lastCheckedAt ? ago(s.lastCheckedAt) : '—'}{s.lastChangedAt ? ` · mudou ${dt(s.lastChangedAt)}` : ''}</span>
        </li>)}</ul>
      </details>
    </div>
  );
}

function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'agora'; if (m < 60) return `há ${m} min`; const h = Math.round(m / 60); if (h < 48) return `há ${h} h`; return `há ${Math.round(h / 24)} dias`;
}

async function Kb() {
  const repo = getRepo();
  const fromDb = await repo.listKb();
  const items = fromDb.length ? fromDb : KB_SEED;
  const versions = await Promise.all(items.map(async (i) => [i.id, await repo.listKbVersions(i.id)] as const));
  const vmap = new Map(versions);
  return (
    <div className="space-y-4">
      {!fromDb.length && <p className="chip border-sun/60 text-sun">Mostrando a base semente do código. Carregue-a no banco com o script de seed.</p>}
      <div className="grid gap-3 md:grid-cols-2">{items.map((i) => (
        <div key={i.id} className="card"><div className="flex flex-wrap items-center gap-2"><span className="chip">{i.tipo.replace('_', ' ')}</span><span className={`chip ${i.status === 'valido' ? 'text-lilac' : 'text-sun'}`}>{i.status}</span><span className="text-xs text-mist/50">verificado em {i.data_verificacao} · v{i.versao}</span></div>
          <h3 className="mt-3 font-semibold">{i.titulo}</h3><p className="mt-2 text-sm text-mist/70">{i.conteudo}</p>{i.url && <a href={i.url} className="mt-1 block py-3 text-xs text-lilac underline" target="_blank" rel="noopener noreferrer">{i.fonte}</a>}
          {(vmap.get(i.id)?.length ?? 0) > 1 && <div className="mt-3 flex flex-wrap gap-3 border-t border-line pt-2">{vmap.get(i.id)!.slice(1, 4).map((v) => <KbRestore key={v.versao} id={i.id} versao={v.versao} />)}</div>}
        </div>))}</div>
      <details className="card"><summary className="cursor-pointer font-semibold">Adicionar ou atualizar item (somente admin)</summary><div className="mt-4"><JsonEditor action="kb" label="Salvar item" initial={JSON.stringify({ ...KB_SEED[0], versao: '1' }, null, 2)} /></div></details>
    </div>
  );
}

async function Methodology() {
  const versions = await getRepo().listMethodologies();
  return (
    <div className="space-y-6">
      <div className="card"><h2 className="font-semibold">Versões</h2>
        <ul className="mt-3 space-y-2 text-sm"><li className="flex justify-between"><span>{methodologyV2.version} (embarcada no código, ativa por padrão)</span><span className="chip border-sun/60 text-sun">v2</span></li><li className="flex justify-between"><span>{methodologyV1.version} (preservada para diagnósticos antigos)</span><span className="chip">v1</span></li>
          {versions.map((v) => <li key={v.version} className="flex justify-between"><span>{v.version} · criada {dt(v.createdAt)}</span><span className="flex items-center gap-3"><span className="chip">{v.status}</span>{v.status === 'draft' && <PublishVersion version={v.version} />}</span></li>)}</ul>
        <p className="mt-4 text-xs text-mist/50">Versões publicadas não mudam. Diagnósticos antigos continuam ligados à versão em que foram calculados.</p>
      </div>
      <div className="card"><h2 className="font-semibold">Nova versão (rascunho)</h2><p className="mt-1 text-sm text-mist/60">Edite pesos, perguntas ou sinais, troque o número da versão e salve. O sistema valida e mostra a prévia com os perfis de teste antes de publicar.</p>
        <div className="mt-4"><JsonEditor action="methodology" label="Validar e salvar rascunho" initial={JSON.stringify({ ...methodologyV2, version: '2.1.0' }, null, 2)} /></div></div>
    </div>
  );
}

async function Commercial() {
  const offers = await getOffers();
  return (
    <div className="card"><h2 className="font-semibold">Catálogo de serviços e produtos</h2>
      <p className="mt-1 text-sm text-mist/60">Preço nulo aparece como “sob consulta”. Link de checkout só depois de configurar a plataforma de pagamento. Este sistema não processa pagamentos.</p>
      <div className="mt-4"><JsonEditor action="offers" label="Salvar catálogo" initial={JSON.stringify(offers, null, 2)} /></div>
    </div>
  );
}
