'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { deleteAnalysis, generateAnalysisDraft, patchAnalysis, saveEbookPrice, savePixConfig, saveTier, setOrderStatus } from '@/lib/actions/consultoria';
import { ANALISE_STATUS, HOURLY_REFS, ORDER_STATUS, refPrice, type AiDraft, type MentorshipTier, type PixConfig } from '@/lib/consultoria/types';
import { OWNERS } from '@/lib/participants/types';

type R = { ok: true } | { ok: false; error: string };
const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
function useRun() {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null); const [pending, start] = useTransition(); const router = useRouter();
  const run = (fn: () => Promise<R>, ok: string, after?: () => void) => start(async () => { const r = await fn(); setMsg(r.ok ? { ok: true, t: ok } : { ok: false, t: r.error }); if (r.ok) { after?.(); router.refresh(); } });
  const Msg = () => (msg ? <p role="status" className={`text-xs ${msg.ok ? 'text-lilac' : 'text-sun'}`}>{msg.t}</p> : null);
  return { run, pending, Msg };
}

export function AnalysisControls({ id, status, owner, notes, hasDraft }: { id: string; status: string; owner: string | null; notes: string | null; hasDraft: boolean }) {
  const { run, pending, Msg } = useRun();
  const [s, setS] = useState(status); const [o, setO] = useState(owner ?? ''); const [n, setN] = useState(notes ?? ''); const [confirm, setConfirm] = useState('');
  return (
    <div className="grid gap-4">
      <div className="card grid gap-3">
        <h2 className="font-semibold">ROTA IA · rascunho para os mentores</h2>
        <p className="text-sm text-mist/60">A IA lê só as respostas (sem nome, e-mail, WhatsApp ou @) e sugere uma análise. Vocês revisam e decidem o que enviar.</p>
        <button className="btn-sun justify-self-start" disabled={pending} onClick={() => run(() => generateAnalysisDraft(id), 'Rascunho gerado.')}>{pending ? 'Gerando… (até 30 s)' : hasDraft ? 'Gerar novo rascunho' : 'Gerar rascunho com IA'}</button>
      </div>
      <form className="card grid gap-3 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => patchAnalysis({ id, status: s, owner: o || null, notes: n || null }), 'Salvo.'); }}>
        <h2 className="font-semibold">Acompanhamento</h2>
        <select className="field" value={s} onChange={(e) => setS(e.target.value)} aria-label="Status">{ANALISE_STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <select className="field" value={o} onChange={(e) => setO(e.target.value)} aria-label="Responsável"><option value="">Sem responsável</option>{OWNERS.map((x) => <option key={x}>{x}</option>)}</select>
        <textarea className="field min-h-28" maxLength={4000} placeholder="Notas internas, o que foi enviado, próximos passos" value={n} onChange={(e) => setN(e.target.value)} />
        <button className="btn-ghost justify-self-start" disabled={pending}>Salvar</button><Msg />
      </form>
      <form className="card grid gap-2 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => deleteAnalysis(id, confirm), 'Excluída.', () => location.assign('/admin?tab=analises')); }}>
        <h2 className="font-semibold">Excluir (pedido da pessoa / LGPD)</h2>
        <input className="field" placeholder="Digite EXCLUIR" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-label="Confirmação" />
        <button className="btn-ghost justify-self-start !border-sun/60 !text-sun" disabled={pending || confirm !== 'EXCLUIR'}>Excluir definitivamente</button>
      </form>
    </div>
  );
}

export function DraftView({ d, model }: { d: AiDraft; model: string | null }) {
  const [copied, setCopied] = useState(false);
  const L = ({ t, items }: { t: string; items: string[] }) => <div><p className="text-xs uppercase tracking-wider text-mist/50">{t}</p><ul className="mt-1 space-y-1 text-sm">{items.map((x) => <li key={x}>• {x}</li>)}</ul></div>;
  return (
    <div className="card grid gap-4 border-lilac/40">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Rascunho da ROTA IA</h2><span className="chip text-[10px]">{model ?? 'IA'} · revisar antes de enviar</span></div>
      <p className="text-sm">{d.resumo}</p>
      <div className="grid gap-3 sm:grid-cols-3 text-sm">
        <div><p className="text-xs uppercase tracking-wider text-mist/50">Nicho sugerido</p><p className="font-semibold">{d.nicho_sugerido}</p></div>
        <div><p className="text-xs uppercase tracking-wider text-mist/50">Formato de LIVE</p><p className="font-semibold">{d.formato_live}</p></div>
        <div><p className="text-xs uppercase tracking-wider text-mist/50">Rota principal</p><p className="font-semibold text-sun">Rota {d.rota_principal}</p></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3"><L t="Pontos fortes" items={d.pontos_fortes} /><L t="Pontos de atenção" items={d.pontos_de_atencao} /><L t="Próximos passos" items={d.proximos_passos} /></div>
      <div className="rounded-xl border border-line bg-night/60 p-3 text-sm"><p className="text-xs uppercase tracking-wider text-mist/50">Mentoria indicada</p><p className="mt-1"><b>{d.mentoria_indicada}</b> — {d.justificativa_mentoria}</p></div>
      <div className="rounded-xl border border-sun/40 bg-sun/5 p-3 text-sm"><p className="text-xs uppercase tracking-wider text-mist/50">Mensagem sugerida para a pessoa</p><p className="mt-1 whitespace-pre-line">{d.mensagem_sugerida}</p>
        <button className="mt-2 text-xs text-lilac underline" onClick={async () => { await navigator.clipboard.writeText(d.mensagem_sugerida); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>{copied ? 'Copiada ✓' : 'Copiar mensagem'}</button></div>
    </div>
  );
}

export function OrderStatusSelect({ id, status }: { id: string; status: string }) {
  const { run, pending, Msg } = useRun();
  return (
    <div className="flex items-center gap-2">
      <select className="field !w-auto !py-1 text-xs" defaultValue={status} disabled={pending} aria-label="Status do pedido"
        onChange={(e) => run(() => setOrderStatus({ id, status: e.target.value }), 'Atualizado.')}>{ORDER_STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      <Msg />
    </div>
  );
}

export function PixForm({ pix, price }: { pix: PixConfig | null; price: number }) {
  const { run, pending, Msg } = useRun();
  const [f, setF] = useState<PixConfig>(pix ?? { chave: '', nome: '', cidade: '', whatsapp: '' }); const [p, setP] = useState(String(price).replace('.', ','));
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <form className="card grid gap-3 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => savePixConfig(f), 'Pix salvo. Novos pedidos já usam esta chave.'); }}>
        <h2 className="font-semibold">Recebimento Pix</h2>
        <p className="text-xs text-mist/60">Usado para gerar o QR Code e o Pix copia-e-cola com o valor e o código de cada pedido. Atenção: a chave aparece para o comprador dentro do Pix copia-e-cola e do QR Code. Use uma <b>chave aleatória</b> (crie no app do banco) — não use CPF nem telefone pessoal. A confirmação do pagamento é manual, aqui no painel.</p>
        <label className="grid gap-1"><span className="text-xs text-mist/60">Chave Pix</span><input className="field" value={f.chave} onChange={(e) => setF({ ...f, chave: e.target.value })} maxLength={77} /></label>
        <label className="grid gap-1"><span className="text-xs text-mist/60">Nome do recebedor (até 25)</span><input className="field" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} maxLength={25} /></label>
        <label className="grid gap-1"><span className="text-xs text-mist/60">Cidade (até 15)</span><input className="field" value={f.cidade} onChange={(e) => setF({ ...f, cidade: e.target.value })} maxLength={15} /></label>
        <label className="grid gap-1"><span className="text-xs text-mist/60">WhatsApp para comprovantes (opcional)</span><input className="field" inputMode="tel" placeholder="55 11 99999-9999" value={f.whatsapp ?? ''} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} /></label>
        <button className="btn-sun justify-self-start" disabled={pending}>Salvar Pix</button><Msg />
      </form>
      <form className="card grid content-start gap-3 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => saveEbookPrice(Number(p.replace(',', '.'))), 'Preço salvo.'); }}>
        <h2 className="font-semibold">Preço do e-book</h2>
        <p className="text-xs text-mist/60">Valor mostrado na página /ebook e usado nos novos pedidos.</p>
        <label className="grid gap-1"><span className="text-xs text-mist/60">Valor (R$)</span><input className="field" inputMode="decimal" value={p} onChange={(e) => setP(e.target.value)} /></label>
        <button className="btn-ghost justify-self-start" disabled={pending}>Salvar preço</button>
      </form>
    </div>
  );
}

export function TierEditor({ t }: { t: MentorshipTier }) {
  const { run, pending, Msg } = useRun();
  const [hours, setHours] = useState(String(t.hours)); const [ref, setRef] = useState(t.hourlyRef);
  const [fp, setFp] = useState(t.finalPrice === null ? '' : String(t.finalPrice).replace('.', ',')); const [active, setActive] = useState(t.active);
  const h = Number(hours.replace(',', '.')) || 0; const sug = refPrice({ hours: h, hourlyRef: ref });
  return (
    <form className="card grid gap-3 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => saveTier({ id: t.id, name: t.name, hours: h, hourlyRef: ref, finalPrice: fp.trim() ? Number(fp.replace(',', '.')) : null, active }), 'Salvo.'); }}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><p className="text-xs uppercase tracking-wider text-lilac">Nível {t.level} · {t.difficulty}</p><h3 className="text-lg font-semibold">{t.name}</h3><p className="text-xs text-mist/60">{t.magnitude}</p></div>
        <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 accent-[#FFD60A]" /> Ativa</label>
      </div>
      <p className="text-mist/70">{t.description}</p>
      <ul className="text-xs text-mist/60">{t.deliverables.map((d) => <li key={d}>• {d}</li>)}</ul>
      <div className="grid gap-2 sm:grid-cols-3">
        <label className="grid gap-1"><span className="text-xs text-mist/60">Horas de trabalho</span><input className="field" inputMode="decimal" value={hours} onChange={(e) => setHours(e.target.value)} /></label>
        <label className="grid gap-1 sm:col-span-2"><span className="text-xs text-mist/60">Valor-hora de referência</span><select className="field" value={ref} onChange={(e) => setRef(e.target.value as MentorshipTier['hourlyRef'])}>{Object.entries(HOURLY_REFS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-line bg-night/60 p-3">
        <div><p className="text-xs text-mist/50">Preço médio de referência</p><p className="text-2xl font-bold text-sun">{brl(sug)}</p><p className="text-[11px] text-mist/50">{h} h × {brl(HOURLY_REFS[ref].value)}</p></div>
        <label className="grid gap-1"><span className="text-xs text-mist/60">Preço final (definido por vocês)</span><input className="field !w-40" inputMode="decimal" placeholder="sob consulta" value={fp} onChange={(e) => setFp(e.target.value)} /></label>
      </div>
      <div className="flex items-center gap-3"><button className="btn-ghost" disabled={pending}>Salvar</button><Msg /></div>
    </form>
  );
}
