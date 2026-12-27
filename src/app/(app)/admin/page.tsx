import { BusinessModel } from '@/components/admin/BusinessModel';
import Link from 'next/link';
import { ADMIN_TABS } from '@/lib/nav';
import { Badge, EmptyState, PageHeader, Stat, Tabs } from '@/components/ui/primitives';
import { env, flags } from '@/lib/env';
import { requireStaff } from '@/lib/supabase/server';
import { getRepo } from '@/lib/data';
import { AdminLogin } from '@/components/admin/Login';
import { JsonEditor, KbRestore, PublishVersion, RadarEditor, RadarReview, RadarRun, StageSelect } from '@/components/admin/Actions';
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
  const tab = sp.tab ?? 'participantes';
  const repo = getRepo();
  return (
    <section className="wrap py-10">
      <PageHeader eyebrow="Rota do Criador 360°" title={`Olá, ${staff.name}`} description="Área restrita aos administradores (Erick e Sabrina)." actions={<>
        {staff.dev && <Badge tone="sun">modo desenvolvimento</Badge>}
        <Badge>banco: {repo.kind === 'memory' ? 'memória (local)' : 'Supabase'}</Badge>
        <Badge>IA: {flags.ai ? 'ativa' : 'desligada (explicação automática)'}</Badge>
        <Badge>TikTok Login Kit: {flags.tiktokLogin ? 'ativo' : 'aguardando aprovação'}</Badge>
      </>} />
      <div className="mt-6"><Tabs items={ADMIN_TABS} active={tab} hrefFor={(k) => `/admin?tab=${k}`} /></div>
      <div className="mt-8">
        {tab === 'participantes' && <Participants sp={sp} />}
        {tab === 'analises' && <Analyses sp={sp} />}
        {tab === 'pedidos' && <Orders />}
        {tab === 'mentorias' && <Mentorships />}
        {tab === 'visao' && <Overview />}
        {tab === 'analytics' && <Analytics sp={sp} />}
        {tab === 'diagnosticos' && <Diagnostics />}
        {(tab === 'crm' || tab === 'oportunidades') && <Crm />}
        {tab === 'radar' && <Radar />}
        {tab === 'base' && <Kb />}
        {tab === 'metodologia' && <Methodology />}
        {tab === 'comercial' && <Commercial />}
      </div>
    </section>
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
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{ANALISE_STATUS.map(([k, l]) => <Link key={k} href={`/admin?tab=analises&status=${k}`} className={`card !p-4 ${sp.status === k ? 'border-sun' : ''}`}><p className="text-xs uppercase tracking-wider text-mist/60">{l}</p><p className="text-2xl font-bold">{count(k)}</p></Link>)}</div>
      <div className="flex items-center justify-between"><p className="text-sm text-mist/60">{list.length} análise(s){sp.status ? ` · ${label[sp.status]}` : ''} {sp.status && <Link href="/admin?tab=analises" className="ml-2 text-lilac underline">ver todas</Link>}</p><a className="text-sm text-lilac underline" href="/analise-perfil" target="_blank">Abrir formulário público ↗</a></div>
      {!list.length ? <div className="card text-center text-sm text-mist/60">Nenhuma análise ainda. Os pedidos feitos em <b>/analise-perfil</b> aparecem aqui com todas as respostas.</div> : (
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-deep text-xs uppercase text-mist/60"><tr><th className="p-3">Pessoa</th><th>Rota</th><th>Nicho</th><th>Momento</th><th>Status</th><th>IA</th><th>Recebida</th></tr></thead>
            <tbody>{list.map((a) => (
              <tr key={a.id} className="border-t border-line">
                <td className="p-3"><Link href={`/admin/analises/${a.id}`} className="font-semibold hover:underline">{a.name}</Link><div className="text-xs text-mist/50">{a.tiktok ?? a.email}</div></td>
                <td className="font-semibold text-sun">{a.summary.rota}</td><td className="text-xs">{a.summary.nichos.slice(0, 2).join(', ')}</td><td className="text-xs">{a.summary.momento}</td>
                <td><span className="chip">{label[a.status]}</span></td><td className="text-xs">{a.aiDraft ? '✓' : '—'}</td><td className="text-xs">{dtf(a.createdAt)}</td>
              </tr>))}</tbody>
          </table>
        </div>)}
    </div>
  );
}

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
      <div className="overflow-x-auto rounded-2xl border border-line">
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
  const pill = (on: boolean) => `rounded-full border px-3 py-1 text-sm ${on ? 'border-sun bg-sun/10 text-sun' : 'border-line text-mist/80'}`;
  return (
    <ParticipantsBoard list={list} summary={summarize(all)} linkFor={(id) => `/admin/participantes/${id}`} view={sp.ver === 'lista' ? 'lista' : 'quadro'} viewHref={(v) => href('ver', v === 'quadro' ? '' : v)}
      toolbar={<>
        <form action="/admin" className="flex gap-2"><input type="hidden" name="tab" value="participantes" />{sp.ver && <input type="hidden" name="ver" value={sp.ver} />}
          <input name="q" defaultValue={sp.q ?? ''} placeholder="Buscar nome, e-mail, @ ou turma" className="field !w-64 !py-2" aria-label="Buscar participante" /><button className="btn-ghost !py-2">Buscar</button></form>
        <Link href={href('status', '')} className={pill(!sp.status)}>Todos</Link>
        {PARTICIPANT_STATUS.map(([k, l]) => <Link key={k} href={href('status', k)} className={pill(sp.status === k)}>{l}</Link>)}
        <span className="mx-1 text-mist/30">|</span>
        {OWNERS.map((o) => <Link key={o} href={href('resp', sp.resp === o ? '' : o)} className={pill(sp.resp === o)}>Com {o}</Link>)}
        <a className="btn-ghost !py-2" href="/api/admin/participantes">Exportar CSV</a>
      </>} />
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
        <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-line"><td className="p-3">{dt(r.createdAt)}</td><td>{r.status}{r.protectedFlow ? ' · protegido' : ''}</td><td>{r.primaryRoute ?? '—'}</td><td>{r.source ?? '—'}</td><td>{r.methodologyVersion}</td><td><Link className="text-lilac underline" href={`/admin/diagnosticos/${r.id}`}>abrir</Link></td></tr>)}</tbody>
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

const WF_LABEL: Record<string, string> = { identificado: 'Identificado', em_analise: 'Em análise', revisado: 'Revisado', aprovado: 'Aprovado', publicado: 'Publicado na base', aplicado: 'Aplicado', descartado: 'Descartado' };
async function Radar() {
  const { sources, events } = await getRepo().listRadar();
  const open = events.filter((e) => !['aplicado', 'descartado'].includes(e.workflow ?? 'identificado') && e.reviewStatus !== 'ignorado');
  const flow = ['identificado', 'em_analise', 'revisado', 'aprovado', 'publicado', 'aplicado'];
  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="font-semibold">Radar 360°: governança das atualizações oficiais</h2><p className="text-sm text-mist/60">O TikTok não oferece API de mudanças de diretrizes. O Radar compara o texto de páginas oficiais e abre um fluxo editorial. Nenhuma notícia muda regras de diagnóstico sozinha: só um admin aprova, publica na base e aplica à metodologia.</p></div>
        <RadarRun />
      </div>
      <div className="flex flex-wrap gap-2 text-xs">{flow.map((w, k) => <span key={w} className="chip">{k + 1}. {WF_LABEL[w]} · {events.filter((e) => (e.workflow ?? 'identificado') === w).length}</span>)}</div>
      <div className="card"><h2 className="font-semibold">Em andamento ({open.length})</h2>
        <ul className="mt-4 space-y-3 text-sm">{open.map((e) => { const src = sources.find((s) => s.id === e.sourceId); return (
          <li key={e.id} className="rounded-xl border border-line p-3">
            <div className="flex flex-wrap justify-between gap-2"><span className="font-semibold">{src?.titulo ?? e.sourceId}</span><span className="chip">{WF_LABEL[e.workflow ?? 'identificado']} · {e.kind === 'changed' ? 'mudou' : e.kind === 'error' ? 'erro de leitura' : 'primeira leitura'} · {dt(e.detectedAt)} · v{e.version ?? 1}</span></div>
            <p className="mt-1 text-xs text-mist/50">Região {e.region ?? 'BR'}{e.routesImpacted?.length ? ` · rotas: ${e.routesImpacted.join(', ')}` : ''}</p>
            {src && <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-xs text-lilac underline">abrir fonte oficial</a>}
            <p className="mt-2 text-xs text-mist/60">{e.excerpt}</p>
            <RadarEditor id={e.id} workflow={e.workflow ?? 'identificado'} summary={e.summary ?? null} routes={e.routesImpacted ?? []} />
            {e.kind === 'first_seen' && <div className="mt-2"><RadarReview id={e.id} /></div>}
          </li>); })}</ul>
        {!open.length && <p className="mt-3 text-sm text-mist/60">Nada em andamento.</p>}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line"><table className="w-full text-left text-sm"><thead className="bg-deep text-xs uppercase text-mist/60"><tr><th className="p-3">Fonte</th><th>HTTP</th><th>Última verificação</th><th>Última mudança</th></tr></thead>
        <tbody>{sources.map((s) => <tr key={s.id} className="border-t border-line"><td className="p-3"><a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.titulo}</a></td><td>{s.lastStatus ?? '—'}</td><td>{dt(s.lastCheckedAt)}</td><td>{dt(s.lastChangedAt)}</td></tr>)}</tbody></table>
        {!sources.length && <p className="p-6 text-sm text-mist/60">Ainda não verificado. Use “Verificar fontes agora” ou aguarde o agendamento.</p>}
      </div>
    </div>
  );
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
          <h3 className="mt-3 font-semibold">{i.titulo}</h3><p className="mt-2 text-sm text-mist/70">{i.conteudo}</p>{i.url && <a href={i.url} className="mt-2 block text-xs text-lilac underline" target="_blank" rel="noopener noreferrer">{i.fonte}</a>}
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
