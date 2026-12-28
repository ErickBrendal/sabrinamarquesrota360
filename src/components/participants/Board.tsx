import type { ReactNode } from 'react';
import { PARTICIPANT_STATUS, STATUS_LABEL, GOALS, INTERESTS, labelOf, type Participant, type ParticipantSummary } from '@/lib/participants/types';

// Quadro de participantes: componente de apresentação (sem acesso a dados), usado no painel e na demonstração.
const d = (s: string | null) => (s ? new Date(s.length === 10 ? s + 'T12:00:00' : s).toLocaleDateString('pt-BR') : '—');
const TONE: Record<string, string> = { cliente_ativo: 'border-sun/70 text-sun', aguardando_ativacao: 'border-lilac/70 text-lilac', pausado: 'border-mist/40 text-mist/70', encerrado: 'border-mist/30 text-mist/50', nao_seguiu: 'border-mist/30 text-mist/50' };

export function StatusChip({ status }: { status: Participant['status'] }) {
  return <span className={`chip ${TONE[status] ?? ''}`}>{STATUS_LABEL[status]}</span>;
}

export function ParticipantsBoard({ list, summary, linkFor, toolbar, view = 'quadro', viewHref }: {
  list: Participant[]; summary: ParticipantSummary; linkFor: (id: string) => string; toolbar?: ReactNode; view?: 'quadro' | 'lista'; viewHref?: (v: 'quadro' | 'lista') => string;
}) {
  const stats: [string, number, string][] = [
    ['Cadastros', summary.total, `${summary.newLast7} nos últimos 7 dias`],
    ['Interessados', summary.byStatus.interessado + summary.byStatus.em_contato, 'interessado + em contato'],
    ['Aguardando ativação', summary.byStatus.aguardando_ativacao, 'decidiram entrar'],
    ['Clientes ativos', summary.activeClients, `${summary.byStatus.pausado} pausados · ${summary.byStatus.encerrado} encerrados`],
  ];
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([l, v, h]) => <div key={l} className="card !p-4"><p className="text-xs uppercase tracking-wider text-mist/60">{l}</p><p className="mt-1 text-2xl font-bold sm:text-3xl">{v}</p><p className="text-xs text-mist/50">{h}</p></div>)}
      </div>
      {summary.pendingFollowUps > 0 && <p className="rounded-xl border border-sun/50 bg-sun/10 px-4 py-2 text-sm text-sun">{summary.pendingFollowUps} próximo(s) passo(s) com data vencida.</p>}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">{toolbar}</div>
        {viewHref && <div className="flex gap-1 rounded-full border border-line p-1 text-sm">{(['quadro', 'lista'] as const).map((v) => <a key={v} href={viewHref(v)} className={`rounded-full px-3 py-1 ${view === v ? 'bg-sun text-night' : 'text-mist/70'}`}>{v === 'quadro' ? 'Quadro' : 'Lista'}</a>)}</div>}
      </div>
      {!list.length ? (
        <div className="card text-center text-sm text-mist/60">Nenhum participante encontrado. Os cadastros feitos em <b>/cadastro</b> e os pedidos da Sessão Zero aparecem aqui.</div>
      ) : view === 'lista' ? (<>
        <ul className="grid gap-2 md:hidden">{list.map((p) => (
          <li key={p.id}><a href={linkFor(p.id)} className="block rounded-2xl border border-line bg-deep p-4 text-sm">
            <div className="flex items-center justify-between gap-2"><b className="truncate">{p.name}</b><StatusChip status={p.status} /></div>
            <p className="mt-1 truncate text-xs text-mist/55">{p.tiktok ? `${p.tiktok} · ` : ''}{p.email}</p>
            <p className="mt-1 text-xs text-mist/60">{labelOf(INTERESTS, p.interest)}{p.owner ? ` · com ${p.owner}` : ''}</p>
            {p.nextStep && <p className="mt-1 text-xs text-lilac">→ {p.nextStep}{p.nextStepAt ? ` · ${d(p.nextStepAt)}` : ''}</p>}
          </a></li>))}</ul>
        <div className="hidden overflow-x-auto rounded-2xl border border-line md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-deep text-xs uppercase text-mist/60"><tr><th className="p-3">Nome</th><th>Status</th><th>Contato</th><th>Interesse</th><th>Plano</th><th>Responsável</th><th>Cadastro</th></tr></thead>
            <tbody>{list.map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="p-3"><a href={linkFor(p.id)} className="font-semibold hover:underline">{p.name}</a>{p.isDemo && <span className="ml-2 chip text-[10px]">exemplo</span>}<div className="text-xs text-mist/50">{p.tiktok ?? ''}</div></td>
                <td><StatusChip status={p.status} /></td>
                <td className="text-xs">{p.email}<br />{p.whatsapp ?? ''}</td>
                <td className="text-xs">{labelOf(INTERESTS, p.interest)}</td>
                <td className="text-xs">{p.plan ?? '—'}{p.cohort ? ` · ${p.cohort}` : ''}</td>
                <td className="text-xs">{p.owner ?? '—'}</td>
                <td className="text-xs">{d(p.createdAt)}</td>
              </tr>))}</tbody>
          </table>
        </div></>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {PARTICIPANT_STATUS.map(([k, l]) => { const items = list.filter((p) => p.status === k); return (
            <div key={k} className={`w-72 shrink-0 rounded-2xl border p-3 ${k === 'cliente_ativo' ? 'border-sun/40 bg-sun/5' : 'border-line bg-deep/60'}`}>
              <p className="flex justify-between text-xs font-semibold uppercase tracking-wider text-mist/70"><span>{l}</span><span>{items.length}</span></p>
              <div className="mt-3 space-y-2">{items.map((p) => (
                <a key={p.id} href={linkFor(p.id)} className="block rounded-xl border border-line bg-night p-3 text-sm transition hover:border-lilac">
                  <p className="flex items-center justify-between gap-2 font-semibold"><span className="truncate">{p.name}</span>{p.isDemo && <span className="chip text-[10px]">exemplo</span>}</p>
                  <p className="mt-1 truncate text-xs text-mist/60">{p.tiktok ? `${p.tiktok} · ` : ''}{labelOf(GOALS, p.goal)}</p>
                  {p.status === 'cliente_ativo' && <p className="mt-1 text-xs text-sun">{p.plan}{p.cohort ? ` · ${p.cohort}` : ''} · desde {d(p.startDate)}</p>}
                  {p.nextStep && <p className="mt-1 text-xs text-lilac">→ {p.nextStep}{p.nextStepAt ? ` · ${d(p.nextStepAt)}` : ''}</p>}
                  <p className="mt-1 text-[11px] text-mist/40">{p.owner ? `Com ${p.owner} · ` : ''}cadastro {d(p.createdAt)}</p>
                </a>))}
                {!items.length && <p className="px-1 text-xs text-mist/40">—</p>}
              </div>
            </div>); })}
        </div>
      )}
    </div>
  );
}
