import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireStaff } from '@/lib/supabase/server';
import { getRepo } from '@/lib/data';
import { methodologyV1 } from '@/lib/rota/methodology.v1';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const st = await requireStaff(); if (!st) redirect('/admin');
  const { id } = await params;
  const data = await getRepo().adminGetSession(id); if (!data) notFound();
  await getRepo().audit(st.id, 'session.view', 'diagnostic_session', id);
  const { session, result } = data; const e = result?.engine;
  const label = (q: string) => methodologyV1.questions.find((x) => x.id === q)?.label ?? q;
  return (
    <section className="wrap space-y-6 py-10">
      <Link href="/admin?tab=diagnosticos" className="text-sm text-lilac underline">← Diagnósticos</Link>
      <h1 className="text-2xl font-bold">Diagnóstico {id.slice(0, 8)}</h1>
      {e && (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card"><p className="text-sm text-mist/60">Rota principal</p><p className="text-2xl font-bold">{e.primary?.name ?? '—'} {e.primary?.score}</p><p className="text-sm">Complementar: {e.secondary?.name} {e.secondary?.score}</p></div>
          <div className="card"><p className="text-sm text-mist/60">Confiança / preparação</p><p className="text-xl font-semibold">{e.confidence} · {e.readiness}</p><p className="text-sm">Cobertura {Math.round(e.coverage * 100)}%</p></div>
          <div className="card"><p className="text-sm text-mist/60">Explicação</p><p className="text-xl font-semibold">{result!.source}</p><p className="text-sm">{result!.fallbackReason ?? ''} · {result!.agentVersion}</p></div>
        </div>
      )}
      {e && <div className="card"><h2 className="font-semibold">Scores</h2><ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">{e.routes.map((r) => <li key={r.route}>{r.route}: <b>{r.score}</b> · {r.eligibility}</li>)}</ul>{e.inconsistencies.length > 0 && <p className="mt-3 text-sm text-sun">Inconsistências: {e.inconsistencies.join(' · ')}</p>}</div>}
      <div className="card"><h2 className="font-semibold">Respostas declaradas</h2><dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">{Object.entries(session.answers).map(([k, v]) => <div key={k} className="border-b border-line/50 pb-2"><dt className="text-mist/60">{label(k)}</dt><dd>{Array.isArray(v) ? v.join(', ') : String(v)}</dd></div>)}</dl></div>
      <p className="text-xs text-mist/50">Acesso registrado em auditoria. Dados pessoais: uso restrito ao atendimento.</p>
    </section>
  );
}
