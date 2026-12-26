'use client';
import { useState, useTransition } from 'react';
import type { LeadRow } from '@/lib/data/types';
import { PIPELINE } from '@/lib/data/types';
import { addActivity, patchLead, patchRadar, restoreKbVersion, publishMethodology, reviewRadarEvent, runRadarNow, saveMethodologyDraft, saveOffers, updateLeadStatus, upsertKbItem } from '@/lib/actions/admin';
import { Button } from '@/components/ui/primitives';

export function LeadStatus({ lead }: { lead: LeadRow }) {
  const [s, setS] = useState(lead.status);
  return (
    <select className="rounded-lg border border-line bg-night px-2 py-1 text-xs" value={s} aria-label="Status da oportunidade"
      onChange={async (e) => { const v = e.target.value as LeadRow['status']; setS(v); await updateLeadStatus(lead.id, v); }}>
      {['novo', 'contatado', 'em_conversa', 'fechado', 'descartado'].map((x) => <option key={x} value={x}>{x.replace('_', ' ')}</option>)}
    </select>
  );
}

export function RadarRun() {
  const [st, setSt] = useState(''); const [pending, start] = useTransition();
  return (
    <Button variant="ghost" disabled={pending} onClick={() => start(async () => { setSt('Verificando fontes…'); const r = await runRadarNow(); setSt(r.ok && r.data ? `Verificadas ${r.data.checked}; alteradas ${r.data.changed}; erros ${r.data.errors}` : 'Falhou'); })}>
      Verificar fontes agora {st && <span className="text-xs text-mist/60">· {st}</span>}
    </Button>
  );
}

export function RadarReview({ id }: { id: number }) {
  const [note, setNote] = useState(''); const [done, setDone] = useState(false);
  if (done) return <span className="text-xs text-lilac">registrado</span>;
  return (
    <div className="flex flex-wrap gap-2">
      <input className="rounded-lg border border-line bg-night px-2 py-1 text-xs" placeholder="O que mudou / ação na base" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Nota de revisão" />
      <button className="text-xs text-sun underline" onClick={async () => { await reviewRadarEvent(id, 'revisado', note); setDone(true); }}>revisado</button>
      <button className="text-xs text-mist/60 underline" onClick={async () => { await reviewRadarEvent(id, 'ignorado', note); setDone(true); }}>ignorar</button>
    </div>
  );
}

const ACTIONS = { kb: upsertKbItem, methodology: saveMethodologyDraft, offers: saveOffers } as const;

export function JsonEditor({ action, initial, label }: { action: keyof typeof ACTIONS; initial: string; label: string }) {
  const [txt, setTxt] = useState(initial); const [out, setOut] = useState(''); const [pending, start] = useTransition();
  return (
    <div>
      <textarea className="field min-h-64 font-mono text-xs" value={txt} onChange={(e) => setTxt(e.target.value)} aria-label={label} />
      <Button className="mt-3" disabled={pending} onClick={() => start(async () => {
        let v: unknown; try { v = JSON.parse(txt); } catch { setOut('JSON inválido'); return; }
        setOut(JSON.stringify(await ACTIONS[action](v), null, 2));
      })}>{label}</Button>
      {out && <pre className="mt-3 max-h-64 overflow-auto rounded-xl bg-night p-3 text-xs text-mist/70">{out}</pre>}
    </div>
  );
}

export function PublishVersion({ version }: { version: string }) {
  const [ask, setAsk] = useState(false); const [st, setSt] = useState('');
  if (!ask) return <button className="text-xs text-sun underline" onClick={() => setAsk(true)}>publicar</button>;
  return <span className="flex gap-2 text-xs"><button className="text-sun underline" onClick={async () => { const r = await publishMethodology(version); setSt(r.ok ? 'publicada' : r.error); }}>confirmar publicação de {version}</button><button className="underline" onClick={() => setAsk(false)}>cancelar</button>{st}</span>;
}

// ---------- ROTA CRM ----------

const LOST = [['sem_interesse', 'Sem interesse'], ['preco', 'Preço'], ['momento', 'Não é o momento'], ['sem_resposta', 'Sem resposta'], ['nao_e_perfil', 'Não é o perfil'], ['outro', 'Outro']] as const;

export function StageSelect({ id, status }: { id: string; status: string }) {
  const [s, setS] = useState(status); const [lost, setLost] = useState(''); const [err, setErr] = useState('');
  async function save(v: string, reason?: string) {
    setErr('');
    const r = await patchLead(id, { status: v, lostReason: reason || undefined });
    if (r.ok) setS(v); else setErr(r.error);
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <select className="rounded-lg border border-line bg-night px-2 py-1 text-xs" value={s} aria-label="Etapa do pipeline" onChange={(e) => { const v = e.target.value; if (v === 'nao_convertido') { setS(v); return; } void save(v); }}>
        {PIPELINE.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
      {s === 'nao_convertido' && (
        <select className="rounded-lg border border-sun/60 bg-night px-2 py-1 text-xs" value={lost} aria-label="Motivo de perda" onChange={(e) => { setLost(e.target.value); if (e.target.value) void save('nao_convertido', e.target.value); }}>
          <option value="">Motivo…</option>{LOST.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      )}
      {err && <span className="text-xs text-sun">{err}</span>}
    </span>
  );
}

export function NextStepForm({ id, nextStep, nextStepAt, staffId }: { id: string; nextStep: string | null; nextStepAt: string | null; staffId: string }) {
  const [t, setT] = useState(nextStep ?? ''); const [d, setD] = useState(nextStepAt ? nextStepAt.slice(0, 16) : ''); const [msg, setMsg] = useState('');
  return (
    <form className="grid gap-2" onSubmit={async (e) => { e.preventDefault(); const r = await patchLead(id, { nextStep: t || null, nextStepAt: d ? new Date(d).toISOString() : null, owner: /^[0-9a-f-]{36}$/.test(staffId) ? staffId : undefined }); setMsg(r.ok ? 'Salvo' : r.error); }}>
      <input id="ns-texto" className="field" placeholder="Próximo passo (ex.: ligar para agendar a Sessão Zero)" value={t} onChange={(e) => setT(e.target.value)} />
      <input id="ns-data" className="field" type="datetime-local" value={d} onChange={(e) => setD(e.target.value)} aria-label="Data do próximo passo" />
      <Button>Salvar e assumir</Button>{msg && <span className="text-xs text-mist/60">{msg}</span>}
    </form>
  );
}

export function ActivityForm({ leadId }: { leadId: string }) {
  const [kind, setKind] = useState<'nota' | 'contato' | 'tarefa'>('contato'); const [text, setText] = useState(''); const [due, setDue] = useState(''); const [msg, setMsg] = useState('');
  return (
    <form className="grid gap-2" onSubmit={async (e) => { e.preventDefault(); const r = await addActivity(leadId, { kind, text, dueAt: due ? new Date(due).toISOString() : '' }); setMsg(r.ok ? 'Registrado' : r.error); if (r.ok) { setText(''); setDue(''); } }}>
      <div className="flex gap-2" role="radiogroup" aria-label="Tipo">{(['contato', 'nota', 'tarefa'] as const).map((k) => <button type="button" key={k} role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={`rounded-full border px-3 py-1 text-xs ${kind === k ? 'border-sun bg-sun/10' : 'border-line'}`}>{k}</button>)}</div>
      <textarea id="act-texto" className="field min-h-20" required minLength={2} maxLength={1000} placeholder="O que aconteceu ou o que fazer" value={text} onChange={(e) => setText(e.target.value)} />
      {kind === 'tarefa' && <input id="act-data" className="field" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Prazo" />}
      <Button>Registrar</Button>{msg && <span className="text-xs text-mist/60">{msg}</span>}
    </form>
  );
}

// ---------- Radar 360° editorial ----------
const WF = [['identificado', 'Identificado'], ['em_analise', 'Em análise'], ['revisado', 'Revisado'], ['aprovado', 'Aprovado'], ['publicado', 'Publicado na base'], ['aplicado', 'Aplicado à metodologia'], ['descartado', 'Descartado']] as const;
const RT = ['LIVE', 'CONTENT', 'GROWTH', 'SHOP', 'IA', 'BUSINESS'] as const;
export function RadarEditor({ id, workflow, summary, routes }: { id: number; workflow: string; summary: string | null; routes: string[] }) {
  const [wf, setWf] = useState(workflow); const [sum, setSum] = useState(summary ?? ''); const [rs, setRs] = useState<string[]>(routes); const [msg, setMsg] = useState('');
  return (
    <div className="mt-3 grid gap-2 rounded-xl border border-line p-3">
      <textarea id={`rad-sum-${id}`} className="field min-h-16 text-sm" placeholder="Resumo da alteração (obrigatório para aprovar)" value={sum} onChange={(e) => setSum(e.target.value)} />
      <div className="flex flex-wrap gap-1" aria-label="Rotas impactadas">{RT.map((r) => <button type="button" key={r} aria-pressed={rs.includes(r)} onClick={() => setRs((x) => x.includes(r) ? x.filter((y) => y !== r) : [...x, r])} className={`rounded-full border px-2 py-0.5 text-[11px] ${rs.includes(r) ? 'border-sun bg-sun/10' : 'border-line'}`}>{r}</button>)}</div>
      <div className="flex flex-wrap items-center gap-2">
        <select className="rounded-lg border border-line bg-night px-2 py-1 text-xs" value={wf} onChange={(e) => setWf(e.target.value)} aria-label="Etapa editorial">{WF.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <Button onClick={async () => { const r = await patchRadar(id, { workflow: wf, summary: sum || undefined, routesImpacted: rs }); setMsg(r.ok ? 'Salvo' : r.error); }}>Salvar</Button>
        {msg && <span className="text-xs text-mist/60">{msg}</span>}
      </div>
    </div>
  );
}

export function KbRestore({ id, versao }: { id: string; versao: number }) {
  const [ask, setAsk] = useState(false); const [msg, setMsg] = useState('');
  if (!ask) return <button className="text-xs text-lilac underline" onClick={() => setAsk(true)}>restaurar v{versao}</button>;
  return <span className="text-xs"><button className="text-sun underline" onClick={async () => { const r = await restoreKbVersion(id, versao); setMsg(r.ok ? 'restaurada (nova versão criada)' : r.error); }}>confirmar restauração</button> {msg}</span>;
}
