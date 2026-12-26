import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireStaff } from '@/lib/supabase/server';
import { getRepo } from '@/lib/data';
import { methodologyV1 } from '@/lib/rota/methodology.v1';
import { methodologyV2 } from '@/lib/rota/v2/methodology.v2';
import { isV2 } from '@/lib/rota/compat';
import { ELIGIBILITY_LABEL } from '@/lib/rota/v2/types';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const st = await requireStaff(); if (!st) redirect('/admin');
  const { id } = await params;
  const data = await getRepo().adminGetSession(id); if (!data) notFound();
  await getRepo().audit(st.id, 'session.view', 'diagnostic_session', id);
  const { session, result } = data; const e = result?.engine;
  const label = (q: string) => (methodologyV2.questions.find((x) => x.id === q) ?? methodologyV1.questions.find((x) => x.id === q))?.label ?? q;
  return (
    <section className="wrap space-y-6 py-10">
      <Link href="/admin?tab=diagnosticos" className="text-sm text-lilac underline">← Diagnósticos</Link>
      <h1 className="text-2xl font-bold">Diagnóstico {id.slice(0, 8)} <span className="chip ml-2">metodologia {session.methodologyVersion}</span></h1>
      <p className="text-xs text-mist/50">Visitante anônimo: não é oportunidade comercial a menos que tenha pedido contato. Use só para melhorar a metodologia.</p>
      {e && isV2(e) && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="card"><p className="text-sm text-mist/60">Maior afinidade · começar agora</p><p className="text-xl font-bold">{e.topAffinity} · {e.startNow}</p><p className="text-sm">Complementar: {e.complementary ?? '—'}</p></div>
            <div className="card"><p className="text-sm text-mist/60">Confiança / preparação</p><p className="text-xl font-semibold">{e.confidence} · {e.readinessLevel}</p><p className="text-sm">Cobertura {Math.round(e.coverage * 100)}%</p></div>
            <div className="card"><p className="text-sm text-mist/60">Interpretação</p><p className="text-xl font-semibold">{result!.source}</p><p className="text-sm">{result!.fallbackReason ?? ''} · {result!.agentVersion}</p></div>
          </div>
          <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="text-xs uppercase text-mist/50"><tr><th className="py-2 text-left">Rota</th><th>Afinidade</th><th>Prontidão</th><th>E-book</th><th>Acesso</th></tr></thead>
            <tbody>{e.routes.map((r) => <tr key={r.route} className="border-t border-line/60 text-center"><td className="py-2 text-left font-semibold">{r.route}</td><td>{r.affinity ?? '—'}</td><td>{r.readiness ?? '—'}</td><td>{r.ebook.score ?? `${r.ebook.answered}/3`}</td><td>{ELIGIBILITY_LABEL[r.eligibility]}</td></tr>)}</tbody></table>
            {e.inconsistencies.length > 0 && <p className="mt-3 text-sm text-sun">Inconsistências: {e.inconsistencies.join(' · ')}</p>}
            <p className="mt-3 text-sm text-mist/70">Modalidades: {e.modalities.map((m) => m.name).join(', ')} · Missão: {e.mission?.id}</p>
          </div>
        </>
      )}
      {e && !isV2(e) && (
        <div className="card"><p className="text-sm text-mist/60">Diagnóstico v1 (preservado)</p><p className="text-xl font-bold">{e.primary?.name} {e.primary?.score} · complementar {e.secondary?.name} {e.secondary?.score}</p>
          <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">{e.routes.map((r) => <li key={r.route}>{r.route}: <b>{r.score}</b> · {r.eligibility}</li>)}</ul></div>
      )}
      <div className="card"><h2 className="font-semibold">Respostas declaradas</h2><dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">{Object.entries(session.answers).filter(([k]) => k !== 'nome').map(([k, v]) => <div key={k} className="border-b border-line/50 pb-2"><dt className="text-mist/60">{label(k)}</dt><dd>{v === null ? 'não sei' : Array.isArray(v) ? v.join(', ') : String(v)}</dd></div>)}</dl></div>
      <p className="text-xs text-mist/50">Acesso registrado em auditoria. O nome informado pela pessoa não é exibido aqui.</p>
    </section>
  );
}
