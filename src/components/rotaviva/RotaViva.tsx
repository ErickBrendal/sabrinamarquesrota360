'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { CheckinRow, MissionRow, ResultRow } from '@/lib/data/types';
import type { EngineResultV2 } from '@/lib/rota/v2/types';
import { QUADRO, QUADRO_LEVELS, quadroScore } from '@/lib/rota/v2/quadro';
import type { DiagnosticApi } from '@/components/diagnostico/api';

// Rota Viva: acompanhamento evolutivo. A evolução vem só de registros feitos pela pessoa.
export function RotaViva({ api }: { api: DiagnosticApi }) {
  const [res, setRes] = useState<ResultRow | null | undefined>(undefined);
  const [data, setData] = useState<{ missions: MissionRow[]; checkins: CheckinRow[] }>({ missions: [], checkins: [] });
  const [f, setF] = useState({ executed: '', difficulty: '', availabilityChange: '', observed: '', nextStep: '' });
  const [q, setQ] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState('');
  const reload = async () => { const r = await api.rotaViva?.get(); if (r) setData(r); };
  useEffect(() => { api.getResult().then((r) => setRes(r?.result ?? null)).catch(() => setRes(null)); void reload(); }, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!api.rotaViva) return <div className="card text-center"><h1 className="h2">Rota Viva em breve</h1><p className="mt-3 text-mist/70">O acompanhamento semanal ainda não está ativo neste ambiente.</p></div>;
  if (res === undefined) return <p className="text-center text-mist/70" role="status">Carregando…</p>;
  if (!res) return <div className="card mx-auto max-w-xl text-center"><h1 className="h2">Faça a Bússola primeiro</h1><p className="mt-3 text-mist/70">A Rota Viva acompanha a evolução a partir do seu diagnóstico.</p><Link className="btn-sun mt-6" href="/diagnostico">Descobrir minha rota gratuitamente</Link></div>;

  const e = res.engine as EngineResultV2;
  const mission = e.schema === 2 ? e.mission : null;
  const ms = data.missions.find((m) => m.missionId === mission?.id)?.status ?? null;
  const cycles = data.checkins.map((c) => ({ ...c, s: quadroScore(c.quadro) }));
  const first = cycles.find((c) => c.s.score !== null), last = [...cycles].reverse().find((c) => c.s.score !== null);

  async function send(ev: React.FormEvent) {
    ev.preventDefault(); setMsg('');
    const r = await api.rotaViva!.checkin({ ...f, quadro: q });
    if (r.ok) { setMsg('Check-in registrado.'); setF({ executed: '', difficulty: '', availabilityChange: '', observed: '', nextStep: '' }); setQ({}); await reload(); }
    else setMsg(r.error ?? 'Não foi possível salvar.');
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card"><p className="text-xs text-mist/50">Sua rota para começar</p><p className="mt-1 text-2xl font-bold text-sun">{e.schema === 2 ? e.routes.find((r) => r.route === e.startNow)?.name : '—'}</p><p className="mt-1 text-xs text-mist/50">Diagnóstico de {new Date(res.createdAt).toLocaleDateString('pt-BR')} · metodologia {res.methodologyVersion}</p></div>
        <div className="card"><p className="text-xs text-mist/50">Check-ins registrados</p><p className="mt-1 text-2xl font-bold">{data.checkins.length}</p></div>
        <div className="card"><p className="text-xs text-mist/50">Quadro ROTA (100 pontos)</p><p className="mt-1 text-2xl font-bold">{last?.s.score ?? '—'}{last?.s.band ? <span className="ml-2 text-sm font-normal text-lilac">{last.s.band}</span> : null}</p>{first && last && first !== last && <p className="mt-1 text-xs text-mist/60">Do primeiro ao último ciclo: {last.s.score! - first.s.score! >= 0 ? '+' : ''}{last.s.score! - first.s.score!} pontos</p>}</div>
      </div>

      {mission && (
        <div className="card">
          <p className="eyebrow">Missão atual</p><h2 className="mt-1 text-xl font-semibold">{mission.title}</h2>
          <p className="mt-1 text-sm text-mist/60">Concluída quando: {mission.doneWhen}</p>
          <div className="mt-4 flex gap-3">{ms !== 'concluida' ? <button className="btn-sun !py-2" onClick={async () => { await api.rotaViva!.mission(mission.id, ms === 'iniciada' ? 'concluida' : 'iniciada'); await reload(); }}>{ms === 'iniciada' ? 'Marcar como concluída' : 'Começar missão'}</button> : <span className="chip border-sun/60 text-sun">Concluída ✓</span>}</div>
        </div>
      )}

      <form onSubmit={send} className="card grid gap-4">
        <div><p className="eyebrow">Check-in semanal</p><h2 className="mt-1 text-xl font-semibold">Como foi a sua semana?</h2><p className="mt-1 text-sm text-mist/60">Leva uns 3 minutos. Não escreva telefone, e-mail ou documentos.</p></div>
        <label className="grid gap-1 text-sm"><span>1. O que você executou?</span><textarea id="ck-exec" className="field min-h-20" required minLength={2} maxLength={500} value={f.executed} onChange={(x) => setF({ ...f, executed: x.target.value })} /></label>
        <label className="grid gap-1 text-sm"><span>2. Qual foi a maior dificuldade?</span><textarea id="ck-dif" className="field min-h-16" maxLength={500} value={f.difficulty} onChange={(x) => setF({ ...f, difficulty: x.target.value })} /></label>
        <label className="grid gap-1 text-sm"><span>3. O que mudou na sua disponibilidade?</span><input id="ck-disp" className="field" maxLength={300} value={f.availabilityChange} onChange={(x) => setF({ ...f, availabilityChange: x.target.value })} /></label>
        <label className="grid gap-1 text-sm"><span>4. Que resultado você conseguiu observar?</span><textarea id="ck-obs" className="field min-h-16" maxLength={500} placeholder="Ex.: retenção do vídeo de terça subiu; 3 perguntas novas nos comentários" value={f.observed} onChange={(x) => setF({ ...f, observed: x.target.value })} /></label>
        <label className="grid gap-1 text-sm"><span>5. Qual será o próximo passo?</span><input id="ck-next" className="field" maxLength={300} value={f.nextStep} onChange={(x) => setF({ ...f, nextStep: x.target.value })} /></label>
        <fieldset className="rounded-2xl border border-line p-4">
          <legend className="px-2 text-sm font-semibold">Quadro ROTA · 100 pontos (opcional, e-book p. 10)</legend>
          <div className="grid gap-3 md:grid-cols-2">{QUADRO.map((d) => (
            <div key={d.key}><p className="text-sm font-medium">{d.label} <span className="text-xs text-mist/50">({d.weight} pts)</span></p><p className="text-xs text-mist/50">{d.hint}</p>
              <div className="mt-1 flex flex-wrap gap-1" role="radiogroup" aria-label={d.label}>{QUADRO_LEVELS.map((l) => <button type="button" key={l.pct} role="radio" aria-checked={q[d.key] === l.pct} onClick={() => setQ({ ...q, [d.key]: l.pct })} className={`rounded-full border px-2 py-1 text-[11px] ${q[d.key] === l.pct ? 'border-sun bg-sun/10' : 'border-line'}`}>{l.label}</button>)}</div>
            </div>))}</div>
          <p className="mt-3 text-xs text-mist/50">Pontuação autoral para acompanhar a própria evolução, não oficial do TikTok.</p>
        </fieldset>
        <div className="flex items-center gap-3"><button className="btn-sun">Registrar check-in</button>{msg && <span className="text-sm text-mist/70" role="status">{msg}</span>}</div>
      </form>

      <div className="card">
        <h2 className="text-lg font-semibold">Histórico e comparação entre ciclos</h2>
        {!cycles.length ? <p className="mt-2 text-sm text-mist/50">Nenhum check-in ainda.</p> : (
          <ol className="mt-4 space-y-3">{[...cycles].reverse().map((c, i) => (
            <li key={c.id} className="rounded-xl border border-line p-3 text-sm">
              <div className="flex flex-wrap justify-between gap-2"><span className="font-semibold">Ciclo {cycles.length - i} · {new Date(c.createdAt).toLocaleDateString('pt-BR')}</span><span className="chip">{c.s.score === null ? 'Quadro não avaliado' : `Quadro ${c.s.score}${c.s.band ? ` · ${c.s.band}` : ` (parcial ${c.s.assessed}/6)`}`}</span></div>
              <p className="mt-2"><span className="text-mist/50">Executou:</span> {c.executed}</p>
              {c.observed && <p><span className="text-mist/50">Observou:</span> {c.observed}</p>}
              {c.nextStep && <p><span className="text-mist/50">Próximo passo:</span> {c.nextStep}</p>}
            </li>))}</ol>
        )}
        <p className="mt-4 text-sm text-mist/60">Mudou muita coisa? <Link className="text-lilac underline" href="/diagnostico">Revise sua rota</Link> refazendo a Bússola. O diagnóstico anterior continua registrado na versão em que foi feito.</p>
      </div>
    </div>
  );
}
