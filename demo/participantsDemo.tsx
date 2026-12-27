import { useState } from 'react';
import { ActivateSchema, CadastroSchema, PatchSchema, StatusSchema, filterParticipants, summarize, PARTICIPANT_STATUS, type Participant, type ParticipantActivity } from '@/lib/participants/types';
import { ParticipantsBoard } from '@/components/participants/Board';
import { ParticipantDetail, type ParticipantActions } from '@/components/participants/Detail';
import type { CadastroSubmit } from '@/components/participants/CadastroForm';

// Demonstração da área restrita: dados só neste navegador. Participantes de exemplo são fictícios e marcados como "exemplo".
const KEY = 'rota360-demo-participants-v1';
type Store = { list: Participant[]; acts: ParticipantActivity[]; seq: number };
const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * 864e5).toISOString();
const ex = (id: string, name: string, o: Partial<Participant>): Participant => ({
  id, name, email: `${id}@exemplo.invalid`, whatsapp: null, tiktok: null, stage: 'ja_posto', goal: 'lives', interest: 'mentoria', heardFrom: 'live', message: null,
  origin: 'cadastro', sessionId: null, shareDiagnosis: false, promoConsent: false, consentVersion: 'cadastro-2026-12', status: 'interessado', owner: null,
  nextStep: null, nextStepAt: null, plan: null, cohort: null, startDate: null, endDate: null, activatedAt: null, activatedBy: null, statusReason: null,
  createdAt: iso(3), updatedAt: iso(3), isDemo: true, ...o,
});
const seed = (): Store => ({
  seq: 0, acts: [],
  list: [
    ex('exemplo-a', 'Participante A (exemplo)', { tiktok: '@exemplo_a', createdAt: iso(1) }),
    ex('exemplo-b', 'Participante B (exemplo)', { status: 'em_contato', owner: 'Sabrina', nextStep: 'Mandar o áudio de apresentação', nextStepAt: iso(-1).slice(0, 10), goal: 'vender' }),
    ex('exemplo-c', 'Participante C (exemplo)', { status: 'aguardando_ativacao', owner: 'Erick', goal: 'ia' }),
    ex('exemplo-d', 'Participante D (exemplo)', { status: 'cliente_ativo', owner: 'Sabrina', plan: 'Mentoria Rota 360°', cohort: 'Turma exemplo', startDate: iso(20).slice(0, 10), activatedBy: 'Sabrina', activatedAt: iso(20), createdAt: iso(30) }),
  ],
});
let mem: Store | null = null;
const load = (): Store => { if (mem) return mem; try { const s = localStorage.getItem(KEY); mem = s ? JSON.parse(s) : seed(); } catch { mem = seed(); } return mem!; };
const save = (s: Store) => { mem = { ...s }; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem armazenamento */ } };
const now = () => new Date().toISOString();
const log = (s: Store, a: Omit<ParticipantActivity, 'id' | 'createdAt'>) => { s.seq += 1; s.acts.push({ ...a, id: s.seq, createdAt: now() }); };
const err = (e: { issues: { message: string }[] }) => ({ ok: false as const, error: e.issues[0]?.message ?? 'dados inválidos' });

export const demoCadastro: CadastroSubmit = async (body) => {
  const p = CadastroSchema.safeParse(body); if (!p.success) return err(p.error);
  const s = load(); const d = p.data;
  const old = s.list.find((x) => x.email === d.email);
  if (old) { Object.assign(old, { name: d.name, whatsapp: d.whatsapp || old.whatsapp, tiktok: d.tiktok || old.tiktok, stage: d.stage, goal: d.goal, interest: d.interest, updatedAt: now() }); log(s, { participantId: old.id, kind: 'cadastro', text: 'Cadastro atualizado (cadastro)', actor: 'participante' }); }
  else { const id = `demo-${Date.now()}`; s.list.unshift({ ...ex(id, d.name, {}), email: d.email, whatsapp: d.whatsapp || null, tiktok: d.tiktok ? d.tiktok.replace(/^@?/, '@') : null, stage: d.stage, goal: d.goal, interest: d.interest, heardFrom: d.heardFrom ?? null, message: d.message || null, promoConsent: d.promoConsent, createdAt: now(), updatedAt: now(), isDemo: false }); log(s, { participantId: id, kind: 'cadastro', text: 'Cadastro recebido (cadastro)', actor: 'participante' }); }
  save(s); return { ok: true, linkedDiagnosis: false };
};

const ACTOR = 'Administrador (demo)';
const actions: ParticipantActions = {
  async setStatus(i) { const p = StatusSchema.safeParse(i); if (!p.success) return err(p.error); const s = load(); const x = s.list.find((y) => y.id === p.data.id)!; x.status = p.data.status; x.statusReason = p.data.reason || null; x.updatedAt = now(); log(s, { participantId: x.id, kind: 'status', text: p.data.reason ? `${p.data.status}: ${p.data.reason}` : p.data.status, actor: ACTOR }); save(s); return { ok: true }; },
  async activate(i) { const p = ActivateSchema.safeParse(i); if (!p.success) return err(p.error); const s = load(); const x = s.list.find((y) => y.id === p.data.id)!; Object.assign(x, { status: 'cliente_ativo', plan: p.data.plan, cohort: p.data.cohort || null, startDate: p.data.startDate, endDate: p.data.endDate || null, activatedAt: now(), activatedBy: ACTOR, statusReason: null, updatedAt: now() }); log(s, { participantId: x.id, kind: 'ativacao', text: `Ativado como cliente · ${p.data.plan} · início ${p.data.startDate}`, actor: ACTOR }); save(s); return { ok: true }; },
  async patch(i) { const p = PatchSchema.safeParse(i); if (!p.success) return err(p.error); const s = load(); const x = s.list.find((y) => y.id === p.data.id)!; Object.assign(x, { owner: p.data.owner ?? null, nextStep: p.data.nextStep ?? null, nextStepAt: p.data.nextStepAt || null, updatedAt: now() }); save(s); return { ok: true }; },
  async note(i) { if (!i.text || i.text.trim().length < 2) return { ok: false, error: 'escreva a nota' }; const s = load(); log(s, { participantId: i.id, kind: i.kind, text: i.text.trim().slice(0, 1000), actor: ACTOR }); save(s); return { ok: true }; },
  async remove(id, confirm) { if (confirm !== 'EXCLUIR') return { ok: false, error: 'digite EXCLUIR para confirmar' }; const s = load(); s.list = s.list.filter((x) => x.id !== id); s.acts = s.acts.filter((a) => a.participantId !== id); save(s); return { ok: true }; },
};

function Banner() {
  return <div className="mb-6 rounded-2xl border border-sun/60 bg-sun/10 p-4 text-sm text-sun">Prévia da área restrita. No site publicado, só Erick e Sabrina entram, com login. Aqui os dados ficam apenas neste navegador; os cartões marcados como “exemplo” são fictícios. <button className="ml-2 underline" onClick={() => { localStorage.removeItem(KEY); mem = null; location.reload(); }}>Restaurar exemplos</button></div>;
}

export function DemoAdmin({ id }: { id?: string }) {
  const [, setTick] = useState(0); const refresh = () => setTick((x) => x + 1);
  const [q, setQ] = useState(''); const [status, setStatus] = useState(''); const [view, setView] = useState<'quadro' | 'lista'>('quadro');
  const s = load();
  if (id) {
    const p = s.list.find((x) => x.id === id);
    if (!p) return <><Banner /><p className="text-mist/70">Participante não encontrado. <a className="underline" href="#admin">Voltar</a></p></>;
    return <><Banner /><ParticipantDetail key={p.updatedAt} p={{ ...p }} activities={s.acts.filter((a) => a.participantId === id).sort((a, b) => b.id - a.id)} actions={actions} backHref="#admin" onChanged={refresh} onRemoved={() => { location.hash = 'admin'; }} /></>;
  }
  const pill = (on: boolean) => `rounded-full border px-3 py-1 text-sm ${on ? 'border-sun bg-sun/10 text-sun' : 'border-line text-mist/80'}`;
  return (
    <>
      <Banner />
      <p className="eyebrow">Área restrita · Rota do Criador 360°</p><h1 className="h2 mt-2 mb-6">Participantes</h1>
      <ParticipantsBoard list={filterParticipants(s.list, { q, status })} summary={summarize(s.list)} linkFor={(x) => `#admin/${x}`} view={view}
        toolbar={<>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nome, e-mail, @ ou turma" className="field !w-64 !py-2" aria-label="Buscar" />
          <button className={pill(!status)} onClick={() => setStatus('')}>Todos</button>
          {PARTICIPANT_STATUS.map(([k, l]) => <button key={k} className={pill(status === k)} onClick={() => setStatus(k)}>{l}</button>)}
          <button className={pill(false)} onClick={() => setView(view === 'quadro' ? 'lista' : 'quadro')}>{view === 'quadro' ? 'Ver lista' : 'Ver quadro'}</button>
        </>} />
    </>
  );
}
