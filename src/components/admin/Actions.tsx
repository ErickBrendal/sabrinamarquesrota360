'use client';
import { useState, useTransition } from 'react';
import type { LeadRow } from '@/lib/data/types';
import { publishMethodology, reviewRadarEvent, runRadarNow, saveMethodologyDraft, saveOffers, updateLeadStatus, upsertKbItem } from '@/lib/actions/admin';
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
