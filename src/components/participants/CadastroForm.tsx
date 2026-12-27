'use client';
import { useState } from 'react';
import { CONSENT_CADASTRO_VERSION, GOALS, HEARD_FROM, INTERESTS, STAGES, CadastroSchema } from '@/lib/participants/types';

export type CadastroSubmit = (body: unknown) => Promise<{ ok: boolean; error?: string; linkedDiagnosis?: boolean }>;
const postCadastro: CadastroSubmit = async (body) => {
  const r = await fetch('/api/cadastro', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  return r.ok ? { ok: true, linkedDiagnosis: j.linkedDiagnosis } : { ok: false, error: j.error ?? 'Não foi possível enviar agora.' };
};

function Choice({ name, options, value, onChange, cols = 2 }: { name: string; options: readonly (readonly [string, string])[]; value: string; onChange: (v: string) => void; cols?: number }) {
  return (
    <div role="radiogroup" aria-label={name} className={`grid gap-2 ${cols === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
      {options.map(([k, l]) => (
        <button type="button" key={k} role="radio" aria-checked={value === k} onClick={() => onChange(k)}
          className={`min-h-11 rounded-xl border px-3 py-2 text-left text-sm transition ${value === k ? 'border-sun bg-sun/10 text-mist' : 'border-line text-mist/80 hover:border-lilac'}`}>{l}</button>
      ))}
    </div>
  );
}

export function CadastroForm({ submit = postCadastro, demo = false, initialInterest = 'mentoria' }: { submit?: CadastroSubmit; demo?: boolean; initialInterest?: string }) {
  const [f, setF] = useState({ name: '', email: '', whatsapp: '', tiktok: '', stage: '', goal: '', interest: initialInterest, heardFrom: '', message: '', website: '' });
  const [consent, setConsent] = useState(false); const [promo, setPromo] = useState(false); const [share, setShare] = useState(false);
  const [err, setErr] = useState(''); const [sending, setSending] = useState(false); const [done, setDone] = useState<null | { linked: boolean }>(null);
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  async function send(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    const body = { ...f, heardFrom: f.heardFrom || undefined, consentContact: consent, consentVersion: CONSENT_CADASTRO_VERSION, promoConsent: promo, shareDiagnosis: share };
    const v = CadastroSchema.safeParse(body);
    if (!v.success) { setErr(v.error.issues[0]?.message ?? 'Confira os campos'); return; }
    setSending(true);
    const r: Awaited<ReturnType<CadastroSubmit>> = await submit(body).catch(() => ({ ok: false, error: 'Sem conexão. Tente de novo.' }));
    setSending(false);
    if (r.ok) setDone({ linked: !!r.linkedDiagnosis }); else setErr(r.error ?? 'Não foi possível enviar.');
  }

  if (done) return (
    <div className="card text-center" role="status">
      <p className="text-4xl">✓</p>
      <h2 className="h2 mt-2">Cadastro recebido!</h2>
      <p className="mx-auto mt-3 max-w-md text-mist/75">Obrigado, {f.name.split(' ')[0]}. A Sabrina e o Erick vão olhar seu cadastro e falar com você pelo contato informado. Nenhuma cobrança é feita aqui.</p>
      {done.linked && <p className="mt-2 text-sm text-lilac">Seu resultado da Bússola foi vinculado ao cadastro.</p>}
      {demo && <p className="mt-4 text-xs text-sun">Demonstração: o cadastro fica só neste navegador e aparece na área dos administradores desta demo.</p>}
      <a href={demo ? '#diagnostico' : '/diagnostico'} className="btn-ghost mt-6 inline-flex">Fazer a Bússola do Criador</a>
    </div>
  );

  return (
    <form onSubmit={send} className="grid gap-6" noValidate>
      <div className="card grid gap-4">
        <h2 className="font-semibold">Seus dados</h2>
        <label className="grid gap-1 text-sm"><span>Nome *</span><input className="field" autoComplete="name" value={f.name} onChange={(e) => set('name')(e.target.value)} required maxLength={80} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm"><span>E-mail *</span><input className="field" type="email" autoComplete="email" inputMode="email" value={f.email} onChange={(e) => set('email')(e.target.value)} required maxLength={120} /></label>
          <label className="grid gap-1 text-sm"><span>WhatsApp</span><input className="field" type="tel" autoComplete="tel" inputMode="tel" placeholder="(11) 90000-0000" value={f.whatsapp} onChange={(e) => set('whatsapp')(e.target.value)} maxLength={20} /></label>
        </div>
        <label className="grid gap-1 text-sm"><span>@ do TikTok</span><input className="field" placeholder="@seuperfil" value={f.tiktok} onChange={(e) => set('tiktok')(e.target.value)} maxLength={31} /></label>
        <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={f.website} onChange={(e) => set('website')(e.target.value)} name="website" />
        <p className="text-xs text-mist/50">Não pedimos CPF, endereço, documentos nem senha.</p>
      </div>
      <div className="card grid gap-4">
        <h2 className="font-semibold">Seu momento no TikTok *</h2>
        <Choice name="Momento" options={STAGES} value={f.stage} onChange={set('stage')} />
        <h2 className="mt-2 font-semibold">O que você mais quer agora? *</h2>
        <Choice name="Objetivo" options={GOALS} value={f.goal} onChange={set('goal')} cols={3} />
        <h2 className="mt-2 font-semibold">Como podemos te ajudar? *</h2>
        <Choice name="Interesse" options={INTERESTS} value={f.interest} onChange={set('interest')} />
        <h2 className="mt-2 font-semibold">Como conheceu a Rota?</h2>
        <Choice name="Como conheceu" options={HEARD_FROM} value={f.heardFrom} onChange={set('heardFrom')} cols={3} />
        <label className="grid gap-1 text-sm"><span>Quer contar algo para a gente?</span><textarea className="field min-h-24" maxLength={500} value={f.message} onChange={(e) => set('message')(e.target.value)} placeholder="Opcional. Evite dados sensíveis." /></label>
      </div>
      <div className="card grid gap-3 text-sm">
        <label className="flex gap-3"><input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--color-sun)]" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Autorizo a equipe da Rota do Criador 360° (Sabrina e Erick) a usar estes dados para falar comigo sobre a mentoria. Posso pedir a exclusão a qualquer momento. *</span></label>
        <label className="flex gap-3"><input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--color-sun)]" checked={share} onChange={(e) => setShare(e.target.checked)} /><span>Se eu já fiz a Bússola neste aparelho, autorizo vincular meu resultado ao cadastro.</span></label>
        <label className="flex gap-3"><input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--color-sun)]" checked={promo} onChange={(e) => setPromo(e.target.checked)} /><span>Quero receber novidades e conteúdos (opcional).</span></label>
        <p className="text-xs text-mist/50">Detalhes na <a className="underline" href={demo ? '#privacidade' : '/privacidade'}>política de privacidade</a>.</p>
      </div>
      {err && <p role="alert" className="text-sm text-sun">{err}</p>}
      <button className="btn-sun justify-self-start" disabled={sending}>{sending ? 'Enviando…' : 'Quero participar'}</button>
    </form>
  );
}
