'use client';
import { useState, useTransition, type ReactNode } from 'react';
import { GOALS, HEARD_FROM, INTERESTS, NEEDS_REASON, OWNERS, PARTICIPANT_STATUS, STAGES, labelOf, type Participant, type ParticipantActivity } from '@/lib/participants/types';
import { StatusChip } from './Board';

type R = { ok: true } | { ok: false; error: string };
export interface ParticipantActions {
  setStatus: (i: { id: string; status: string; reason?: string }) => Promise<R>;
  activate: (i: { id: string; plan: string; cohort?: string; startDate: string; endDate?: string }) => Promise<R>;
  patch: (i: { id: string; owner?: string | null; nextStep?: string | null; nextStepAt?: string | null }) => Promise<R>;
  note: (i: { id: string; kind: 'nota' | 'contato'; text: string }) => Promise<R>;
  remove: (id: string, confirm: string) => Promise<R>;
}

const dt = (s: string | null) => (s ? new Date(s.length === 10 ? s + 'T12:00:00' : s).toLocaleString('pt-BR', s.length === 10 ? { dateStyle: 'short' } : { dateStyle: 'short', timeStyle: 'short' }) : '—');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function Box({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}><h2 className="font-semibold">{title}</h2><div className="mt-3">{children}</div></div>;
}

export function ParticipantDetail({ p, activities, actions, diagnosis, backHref, onChanged, onRemoved }: {
  p: Participant; activities: ParticipantActivity[]; actions: ParticipantActions; diagnosis?: ReactNode; backHref: string; onChanged?: () => void; onRemoved?: () => void;
}) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<R>, okText: string, after?: () => void) => start(async () => {
    const r = await fn();
    setMsg(r.ok ? { ok: true, text: okText } : { ok: false, text: r.error });
    if (r.ok) { after?.(); onChanged?.(); }
  });

  const [status, setStatus] = useState<string>(p.status === 'cliente_ativo' ? 'pausado' : p.status); const [reason, setReason] = useState('');
  const [act, setAct] = useState({ plan: p.plan ?? '', cohort: p.cohort ?? '', startDate: p.startDate ?? today(), endDate: p.endDate ?? '' });
  const [owner, setOwner] = useState(p.owner ?? ''); const [next, setNext] = useState(p.nextStep ?? ''); const [nextAt, setNextAt] = useState(p.nextStepAt?.slice(0, 10) ?? '');
  const [note, setNote] = useState(''); const [kind, setKind] = useState<'nota' | 'contato'>('contato');
  const [confirm, setConfirm] = useState('');
  const isClient = p.status === 'cliente_ativo';

  return (
    <div className="space-y-6">
      <a href={backHref} className="text-sm text-lilac underline">← Participantes</a>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Participante{p.isDemo ? ' · exemplo da demonstração' : ''}</p>
          <h1 className="h2 mt-2">{p.name}</h1>
          <p className="mt-1 text-sm text-mist/60">Cadastro em {dt(p.createdAt)} · origem: {p.origin === 'sessao_zero' ? 'Sessão Zero (após a Bússola)' : p.origin === 'manual' ? 'manual' : 'cadastro no site'}</p>
        </div>
        <StatusChip status={p.status} />
      </div>
      {msg && <p role="status" className={`rounded-xl border px-4 py-2 text-sm ${msg.ok ? 'border-lilac/60 text-lilac' : 'border-sun/60 text-sun'}`}>{msg.text}</p>}

      <div className="grid gap-4 lg:grid-cols-3">
        <Box title="Dados do cadastro">
          <dl className="space-y-1 text-sm">
            {([['E-mail', p.email], ['WhatsApp', p.whatsapp ?? '—'], ['TikTok', p.tiktok ?? '—'], ['Momento', labelOf(STAGES, p.stage)], ['Objetivo', labelOf(GOALS, p.goal)], ['Interesse', labelOf(INTERESTS, p.interest)], ['Como conheceu', labelOf(HEARD_FROM, p.heardFrom)], ['Novidades', p.promoConsent ? 'autorizou' : 'não autorizou']] as const).map(([k, v]) => (
              <div key={k}><dt className="inline text-mist/50">{k}: </dt><dd className="inline break-words">{v}</dd></div>))}
          </dl>
          {p.message && <p className="mt-3 rounded-xl bg-night p-3 text-sm text-mist/80">“{p.message}”</p>}
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {p.whatsapp && <a className="btn-ghost !px-3 !py-1" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${p.whatsapp.replace(/\D/g, '').replace(/^(?!55)/, '55')}`}>Abrir WhatsApp</a>}
            <a className="btn-ghost !px-3 !py-1" href={`mailto:${p.email}`}>Enviar e-mail</a>
          </div>
        </Box>

        <Box title={isClient ? 'Cliente ativo' : 'Ativar como cliente'} className={isClient ? 'border-sun/50' : ''}>
          {isClient && <p className="mb-3 text-sm"><b className="text-sun">{p.plan}</b>{p.cohort ? ` · ${p.cohort}` : ''}<br /><span className="text-mist/60">Início {dt(p.startDate)}{p.endDate ? ` · término ${dt(p.endDate)}` : ''} · ativado por {p.activatedBy ?? '—'}</span></p>}
          <form className="grid gap-2 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => actions.activate({ id: p.id, ...act }), isClient ? 'Dados do cliente atualizados.' : 'Participante ativado como cliente.'); }}>
            <label className="grid gap-1"><span className="text-xs text-mist/60">Plano ou programa *</span><input className="field" placeholder="Ex.: Mentoria Rota 360°" value={act.plan} onChange={(e) => setAct({ ...act, plan: e.target.value })} maxLength={80} /></label>
            <label className="grid gap-1"><span className="text-xs text-mist/60">Turma</span><input className="field" placeholder="Ex.: Turma janeiro" value={act.cohort} onChange={(e) => setAct({ ...act, cohort: e.target.value })} maxLength={60} /></label>
            <div className="grid grid-cols-2 gap-2">
              <label className="grid min-w-0 gap-1"><span className="text-xs text-mist/60">Início *</span><input className="field min-w-0" type="date" value={act.startDate} onChange={(e) => setAct({ ...act, startDate: e.target.value })} /></label>
              <label className="grid min-w-0 gap-1"><span className="text-xs text-mist/60">Término</span><input className="field min-w-0" type="date" value={act.endDate} onChange={(e) => setAct({ ...act, endDate: e.target.value })} /></label>
            </div>
            <button className="btn-sun mt-1" disabled={pending}>{isClient ? 'Salvar dados do cliente' : 'Ativar como cliente'}</button>
            <p className="text-xs text-mist/50">Registre a ativação só depois de confirmar o acordo e o pagamento fora do sistema. Este site não processa pagamentos.</p>
          </form>
        </Box>

        <Box title="Mudar status">
          <form className="grid gap-2 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => actions.setStatus({ id: p.id, status, reason }), 'Status atualizado.', () => setReason('')); }}>
            <select className="field" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Novo status">
              {PARTICIPANT_STATUS.filter(([k]) => k !== 'cliente_ativo').map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            {NEEDS_REASON.includes(status as Participant['status']) && <input className="field" placeholder="Motivo *" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />}
            <button className="btn-ghost" disabled={pending}>Salvar status</button>
            {p.statusReason && <p className="text-xs text-mist/50">Motivo registrado: {p.statusReason}</p>}
          </form>
          <h3 className="mt-5 text-sm font-semibold">Responsável e próximo passo</h3>
          <form className="mt-2 grid gap-2 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => actions.patch({ id: p.id, owner: owner || null, nextStep: next || null, nextStepAt: nextAt || null }), 'Próximo passo salvo.'); }}>
            <select className="field" value={owner} onChange={(e) => setOwner(e.target.value)} aria-label="Responsável"><option value="">Sem responsável</option>{OWNERS.map((o) => <option key={o}>{o}</option>)}</select>
            <input className="field" placeholder="Ex.: Ligar para apresentar a mentoria" value={next} onChange={(e) => setNext(e.target.value)} maxLength={200} />
            <input className="field" type="date" value={nextAt} onChange={(e) => setNextAt(e.target.value)} aria-label="Data do próximo passo" />
            <button className="btn-ghost" disabled={pending}>Salvar</button>
          </form>
        </Box>
      </div>

      {diagnosis}

      <div className="grid gap-4 lg:grid-cols-3">
        <Box title="Histórico" className="lg:col-span-2">
          <form className="flex flex-wrap gap-2 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => actions.note({ id: p.id, kind, text: note }), 'Registro adicionado.', () => setNote('')); }}>
            <select className="field !w-auto" value={kind} onChange={(e) => setKind(e.target.value as 'nota' | 'contato')} aria-label="Tipo"><option value="contato">Contato</option><option value="nota">Nota</option></select>
            <input className="field flex-1" placeholder="O que foi conversado ou combinado" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
            <button className="btn-sun" disabled={pending || note.trim().length < 2}>Registrar</button>
          </form>
          <ol className="mt-4 space-y-2 text-sm">{activities.map((a) => (
            <li key={a.id} className="rounded-xl border border-line p-3"><span className="chip mr-2 text-[10px]">{a.kind}</span>{a.text}<span className="block text-xs text-mist/40">{a.actor} · {dt(a.createdAt)}</span></li>))}
            {!activities.length && <li className="text-mist/50">Sem registros ainda.</li>}
          </ol>
        </Box>
        <Box title="Excluir dados">
          <p className="text-sm text-mist/60">Use quando a pessoa pedir a exclusão (LGPD). Apaga o cadastro e o histórico. Não dá para desfazer.</p>
          <form className="mt-3 grid gap-2 text-sm" onSubmit={(e) => { e.preventDefault(); run(() => actions.remove(p.id, confirm), 'Participante excluído.', onRemoved ?? (() => location.assign(backHref))); }}>
            <input className="field" placeholder="Digite EXCLUIR" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-label="Confirmação" />
            <button className="btn-ghost !border-sun/60 !text-sun" disabled={pending || confirm !== 'EXCLUIR'}>Excluir definitivamente</button>
          </form>
        </Box>
      </div>
    </div>
  );
}
