import Link from 'next/link';
import { ADMIN_TABS } from '@/lib/nav';
import { Badge, PageHeader, Stat, Tabs } from '@/components/ui/primitives';
import { env, flags } from '@/lib/env';
import { requireStaff } from '@/lib/supabase/server';
import { getRepo } from '@/lib/data';
import { AdminLogin } from '@/components/admin/Login';
import { JsonEditor, LeadStatus, PublishVersion, RadarReview, RadarRun } from '@/components/admin/Actions';
import { getOffers } from '@/lib/commercial/offers';
import { methodologyV1 } from '@/lib/rota/methodology.v1';
import { KB_SEED } from '@/lib/kb/seed';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Painel', robots: { index: false } };

const dt = (s: string | null) => (s ? new Date(s).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—');

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const staff = await requireStaff();
  if (!staff) return <section className="wrap py-16"><AdminLogin supabaseUrl={env.supabaseUrl} anonKey={env.supabaseAnon} devMode={flags.devAdmin} /></section>;
  const tab = (await searchParams).tab ?? 'visao';
  const repo = getRepo();
  return (
    <section className="wrap py-10">
      <PageHeader eyebrow="Rota do Criador 360°" title="Painel da equipe" actions={<>
        {staff.dev && <Badge tone="sun">modo desenvolvimento</Badge>}
        <Badge>banco: {repo.kind === 'memory' ? 'memória (local)' : 'Supabase'}</Badge>
        <Badge>IA: {flags.ai ? 'ativa' : 'desligada (explicação automática)'}</Badge>
        <Badge>TikTok Login Kit: {flags.tiktokLogin ? 'ativo' : 'aguardando aprovação'}</Badge>
      </>} />
      <div className="mt-6"><Tabs items={ADMIN_TABS} active={tab} hrefFor={(k) => `/admin?tab=${k}`} /></div>
      <div className="mt-8">
        {tab === 'visao' && <Overview />}
        {tab === 'diagnosticos' && <Diagnostics />}
        {tab === 'oportunidades' && <Leads />}
        {tab === 'radar' && <Radar />}
        {tab === 'base' && <Kb />}
        {tab === 'metodologia' && <Methodology />}
        {tab === 'comercial' && <Commercial />}
      </div>
    </section>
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

async function Leads() {
  const rows = await getRepo().adminListLeads();
  return (
    <div>
      <div className="mb-4 flex justify-between"><p className="text-sm text-mist/60">Pessoas que pediram contato com consentimento. Não use para outras finalidades.</p><a className="btn-ghost !py-2" href="/api/admin/export">Exportar CSV</a></div>
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full text-left text-sm"><thead className="bg-deep text-xs uppercase text-mist/60"><tr><th className="p-3">Data</th><th>Nome</th><th>Canal</th><th>Contato</th><th>Interesse</th><th>Rota</th><th>Status</th></tr></thead>
          <tbody>{rows.map((l) => <tr key={l.id} className="border-t border-line"><td className="p-3">{dt(l.createdAt)}</td><td>{l.firstName}</td><td>{l.preferredChannel}</td><td>{l.email ?? l.whatsapp}</td><td>{l.interest ?? '—'}</td><td>{l.primaryRoute ?? '—'}</td><td><LeadStatus lead={l} /></td></tr>)}</tbody>
        </table>
        {!rows.length && <p className="p-6 text-sm text-mist/60">Nenhuma oportunidade ainda.</p>}
      </div>
    </div>
  );
}

async function Radar() {
  const { sources, events } = await getRepo().listRadar();
  const pending = events.filter((e) => e.reviewStatus === 'pendente');
  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="font-semibold">Radar de atualizações oficiais</h2><p className="text-sm text-mist/60">O TikTok não tem API de mudanças de diretrizes. O radar compara o texto das páginas oficiais e abre revisão humana. Nada vai ao site sem revisão.</p></div>
        <RadarRun />
      </div>
      <div className="card"><h2 className="font-semibold">Pendentes de revisão ({pending.length})</h2>
        <ul className="mt-4 space-y-3 text-sm">{pending.map((e) => { const src = sources.find((s) => s.id === e.sourceId); return (
          <li key={e.id} className="rounded-xl border border-line p-3"><div className="flex flex-wrap justify-between gap-2"><span className="font-semibold">{src?.titulo ?? e.sourceId}</span><span className="chip">{e.kind === 'changed' ? 'mudou' : e.kind === 'error' ? 'erro' : 'primeira leitura'} · {dt(e.detectedAt)}</span></div>
            {src && <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-xs text-lilac underline">abrir fonte oficial</a>}
            <p className="mt-2 text-xs text-mist/60">{e.excerpt}</p><div className="mt-2"><RadarReview id={e.id} /></div></li>); })}</ul>
        {!pending.length && <p className="mt-3 text-sm text-mist/60">Nada pendente.</p>}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line"><table className="w-full text-left text-sm"><thead className="bg-deep text-xs uppercase text-mist/60"><tr><th className="p-3">Fonte</th><th>HTTP</th><th>Última verificação</th><th>Última mudança</th></tr></thead>
        <tbody>{sources.map((s) => <tr key={s.id} className="border-t border-line"><td className="p-3"><a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.titulo}</a></td><td>{s.lastStatus ?? '—'}</td><td>{dt(s.lastCheckedAt)}</td><td>{dt(s.lastChangedAt)}</td></tr>)}</tbody></table>
        {!sources.length && <p className="p-6 text-sm text-mist/60">Ainda não verificado. Use “Verificar fontes agora” ou aguarde o agendamento.</p>}
      </div>
    </div>
  );
}

async function Kb() {
  const fromDb = await getRepo().listKb();
  const items = fromDb.length ? fromDb : KB_SEED;
  return (
    <div className="space-y-4">
      {!fromDb.length && <p className="chip border-sun/60 text-sun">Mostrando a base semente do código. Carregue-a no banco com o script de seed.</p>}
      <div className="grid gap-3 md:grid-cols-2">{items.map((i) => (
        <div key={i.id} className="card"><div className="flex flex-wrap items-center gap-2"><span className="chip">{i.tipo.replace('_', ' ')}</span><span className={`chip ${i.status === 'valido' ? 'text-lilac' : 'text-sun'}`}>{i.status}</span><span className="text-xs text-mist/50">verificado em {i.data_verificacao} · v{i.versao}</span></div>
          <h3 className="mt-3 font-semibold">{i.titulo}</h3><p className="mt-2 text-sm text-mist/70">{i.conteudo}</p>{i.url && <a href={i.url} className="mt-2 block text-xs text-lilac underline" target="_blank" rel="noopener noreferrer">{i.fonte}</a>}</div>))}</div>
      <details className="card"><summary className="cursor-pointer font-semibold">Adicionar ou atualizar item (somente admin)</summary><div className="mt-4"><JsonEditor action="kb" label="Salvar item" initial={JSON.stringify({ ...KB_SEED[0], versao: '1' }, null, 2)} /></div></details>
    </div>
  );
}

async function Methodology() {
  const versions = await getRepo().listMethodologies();
  return (
    <div className="space-y-6">
      <div className="card"><h2 className="font-semibold">Versões</h2>
        <ul className="mt-3 space-y-2 text-sm"><li className="flex justify-between"><span>{methodologyV1.version} (embarcada no código)</span><span className="chip">base</span></li>
          {versions.map((v) => <li key={v.version} className="flex justify-between"><span>{v.version} · criada {dt(v.createdAt)}</span><span className="flex items-center gap-3"><span className="chip">{v.status}</span>{v.status === 'draft' && <PublishVersion version={v.version} />}</span></li>)}</ul>
        <p className="mt-4 text-xs text-mist/50">Versões publicadas não mudam. Diagnósticos antigos continuam ligados à versão em que foram calculados.</p>
      </div>
      <div className="card"><h2 className="font-semibold">Nova versão (rascunho)</h2><p className="mt-1 text-sm text-mist/60">Edite pesos, perguntas ou sinais, troque o número da versão e salve. O sistema valida e mostra a prévia com os perfis de teste antes de publicar.</p>
        <div className="mt-4"><JsonEditor action="methodology" label="Validar e salvar rascunho" initial={JSON.stringify({ ...methodologyV1, version: '1.1.0' }, null, 2)} /></div></div>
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
