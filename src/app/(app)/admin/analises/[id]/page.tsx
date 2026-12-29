import { notFound, redirect } from 'next/navigation';
import { requireStaff } from '@/lib/supabase/server';
import { getRepo } from '@/lib/data';
import { getConsultoria } from '@/lib/consultoria/repo';
import { ANALISE_QUESTIONS, STEPS } from '@/lib/analise/questions';
import { ANALISE_STATUS } from '@/lib/consultoria/types';
import { AnalysisControls, DraftView } from '@/components/admin/ConsultoriaAdmin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Análise de perfil', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const st = await requireStaff('admin'); if (!st) redirect('/admin');
  const { id } = await params;
  const a = await getConsultoria().getAnalysis(id); if (!a) notFound();
  await getRepo().audit(st.id, 'analise.view', 'profile_analysis', id);
  const label = Object.fromEntries(ANALISE_STATUS);
  const wa = a.whatsapp ? `https://wa.me/${a.whatsapp.replace(/\D/g, '').replace(/^(?!55)/, '55')}` : null;
  return (
    <section className="wrap space-y-6 py-10">
      <a href="/admin?tab=analises" className="text-sm text-lilac underline">← Análises de perfil</a>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="eyebrow">Análise de perfil · {label[a.status]}</p><h1 className="h2 mt-2">{a.name}</h1>
          <p className="mt-1 text-sm text-mist/60">{a.email}{a.whatsapp ? ` · ${a.whatsapp}` : ''}{a.tiktok ? ` · ${a.tiktok}` : ''} · recebida em {new Date(a.createdAt).toLocaleString('pt-BR')}</p></div>
        <div className="flex flex-wrap gap-2 text-sm">
          {a.tiktok && <a className="btn-ghost !py-2" target="_blank" rel="noopener noreferrer" href={`https://www.tiktok.com/${a.tiktok}`}>Ver perfil no TikTok ↗</a>}
          {wa && <a className="btn-ghost !py-2" target="_blank" rel="noopener noreferrer" href={wa}>WhatsApp ↗</a>}
          <a className="btn-ghost !py-2" href={`mailto:${a.email}`}>E-mail</a>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {([['Rota de partida', `Rota ${a.summary.rota}`], ['Nichos', a.summary.nichos.join(' · ')], ['Formato de LIVE', a.summary.formatoLive], ['Monetização', a.summary.monetizacao], ...(a.summary.crescimentoPago ? [['Crescimento pago', a.summary.crescimentoPago]] : [])] as [string, string][]).map(([k, v]) => <div key={k} className="card !p-4"><p className="text-xs uppercase tracking-wider text-mist/50">{k}</p><p className="mt-1 font-semibold">{v}</p></div>)}
      </div>
      {a.summary.alertas.length > 0 && <ul className="rounded-xl border border-sun/50 bg-sun/5 p-4 text-sm text-sun">{a.summary.alertas.map((x) => <li key={x}>• {x}</li>)}</ul>}
      {a.message && <div className="card text-sm"><p className="text-xs uppercase tracking-wider text-mist/50">O que a pessoa quer que a mentoria saiba</p><p className="mt-2 whitespace-pre-line">“{a.message}”</p></div>}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {a.aiDraft && <DraftView d={a.aiDraft} model={a.aiModel} />}
          {STEPS.map((s) => (
            <div key={s.n} className="card">
              <p className="eyebrow">Etapa {s.n}</p><h2 className="mt-1 font-semibold">{s.title}</h2>
              <dl className="mt-4 space-y-3 text-sm">{ANALISE_QUESTIONS.filter((q) => q.step === s.n).map((q) => (
                <div key={q.id}><dt className="text-mist/50">{q.id.slice(1)}. {q.label}</dt><dd className="mt-0.5 font-medium">{Array.isArray(a.answers[q.id]) ? (a.answers[q.id] as string[]).join(' · ') : (a.answers[q.id] as string) ?? '—'}</dd></div>))}
              </dl>
            </div>))}
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start"><AnalysisControls key={a.updatedAt} id={a.id} status={a.status} owner={a.owner} notes={a.notes} hasDraft={!!a.aiDraft} /></div>
      </div>
    </section>
  );
}
