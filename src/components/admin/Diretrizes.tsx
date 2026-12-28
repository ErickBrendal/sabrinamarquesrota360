'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { patchRadar, runRadarNow } from '@/lib/actions/admin';

const RT = ['LIVE', 'CONTENT', 'GROWTH', 'SHOP', 'IA', 'BUSINESS'] as const;

export function CheckNow() {
  const [msg, setMsg] = useState(''); const [pending, start] = useTransition(); const router = useRouter();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button className="btn-sun !py-2" disabled={pending} onClick={() => start(async () => { setMsg('Lendo as páginas oficiais… leva cerca de 1 minuto.'); const r = await runRadarNow(); setMsg(r.ok && r.data ? (r.data.changed ? `${r.data.changed} mudança(s) encontrada(s)!` : `Nenhuma mudança nas ${r.data.checked} páginas.`) + (r.data.errors ? ` ${r.data.errors} não abriram.` : '') : 'Não foi possível verificar agora.'); router.refresh(); })}>
        {pending ? 'Verificando…' : 'Verificar agora'}
      </button>
      {msg && <span role="status" className="text-sm text-mist/70">{msg}</span>}
    </div>
  );
}

export function GuidelineEditor({ id, summary, routes, effectiveAt }: { id: number; summary: string | null; routes: string[]; effectiveAt: string | null }) {
  const [sum, setSum] = useState(summary ?? ''); const [rs, setRs] = useState<string[]>(routes); const [eff, setEff] = useState(effectiveAt ?? '');
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null); const [pending, start] = useTransition(); const router = useRouter();
  const save = (workflow?: string, ok = 'Salvo.') => start(async () => {
    const r = await patchRadar(id, { ...(workflow ? { workflow } : {}), summary: sum.trim() || undefined, routesImpacted: rs, effectiveAt: eff || null });
    setMsg(r.ok ? { ok: true, t: ok } : { ok: false, t: r.error }); if (r.ok) router.refresh();
  });
  const isDraft = /^\[Rascunho da IA/.test(sum);
  return (
    <div className="mt-4 grid gap-3">
      <label className="grid gap-1"><span className="text-xs text-mist/55">Resumo para os alunos (aparece no site quando publicado)</span>
        <textarea className="field min-h-28 !text-sm" maxLength={1200} value={sum} onChange={(e) => setSum(e.target.value)} placeholder="Explique em linguagem simples o que mudou, quem é afetado e o que fazer." /></label>
      {isDraft && <p className="text-xs text-sun">Este texto foi escrito pela IA. Confira com a página oficial, ajuste e apague a marcação “[Rascunho da IA — revisar]” para poder publicar.</p>}
      <div className="flex flex-wrap items-center gap-2"><span className="text-xs text-mist/55">Rotas afetadas:</span>
        {RT.map((r) => <button type="button" key={r} aria-pressed={rs.includes(r)} onClick={() => setRs((x) => (x.includes(r) ? x.filter((y) => y !== r) : [...x, r]))} className={`rounded-full border px-2.5 py-1 text-xs ${rs.includes(r) ? 'border-sun bg-sun/15 text-sun' : 'border-line text-mist/70'}`}>{r}</button>)}
      </div>
      <label className="flex flex-wrap items-center gap-2 text-xs text-mist/55">Vale a partir de (opcional) <input type="date" className="field !w-auto !py-1.5 !text-sm" value={eff} onChange={(e) => setEff(e.target.value)} /></label>
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-sun !py-2" disabled={pending || !sum.trim() || isDraft} onClick={() => save('publicado', 'Publicado na Central de Diretrizes do site.')}>Publicar no site</button>
        <button className="btn-ghost !py-2" disabled={pending} onClick={() => save('em_analise', 'Rascunho salvo.')}>Salvar rascunho</button>
        <button className="text-sm text-mist/60 underline" disabled={pending} onClick={() => { if (confirm('Marcar como sem relevância? Ela sai da fila e não vai para o site.')) save('descartado', 'Descartada.'); }}>Não é relevante</button>
        {msg && <span role="status" className={`text-sm ${msg.ok ? 'text-lilac' : 'text-sun'}`}>{msg.t}</span>}
      </div>
    </div>
  );
}

export function Unpublish({ id }: { id: number }) {
  const [pending, start] = useTransition(); const router = useRouter();
  return <button className="text-xs text-mist/50 underline" disabled={pending} onClick={() => { if (confirm('Tirar esta atualização do site?')) start(async () => { await patchRadar(id, { workflow: 'revisado', publishedAt: null }); router.refresh(); }); }}>tirar do site</button>;
}
