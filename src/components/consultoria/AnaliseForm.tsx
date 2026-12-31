'use client';
import { useState } from 'react';
import { ANALISE_QUESTIONS, EXCLUSIVE, STEPS, type AnaliseAnswers, type AnaliseSummary } from '@/lib/analise/questions';
import { CONSENT_ANALISE_VERSION } from '@/lib/consultoria/types';

type Submit = (body: unknown) => Promise<{ ok: boolean; error?: string; summary?: AnaliseSummary }>;
const post: Submit = async (body) => {
  const r = await fetch('/api/analise-perfil', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  return r.ok ? { ok: true, summary: j.summary } : { ok: false, error: j.error ?? 'Não foi possível enviar agora.' };
};

export function AnaliseForm({ submit = post, demo = false }: { submit?: Submit; demo?: boolean }) {
  const [step, setStep] = useState(1); // 1..STEPS.length perguntas, depois contato
  const [ans, setAns] = useState<AnaliseAnswers>({});
  const [c, setC] = useState({ name: '', email: '', whatsapp: '', tiktok: '', message: '', website: '' });
  const [consent, setConsent] = useState(false); const [promo, setPromo] = useState(false);
  const [err, setErr] = useState(''); const [sending, setSending] = useState(false); const [done, setDone] = useState<AnaliseSummary | null>(null);
  const qs = ANALISE_QUESTIONS.filter((q) => q.step === step);
  const answered = ANALISE_QUESTIONS.filter((q) => (Array.isArray(ans[q.id]) ? (ans[q.id] as string[]).length : ans[q.id])).length;
  const stepOk = qs.every((q) => (Array.isArray(ans[q.id]) ? (ans[q.id] as string[]).length : ans[q.id]));

  const toggle = (id: string, opt: string, max: number) => setAns((a) => {
    const cur = Array.isArray(a[id]) ? (a[id] as string[]) : [];
    const exclusive = EXCLUSIVE.includes(opt);
    let next = cur.includes(opt) ? cur.filter((x) => x !== opt) : exclusive ? [opt] : [...cur.filter((x) => !EXCLUSIVE.includes(x)), opt];
    if (next.length > max) next = next.slice(next.length - max);
    return { ...a, [id]: next };
  });
  const go = (n: number) => { setStep(n); setErr(''); const el = document.getElementById('analise-form'); const y = el ? el.getBoundingClientRect().top + window.scrollY - 80 : 0; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); };

  async function send(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!consent) { setErr('É preciso autorizar a análise e o contato'); return; }
    setSending(true);
    const r: Awaited<ReturnType<Submit>> = await submit({ answers: ans, contact: { ...c, consent, consentVersion: CONSENT_ANALISE_VERSION, promoConsent: promo } }).catch(() => ({ ok: false, error: 'Sem conexão. Tente de novo.' }));
    setSending(false);
    if (r.ok && r.summary) { setDone(r.summary); window.scrollTo({ top: 0, behavior: 'smooth' }); } else setErr(r.error ?? 'Não foi possível enviar.');
  }

  if (done) return (
    <div className="card" role="status">
      <p className="eyebrow">Análise recebida</p>
      <h2 className="h2 mt-2">{c.name.split(' ')[0]}, seu perfil está na fila da mentoria.</h2>
      <p className="mt-3 text-mist/75">Sabrina e Erick vão ler suas respostas pessoalmente e falar com você pelo contato informado. Enquanto isso, esta é a primeira leitura automática:</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {([['Nichos para explorar', done.nichos.join(' · ')], ['Formato de LIVE para testar', done.formatoLive], ['Caminho de monetização', done.monetizacao], ['Rota de partida', `Rota ${done.rota}`]] as const).map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-line bg-night/60 p-4"><p className="text-xs uppercase tracking-wider text-mist/50">{k}</p><p className="mt-1 font-semibold">{v}</p></div>))}
      </div>
      {done.alertas.length > 0 && <ul className="mt-4 space-y-1 text-sm text-sun">{done.alertas.map((a) => <li key={a}>• {a}</li>)}</ul>}
      <p className="mt-4 text-xs text-mist/50">Leitura por regras fixas, não é previsão de resultado. A análise completa vem dos mentores.</p>
      {demo && <p className="mt-2 text-xs text-sun">Demonstração: nada foi enviado.</p>}
      <div className="mt-6 flex flex-wrap gap-3"><a href={demo ? '#ebook' : '/ebook'} className="btn-sun">Ver o e-book Rota 360°</a><a href={demo ? '#diagnostico' : '/diagnostico'} className="btn-ghost">Fazer a Bússola gratuita</a></div>
    </div>
  );

  return (
    <div id="analise-form" className="scroll-mt-20">
      <div className="mb-6">
        <div className="flex justify-between text-xs text-mist/60"><span>{step <= STEPS.length ? `Etapa ${step} de ${STEPS.length} · ${STEPS[step - 1].title}` : 'Último passo · seus dados'}</span><span>{answered} de {ANALISE_QUESTIONS.length}</span></div>
        <div className="mt-2 h-2 rounded-full bg-deep"><div className="h-2 rounded-full bg-gradient-to-r from-lilac to-sun transition-all" style={{ width: `${Math.max(4, (answered / ANALISE_QUESTIONS.length) * 100)}%` }} /></div>
      </div>
      {step <= STEPS.length ? (
        <div className="card">
          <h2 className="text-2xl font-semibold">{STEPS[step - 1].title}</h2>
          <p className="mt-1 text-sm text-mist/60">{STEPS[step - 1].sub}</p>
          <div className="mt-6 space-y-8">
            {qs.map((q) => (
              <fieldset key={q.id}>
                <legend className="font-semibold">{q.id.slice(1)}. {q.label}</legend>
                <p className="mt-1 text-xs text-mist/50">{q.help}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((o) => {
                    const on = q.type === 'single' ? ans[q.id] === o : Array.isArray(ans[q.id]) && (ans[q.id] as string[]).includes(o);
                    return <button type="button" key={o} role={q.type === 'single' ? 'radio' : 'checkbox'} aria-checked={on}
                      onClick={() => (q.type === 'single' ? setAns((a) => ({ ...a, [q.id]: o })) : toggle(q.id, o, q.max ?? 2))}
                      className={`min-h-11 rounded-xl border px-3 py-2 text-left text-sm transition ${on ? 'border-sun bg-sun/10' : 'border-line bg-night/50 hover:border-lilac'}`}>{o}</button>;
                  })}
                </div>
              </fieldset>
            ))}
          </div>
          <div className="sticky bottom-0 -mx-6 mt-8 flex items-center justify-between gap-3 border-t border-line/60 bg-deep/95 px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
            <button type="button" className="inline-flex min-h-11 items-center px-1 text-sm text-mist/70 underline disabled:opacity-30" disabled={step === 1} onClick={() => go(step - 1)}>← Voltar</button>
            <button type="button" className="btn-sun" disabled={!stepOk} onClick={() => go(step + 1)}>{stepOk ? (step === STEPS.length ? 'Último passo →' : 'Continuar →') : 'Responda para continuar'}</button>
          </div>
        </div>
      ) : (
        <form onSubmit={send} className="card grid gap-4" noValidate>
          <h2 className="text-2xl font-semibold">Para quem enviamos a análise?</h2>
          <p className="text-sm text-mist/60">Só Sabrina e Erick veem estes dados. Não pedimos CPF, endereço, documentos nem senha do TikTok.</p>
          <label className="grid gap-1 text-sm"><span>Nome ou apelido *</span><input className="field" autoComplete="name" maxLength={80} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm"><span>E-mail *</span><input className="field" type="email" inputMode="email" autoComplete="email" maxLength={120} value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} /></label>
            <label className="grid gap-1 text-sm"><span>WhatsApp</span><input className="field" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="(11) 90000-0000" value={c.whatsapp} onChange={(e) => setC({ ...c, whatsapp: e.target.value })} /></label>
          </div>
          <label className="grid gap-1 text-sm"><span>Seu @ no TikTok (se já tiver)</span><input className="field" maxLength={31} placeholder="@seuperfil" value={c.tiktok} onChange={(e) => setC({ ...c, tiktok: e.target.value })} /></label>
          <label className="grid gap-1 text-sm"><span>O que gostaria que sua mentoria soubesse?</span><textarea className="field min-h-24" maxLength={800} value={c.message} onChange={(e) => setC({ ...c, message: e.target.value })} placeholder="Opcional. Evite dados sensíveis." /></label>
          <input tabIndex={-1} aria-hidden className="hidden" autoComplete="off" value={c.website} onChange={(e) => setC({ ...c, website: e.target.value })} />
          <label className="flex gap-3 text-sm"><input type="checkbox" className="mt-1 h-5 w-5 accent-[#FFD60A]" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Autorizo Sabrina Marques e Erick Almeida a analisar estas respostas e o meu perfil público do TikTok, e a falar comigo sobre o resultado. Posso pedir a exclusão a qualquer momento. *</span></label>
          <label className="flex gap-3 text-sm"><input type="checkbox" className="mt-1 h-5 w-5 accent-[#FFD60A]" checked={promo} onChange={(e) => setPromo(e.target.checked)} /><span>Quero receber novidades e conteúdos (opcional).</span></label>
          <p className="text-xs text-mist/50">Um link do perfil não é auditoria da conta: a análise usa suas respostas e o que é público. Detalhes na <a className="underline" href={demo ? '#privacidade' : '/privacidade'}>política de privacidade</a>.</p>
          {err && <p role="alert" className="text-sm text-sun">{err}</p>}
          <div className="flex items-center justify-between gap-3">
            <button type="button" className="inline-flex min-h-11 items-center px-1 text-sm text-mist/70 underline" onClick={() => go(STEPS.length)}>← Voltar</button>
            <button className="btn-sun" disabled={sending}>{sending ? 'Enviando…' : 'Enviar para análise'}</button>
          </div>
        </form>
      )}
    </div>
  );
}
