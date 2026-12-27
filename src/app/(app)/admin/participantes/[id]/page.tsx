import { notFound, redirect } from 'next/navigation';
import { requireStaff } from '@/lib/supabase/server';
import { getRepo } from '@/lib/data';
import { getParticipants } from '@/lib/participants/repo';
import { isV2 } from '@/lib/rota/compat';
import { ParticipantDetail } from '@/components/participants/Detail';
import { activateParticipant, addParticipantNote, deleteParticipant, patchParticipant, setParticipantStatus } from '@/lib/actions/participants';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Participante', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const st = await requireStaff('admin'); if (!st) redirect('/admin');
  const { id } = await params;
  const repo = getParticipants();
  const p = await repo.get(id); if (!p) notFound();
  await getRepo().audit(st.id, 'participant.view', 'participant', id);
  const acts = await repo.listActivities(id);
  // Diagnóstico só aparece se a pessoa autorizou o vínculo.
  const diag = p.shareDiagnosis && p.sessionId ? await getRepo().adminGetSession(p.sessionId) : null;
  const e = diag?.result?.engine;
  const diagnosis = (
    <div className="card"><h2 className="font-semibold">Resultado da Bússola</h2>
      {!p.shareDiagnosis ? <p className="mt-2 text-sm text-mist/60">A pessoa não vinculou um resultado da Bússola ao cadastro.</p>
        : !e ? <p className="mt-2 text-sm text-mist/60">Resultado não encontrado (pode ter sido excluído pela pessoa).</p>
        : isV2(e) ? <div className="mt-3 grid gap-2 text-sm md:grid-cols-3"><p><b>Começar por:</b> {e.startNow}</p><p><b>Maior afinidade:</b> {e.topAffinity}</p><p><b>Complementar:</b> {e.complementary ?? '—'}</p><p className="md:col-span-3"><b>Desafios:</b> {e.challenges.join(', ') || '—'} · <b>Primeira missão:</b> {e.mission?.title ?? '—'}</p><a className="text-lilac underline" href={`/admin/diagnosticos/${p.sessionId}`}>Abrir diagnóstico completo</a></div>
        : <p className="mt-2 text-sm">Diagnóstico v1: {e.primary?.name}</p>}
    </div>
  );
  return (
    <section className="wrap py-10">
      <ParticipantDetail key={p.updatedAt} p={p} activities={acts} diagnosis={diagnosis} backHref="/admin?tab=participantes"
        actions={{ setStatus: setParticipantStatus, activate: activateParticipant, patch: patchParticipant, note: addParticipantNote, remove: deleteParticipant }} />
    </section>
  );
}
