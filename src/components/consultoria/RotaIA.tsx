'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Compass } from '@/components/shell/Compass';

// ROTA IA: assistente flutuante. Não guarda a conversa no servidor; o histórico fica só nesta aba.
type Msg = { role: 'user' | 'assistant'; content: string; acao?: string };
const ACTIONS: Record<string, [string, string]> = {
  bussola: ['Fazer a Bússola gratuita', '/diagnostico'], analise: ['Pedir análise de perfil', '/analise-perfil'], ebook: ['Ver o e-book', '/ebook'],
  mentoria: ['Conhecer as mentorias', '/servicos'], semana_vitrine: ['Abrir a Semana da Vitrine', '/semana-da-vitrine'], academy: ['Ir para a Academy', '/academy'],
};
const SUGGESTIONS = ['Por onde eu começo no TikTok?', 'Qual a diferença entre a Bússola e a análise de perfil?', 'O que tem no e-book?', 'Preciso de quantos seguidores para fazer LIVE?'];
const HIDE = ['/admin', '/diagnostico'];

export function RotaIA() {
  const p = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState(''); const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);
  // Outros pontos do site podem abrir o assistente (ex.: botão "Pergunte à ROTA IA" na home), com uma pergunta opcional.
  useEffect(() => {
    const on = (e: Event) => { setOpen(true); const q = (e as CustomEvent<string>).detail; if (q) setText(q); };
    window.addEventListener('rota-ia:open', on); return () => window.removeEventListener('rota-ia:open', on);
  }, []);
  if (HIDE.some((x) => p.startsWith(x))) return null;

  async function ask(q: string) {
    const content = q.trim().slice(0, 600); if (!content || busy) return;
    const next = [...msgs, { role: 'user' as const, content }]; setMsgs(next); setText(''); setBusy(true);
    try {
      const r = await fetch('/api/assistente', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: next.slice(-8).map(({ role, content: c }) => ({ role, content: c })) }) });
      const j = await r.json();
      setMsgs([...next, { role: 'assistant', content: j.resposta ?? j.error ?? 'Não consegui responder agora.', acao: j.acao }]);
    } catch { setMsgs([...next, { role: 'assistant', content: 'Sem conexão agora. Tente de novo em instantes.' }]); }
    setBusy(false);
  }

  return (
    <>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Fechar ROTA IA' : 'Abrir ROTA IA, assistente do site'}
        className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-3 z-40 flex items-center gap-2 rounded-full border border-lilac/50 bg-deep/95 p-1.5 text-sm font-semibold shadow-2xl shadow-lilac/20 backdrop-blur transition hover:border-sun sm:right-4 sm:py-2 sm:pl-2 sm:pr-4 lg:bottom-6">
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-night"><Compass size={26} /><span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-sun" /></span>
        <span className="hidden sm:inline">{open ? 'Fechar' : 'ROTA IA'}</span>
      </button>
      {open && (
        <div role="dialog" aria-label="ROTA IA" className="fixed inset-x-3 bottom-[calc(9.5rem+env(safe-area-inset-bottom))] z-50 flex max-h-[min(70dvh,36rem)] flex-col overflow-hidden rounded-3xl border border-line bg-night shadow-2xl md:inset-x-auto md:right-6 lg:bottom-24 md:w-[24rem]">
          <div className="flex items-center gap-3 border-b border-line bg-deep px-4 py-3">
            <Compass size={30} />
            <div className="flex-1"><p className="text-sm font-bold">ROTA IA</p><p className="text-xs text-mist/60">Assistente do Método ROTA · Sabrina & Erick</p></div>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            <div className="rounded-2xl rounded-tl-sm bg-deep p-3">Oi! Eu sou a ROTA IA. Te ajudo a entender o método, escolher por onde começar e encontrar o material certo. O que você quer saber?</div>
            {!msgs.length && <div className="flex flex-wrap gap-2">{SUGGESTIONS.map((s) => <button key={s} onClick={() => ask(s)} className="rounded-full border border-line px-3 py-1.5 text-xs text-mist/80 hover:border-sun">{s}</button>)}</div>}
            {msgs.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'ml-8 rounded-2xl rounded-tr-sm bg-sun/15 p-3 text-mist' : 'mr-4'}>
                {m.role === 'assistant' ? <div className="rounded-2xl rounded-tl-sm bg-deep p-3 whitespace-pre-line">{m.content}</div> : m.content}
                {m.role === 'assistant' && m.acao && ACTIONS[m.acao] && <a href={ACTIONS[m.acao][1]} className="mt-2 inline-flex rounded-full bg-sun px-4 py-1.5 text-xs font-bold text-night">{ACTIONS[m.acao][0]} →</a>}
              </div>
            ))}
            {busy && <div className="flex w-16 gap-1 rounded-2xl bg-deep p-3" aria-label="Escrevendo">{[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-pulse rounded-full bg-lilac" style={{ animationDelay: `${d * 150}ms` }} />)}</div>}
            <div ref={end} />
          </div>
          <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <input className="field flex-1 !py-2 text-sm" maxLength={600} placeholder="Pergunte sobre o método…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Sua pergunta" />
            <button className="btn-sun !px-4 !py-2" disabled={busy || !text.trim()}>Enviar</button>
          </form>
          <p className="px-4 pb-3 text-xs text-mist/40">IA pode errar. Não envie dados pessoais. Regras do TikTok mudam: confirme no app.</p>
        </div>
      )}
    </>
  );
}

export function OpenRotaIA({ label = 'Pergunte à ROTA IA', question, className = 'btn-ghost' }: { label?: string; question?: string; className?: string }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new CustomEvent('rota-ia:open', { detail: question }))}>{label}</button>;
}
