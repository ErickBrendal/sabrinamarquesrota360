import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireStaff } from '@/lib/supabase/server';
import { getRepo } from '@/lib/data';
import { pipelineOf, PIPELINE } from '@/lib/data/types';
import { isV2 } from '@/lib/rota/compat';
import { ELIGIBILITY_LABEL } from '@/lib/rota/v2/types';
import { ActivityForm, NextStepForm, StageSelect } from '@/components/admin/Actions';
import { Card, PageHeader } from '@/components/ui/primitives';

export const dynamic = 'force-dynamic';
const dt = (s: string | null | undefined) => (s ? new Date(s).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—');
const NEED: Record<string, string> = { posicionamento: 'Nicho e posicionamento', comunicacao_live: 'Comunicação e LIVE', shop_preparacao: 'Preparação para o Shop', tecnologia_ia: 'Tecnologia e IA', constancia: 'Constância', outro: 'Outro' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const st = await requireStaff(); if (!st) redirect('/admin');
  const { id } = await params;
  const repo = getRepo();
  const data = await repo.adminGetLead(id); if (!data) notFound();
  await repo.audit(st.id, 'lead.view', 'lead', id);
  const { lead: l, result } = data;
  const acts = await repo.listLeadActivities(id);
  const e = result?.engine;
  return (
    <section className="wrap space-y-6 py-10">
      <Link href="/admin?tab=crm" className="text-sm text-lilac underline">← ROTA CRM</Link>
      <PageHeader eyebrow="Oportunidade" title={l.firstName} description={<>Pedido em {dt(l.createdAt)} · etapa: {PIPELINE.find(([k]) => k === pipelineOf(l.status))?.[1]}</>} actions={<StageSelect id={l.id} status={pipelineOf(l.status)} />} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="font-semibold">Contato autorizado</h2>
          <dl className="mt-3 space-y-1 text-sm">
            <div><dt className="inline text-mist/50">Canal: </dt><dd className="inline">{l.preferredChannel}</dd></div>
            <div><dt className="inline text-mist/50">Contato: </dt><dd className="inline">{l.email ?? l.whatsapp}</dd></div>
            <div><dt className="inline text-mist/50">Interesse: </dt><dd className="inline">{l.interest ?? '—'}</dd></div>
            <div><dt className="inline text-mist/50">Necessidade: </dt><dd className="inline">{l.need ? NEED[l.need] ?? l.need : '—'}</dd></div>
            <div><dt className="inline text-mist/50">Rota de interesse: </dt><dd className="inline">{l.routeInterest ?? '—'}</dd></div>
            <div><dt className="inline text-mist/50">Maturidade: </dt><dd className="inline">{l.maturity ?? '—'}</dd></div>
            <div><dt className="inline text-mist/50">Origem: </dt><dd className="inline">{l.origin ?? 'direto'}</dd></div>
            <div><dt className="inline text-mist/50">Comunicação promocional: </dt><dd className="inline">{l.promoConsent ? 'autorizada' : 'não autorizada'}</dd></div>
            {l.lostReason && <div><dt className="inline text-mist/50">Motivo de perda: </dt><dd className="inline">{l.lostReason}</dd></div>}
          </dl>
          <p className="mt-3 text-xs text-mist/50">Não use características sensíveis ou dificuldades pessoais para pressionar a venda.</p>
        </Card>
        <Card><h2 className="font-semibold">Próximo passo</h2><div className="mt-3"><NextStepForm id={l.id} nextStep={l.nextStep ?? null} nextStepAt={l.nextStepAt ?? null} staffId={st.id} /></div></Card>
        <Card><h2 className="font-semibold">Registrar contato, nota ou tarefa</h2><div className="mt-3"><ActivityForm leadId={l.id} /></div></Card>
      </div>
      <Card>
        <h2 className="font-semibold">Diagnóstico</h2>
        {!l.shareDiagnosis ? <p className="mt-2 text-sm text-mist/60">A pessoa não autorizou o compartilhamento do diagnóstico. Converse a partir do que ela contar no atendimento.</p>
          : !e ? <p className="mt-2 text-sm text-mist/60">Diagnóstico não encontrado (pode ter sido excluído pela pessoa).</p>
          : isV2(e) ? (
            <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
              <p><b>Maior afinidade:</b> {e.topAffinity} · <b>começar agora:</b> {e.startNow} · <b>complementar:</b> {e.complementary ?? '—'}</p>
              <p><b>Confiança:</b> {e.confidence} · <b>preparação:</b> {e.readinessLevel}</p>
              <p><b>Desafios:</b> {e.challenges.join(', ') || '—'}</p>
              <p><b>Apoio desejado:</b> {e.needs.support ?? '—'} · <b>aprende por:</b> {e.needs.learning.join(', ') || '—'}</p>
              <p className="md:col-span-2"><b>Acessos:</b> {e.routes.filter((r) => r.eligibility !== 'sem_requisito').map((r) => `${r.route}: ${ELIGIBILITY_LABEL[r.eligibility]}`).join(' · ')}</p>
              <p className="md:col-span-2"><b>Missão:</b> {e.mission?.title} · <b>Plano:</b> {e.plan.map((p) => p.title).join(' → ')}</p>
            </div>
          ) : <p className="mt-2 text-sm">Diagnóstico v1: {e.primary?.name} ({e.primary?.score})</p>}
      </Card>
      <Card>
        <h2 className="font-semibold">Histórico</h2>
        <ul className="mt-3 space-y-2 text-sm">{acts.map((a) => <li key={a.id} className="border-b border-line/50 pb-2"><span className="chip mr-2">{a.kind}</span>{a.text}<span className="ml-2 text-xs text-mist/50">{dt(a.createdAt)}{a.dueAt ? ` · prazo ${dt(a.dueAt)}` : ''}</span></li>)}</ul>
        {!acts.length && <p className="mt-2 text-sm text-mist/50">Nenhum registro ainda.</p>}
      </Card>
    </section>
  );
}
