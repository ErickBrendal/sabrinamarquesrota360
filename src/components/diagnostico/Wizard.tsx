'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AnswerValue, Answers, Methodology, Question } from '@/lib/rota/types';
import { isMinor, nextQuestion, progress, pruneAnswers, visibleQuestions } from '@/lib/rota/flow';
import { Compass } from '@/components/shell/Compass';
import type { DiagnosticApi } from './api';
import { Generating } from './Generating';

const BLOCKS_V1: Record<number, string> = { 1: 'Seu perfil', 2: 'Seus objetivos', 3: 'Interesses e repertório', 4: 'Habilidades', 5: 'Estrutura e disponibilidade', 6: 'Experiência na plataforma', 7: 'Preferências de formato', 8: 'Desafios', 9: 'Aprofundando' };
const BLOCKS_V2: Record<number, string> = { 1: 'Contexto e objetivo', 2: 'Identidade e repertório', 3: 'Comunicação e exposição', 4: 'Recursos e disponibilidade', 5: 'Maturidade digital', 6: 'Afinidade com formatos', 7: 'Potencial comercial', 8: 'Direcionamento', 9: 'Aprofundando' };
const SCALE = ['Nada', 'Pouco', 'Em desenvolvimento', 'Consigo', 'Totalmente'];
// Frase curta na primeira pergunta de cada bloco: dá ritmo a um questionário longo.
const BLOCK_INTRO: Record<number, string> = {
  1: 'Vamos começar pelo seu momento.',
  2: 'Agora, o que você gosta e sabe.',
  3: 'Como você se sente falando e aparecendo.',
  4: 'Seu tempo e seus recursos de verdade.',
  5: 'Onde você está na plataforma hoje.',
  6: 'Que formatos combinam com você.',
  7: 'Se e como você quer ganhar com isso.',
  8: 'Última etapa: como você prefere seguir.',
  9: 'Algumas perguntas extras, só porque fazem sentido para você.',
};

type Phase = 'intro' | 'loading' | 'quiz' | 'review' | 'sending' | 'error';

export function Wizard({ api, onDone }: { api: DiagnosticApi; onDone: () => void }) {
  const [m, setM] = useState<Pick<Methodology, 'questions' | 'version'> | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [cursor, setCursor] = useState<string | null>(null); // pergunta exibida (permite voltar)
  const [phase, setPhase] = useState<Phase>('intro');
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState('');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedAt = useRef<number>(0);
  const lastBlock = useRef<number>(0);
  const meth = m as Methodology | null;

  useEffect(() => { api.loadQuestions().then(setM).catch(() => setErr('Não foi possível carregar as perguntas.')); }, [api]);

  const vis = useMemo(() => (meth ? visibleQuestions(meth, answers) : []), [meth, answers]);
  const q = useMemo(() => (meth ? (cursor ? vis.find((x) => x.id === cursor) : null) ?? nextQuestion(meth, answers) : null), [meth, vis, cursor, answers]);
  const pr = meth ? progress(meth, answers) : { pct: 0, answered: 0, total: 0 };
  const BLOCKS = m && m.version.startsWith('1.') ? BLOCKS_V1 : BLOCKS_V2;
  const version = m?.version;

  // Funil: bloco visto / concluído (sem respostas, só números do bloco).
  useEffect(() => {
    if (phase !== 'quiz' || !q) return;
    if (q.block !== lastBlock.current) {
      if (lastBlock.current) api.track('diagnostic_step_completed', { block: lastBlock.current, methodologyVersion: version });
      lastBlock.current = q.block;
      api.track('diagnostic_step_viewed', { block: q.block, methodologyVersion: version });
    }
  }, [phase, q, api, version]);

  const persist = useCallback((a: Answers) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { api.save(a).catch(() => setErr('Não conseguimos salvar seu progresso. Verifique a conexão.')); }, 400);
  }, [api]);

  async function begin(restart = false) {
    setPhase('loading'); setErr(''); window.scrollTo({ top: 0 });
    try {
      const s = await api.start(restart);
      setAnswers(s.answers ?? {}); setCursor(null); setPhase('quiz');
      startedAt.current = Date.now();
      api.track('diagnostic_started', { methodologyVersion: version, props: { cta: s.resumed ? 'retomou' : 'novo' } });
    } catch (e) { setErr((e as Error).message); setPhase('intro'); }
  }

  function answer(v: AnswerValue, advance = true) {
    if (!meth || !q) return;
    const next = pruneAnswers(meth, { ...answers, [q.id]: v });
    setAnswers(next); persist(next);
    if (advance) {
      const idx = visibleQuestions(meth, next).findIndex((x) => x.id === q.id);
      const after = visibleQuestions(meth, next).slice(idx + 1).find((x) => next[x.id] === undefined) ?? visibleQuestions(meth, next).slice(idx + 1)[0];
      setCursor(after ? after.id : null);
      if (!after || (q.id === 'maior18' && v === 'nao')) setPhase('review');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function back() {
    if (!q) { const last = vis[vis.length - 1]; if (last) { setCursor(last.id); setPhase('quiz'); } return; }
    const i = vis.findIndex((x) => x.id === q.id);
    if (i > 0) setCursor(vis[i - 1].id);
  }

  async function finish() {
    setPhase('sending'); setErr(''); window.scrollTo({ top: 0 });
    try {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      await api.save(answers); await api.finish();
      if (lastBlock.current) api.track('diagnostic_step_completed', { block: lastBlock.current, methodologyVersion: version });
      api.track('diagnostic_completed', { methodologyVersion: version, durationMs: startedAt.current ? Date.now() - startedAt.current : undefined });
      onDone();
    } catch (e) { setErr((e as Error).message); setPhase('review'); }
  }

  useEffect(() => { if (phase === 'quiz' && meth && !q) setPhase('review'); }, [phase, meth, q]);

  if (phase === 'intro') {
    return (
      <div className="card mx-auto max-w-2xl p-8">
        <Compass size={56} />
        <h1 className="h2 mt-6">Bússola do Criador 360°</h1>
        <p className="mt-4 text-mist/80">São perguntas curtas em oito blocos, uma por vez — a maioria é só um toque. Algumas só aparecem quando fazem sentido para você. Seu progresso fica salvo: pode parar e continuar depois, neste mesmo aparelho.</p>
        <ul className="mt-5 space-y-1 text-sm text-mist/70">
          <li>• Não pedimos CPF, senha, documentos nem endereço.</li>
          <li>• O resultado usa o que você declara. Ele não acessa sua conta.</li>
          <li>• Pode responder “ainda não sei”: isso não vira nota zero.</li>
          <li>• Você recebe o resultado completo sem deixar telefone ou e-mail.</li>
        </ul>
        <label className="mt-6 flex cursor-pointer gap-3 rounded-xl border border-line bg-night/60 p-4 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-[#FFD60A]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>Concordo que minhas respostas sejam usadas para gerar meu diagnóstico, inclusive por um serviço de inteligência artificial que recebe as respostas sem nome, links ou contatos. Li a <a href="/privacidade" className="text-lilac underline">política de privacidade</a>.</span>
        </label>
        {err && <p role="alert" className="mt-4 text-sm text-sun">{err}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="btn-sun" disabled={!consent || !m} onClick={() => begin(false)}>Começar diagnóstico</button>
        </div>
      </div>
    );
  }

  if (phase === 'loading' || !meth) return <p className="text-center text-mist/70">Carregando…</p>;

  if (phase === 'review' || phase === 'sending') {
    const minor = isMinor(answers);
    const missing = vis.filter((x) => !x.optional && !x.followUp && answers[x.id] === undefined);
    return (
      <div className="card mx-auto max-w-2xl p-8">
        <p className="eyebrow">Revisão</p>
        <h2 className="h2 mt-3">{minor ? 'Obrigado por responder' : 'Tudo pronto para gerar seu mapa'}</h2>
        {minor ? (
          <p className="mt-4 text-mist/80">Lives, presentes e TikTok Shop são recursos para maiores de 18 anos. Vamos mostrar orientações seguras para criar conteúdo com apoio de um responsável.</p>
        ) : (
          <p className="mt-4 text-mist/80">Você respondeu {pr.answered} de {pr.total} perguntas. Pode revisar qualquer resposta antes de concluir.</p>
        )}
        {!minor && missing.length > 0 && (
          <div className="mt-4 rounded-xl border border-sun/40 p-4 text-sm">
            Faltam {missing.length} pergunta(s) obrigatória(s).
            <button className="ml-2 text-sun underline" onClick={() => { setCursor(missing[0].id); setPhase('quiz'); }}>Responder agora</button>
          </div>
        )}
        {!minor && (
          <details className="mt-6 rounded-xl border border-line p-4">
            <summary className="cursor-pointer text-sm font-semibold">Ver e editar minhas respostas</summary>
            <ul className="mt-3 max-h-72 space-y-2 overflow-auto text-sm">
              {vis.map((x) => (
                <li key={x.id} className="flex items-start justify-between gap-3 border-b border-line/50 pb-2">
                  <span className="text-mist/70">{x.label}<br /><span className="text-mist">{fmt(x, answers[x.id])}</span></span>
                  <button className="shrink-0 text-xs text-lilac underline" onClick={() => { setCursor(x.id); setPhase('quiz'); }}>editar</button>
                </li>
              ))}
            </ul>
          </details>
        )}
        {err && <p role="alert" className="mt-4 text-sm text-sun">{err}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          <button className="btn-sun" disabled={phase === 'sending' || (!minor && missing.length > 0)} onClick={finish}>
            {phase === 'sending' ? 'Gerando seu diagnóstico…' : minor ? 'Ver orientações' : 'Gerar meu diagnóstico'}
          </button>
          <button className="btn-ghost" onClick={back}>Voltar</button>
        </div>
        {phase === 'sending' && <Generating />}
      </div>
    );
  }

  if (!q) return null;
  const idx = vis.findIndex((x) => x.id === q.id);
  const remaining = vis.slice(idx).filter((x) => answers[x.id] === undefined).length;
  const firstOfBlock = idx <= 0 || vis[idx - 1]?.block !== q.block;
  const nome = typeof answers.nome === 'string' ? answers.nome.trim().split(/\s+/)[0].slice(0, 20) : '';
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <div className="flex justify-between gap-3 text-xs text-mist/60"><span>Bloco {q.block <= 8 ? `${q.block} de 8` : 'extra'} · {BLOCKS[q.block]}</span><span className="shrink-0">{remaining > 1 ? `faltam ${remaining}` : 'última'}</span></div>
        <div className="mt-2 h-2 rounded-full bg-deep" role="progressbar" aria-valuenow={pr.pct} aria-valuemin={0} aria-valuemax={100}><div className="h-2 rounded-full bg-gradient-to-r from-lilac to-sun transition-all" style={{ width: `${Math.max(3, pr.pct)}%` }} /></div>
      </div>
      <div className="card p-6 sm:p-8">
        {firstOfBlock && idx > 0 && <p className="mb-3 text-sm text-lilac">{nome && q.block === 2 ? `Boa, ${nome}! ` : q.block > 2 ? '✓ Bloco concluído. ' : ''}{BLOCK_INTRO[q.block] ?? ''}</p>}
        {q.followUp && !firstOfBlock && <p className="eyebrow mb-2">Pergunta extra para você</p>}
        <h2 className="text-2xl font-semibold leading-snug" id={`q-${q.id}`}>{q.label}</h2>
        {q.help && <p className="mt-2 text-sm text-mist/60">{q.help}</p>}
        <div className="mt-6"><Field key={q.id} q={q} value={answers[q.id]} onAnswer={answer} /></div>
        {err && <p role="alert" className="mt-4 text-sm text-sun">{err}</p>}
        <div className="mt-8 flex items-center justify-between">
          <button className="inline-flex min-h-11 items-center px-1 text-sm text-mist/70 underline disabled:opacity-30" onClick={back} disabled={idx <= 0}>← Voltar</button>
          {(q.optional || q.followUp) && <button className="text-sm text-lilac underline" onClick={() => answer(null)}>Pular</button>}
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-mist/40">Progresso salvo automaticamente · versão da metodologia {m?.version}</p>
    </div>
  );
}

function fmt(q: Question, v: AnswerValue | undefined): string {
  if (v === undefined) return '—';
  if (v === null) return q.type === 'scale' ? 'Ainda não sei' : 'Pulada';
  if (q.type === 'scale') return SCALE[v as number] ?? String(v);
  const lab = (x: string) => q.options?.find((o) => o.value === x)?.label ?? x;
  if (Array.isArray(v)) return v.map(lab).join(', ') || '—';
  if (typeof v === 'string') return q.options ? lab(v) : v;
  return String(v);
}

function Field({ q, value, onAnswer }: { q: Question; value: AnswerValue | undefined; onAnswer: (v: AnswerValue, advance?: boolean) => void }) {
  const [sel, setSel] = useState<string[]>(Array.isArray(value) ? value : []);
  const [text, setText] = useState(typeof value === 'string' && q.type === 'text' ? value : '');
  const [picked, setPicked] = useState<string | null>(null);
  if (q.type === 'single' || q.type === 'boolean') {
    const opts = q.type === 'boolean' ? [{ value: 'true', label: 'Sim' }, { value: 'false', label: 'Não' }] : q.options ?? [];
    return (
      <div role="radiogroup" aria-labelledby={`q-${q.id}`} className="grid gap-2">
        {opts.map((o) => {
          const on = picked ? picked === o.value : q.type === 'boolean' ? String(value) === o.value : value === o.value;
          return (
            <button key={o.value} role="radio" aria-checked={on || picked === o.value} onClick={() => { setPicked(o.value); setTimeout(() => onAnswer(q.type === 'boolean' ? o.value === 'true' : o.value), 160); }}
              className={`rounded-xl border px-4 py-3 text-left transition ${on ? 'border-sun bg-sun/10' : 'border-line bg-night/50 hover:border-lilac'}`}>{o.label}</button>
          );
        })}
      </div>
    );
  }
  if (q.type === 'scale') {
    return (
      <div role="radiogroup" aria-labelledby={`q-${q.id}`} className="grid grid-cols-5 gap-2">
        {SCALE.map((l, i) => (
          <button key={l} role="radio" aria-checked={value === i || picked === String(i)} onClick={() => { setPicked(String(i)); setTimeout(() => onAnswer(i), 160); }}
            className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-3 text-center transition ${(picked ? picked === String(i) : value === i) ? 'border-sun bg-sun/10' : 'border-line bg-night/50 hover:border-lilac'}`}>
            <span className="text-xl font-bold">{i}</span><span className="text-xs leading-tight text-mist/70">{l}</span>
          </button>
        ))}
        <button role="radio" aria-checked={value === null} onClick={() => onAnswer(null)}
          className={`col-span-5 rounded-xl border px-4 py-2 text-sm transition ${value === null ? 'border-sun bg-sun/10' : 'border-line bg-night/50 hover:border-lilac'}`}>Ainda não sei</button>
      </div>
    );
  }
  if (q.type === 'multi' || q.type === 'rank') {
    const toggle = (v: string) => {
      const opt = q.options?.find((o) => o.value === v);
      let next = sel.includes(v) ? sel.filter((x) => x !== v) : opt?.unknown ? [v] : [...sel.filter((x) => !q.options?.find((o) => o.value === x)?.unknown), v];
      if (q.max && next.length > q.max) next = next.slice(next.length - q.max);
      setSel(next);
    };
    return (
      <div>
        <p className="mb-3 text-xs text-mist/60">{q.type === 'rank' ? `Toque na ordem de prioridade${q.max ? ` (até ${q.max})` : ''}.` : q.max ? `Escolha até ${q.max}.` : 'Escolha quantas quiser.'}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options?.map((o) => {
            const pos = sel.indexOf(o.value);
            return (
              <button key={o.value} aria-pressed={pos >= 0} onClick={() => toggle(o.value)}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${pos >= 0 ? 'border-sun bg-sun/10' : 'border-line bg-night/50 hover:border-lilac'}`}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${pos >= 0 ? 'border-sun bg-sun text-night' : 'border-line'}`}>{pos >= 0 ? (q.type === 'rank' ? pos + 1 : '✓') : ''}</span>{o.label}
              </button>
            );
          })}
        </div>
        <div className="sticky bottom-0 -mx-6 mt-6 border-t border-line/60 bg-deep/95 px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:pt-0"><button className="btn-sun w-full sm:w-auto" disabled={!sel.length} onClick={() => onAnswer(sel)}>{sel.length ? `Continuar (${sel.length})` : 'Escolha pelo menos uma'}</button></div>
      </div>
    );
  }
  if (q.id === 'nome') {
    return (
      <form onSubmit={(e) => { e.preventDefault(); onAnswer(text.trim() || null); }}>
        <input className="field text-lg" autoFocus autoComplete="given-name" maxLength={40} placeholder={q.placeholder} value={text} onChange={(e) => setText(e.target.value)} aria-labelledby={`q-${q.id}`} enterKeyHint="next" />
        <button className="btn-sun mt-4">{text.trim() ? 'Continuar' : 'Prefiro não dizer'}</button>
      </form>
    );
  }
  return (
    <div>
      <textarea className="field min-h-28" maxLength={600} placeholder={q.placeholder} value={text} onChange={(e) => setText(e.target.value)} aria-labelledby={`q-${q.id}`} />
      <p className="mt-1 text-right text-xs text-mist/40">{text.length}/600 · não inclua telefone, e-mail ou documentos</p>
      <button className="btn-sun mt-4" disabled={!text.trim() && !q.optional} onClick={() => onAnswer(text.trim() || null)}>Continuar</button>
    </div>
  );
}
