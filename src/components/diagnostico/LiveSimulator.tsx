'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildLiveScript } from '@/lib/rota/v2/live-script';
import type { ModalityEvalV2 } from '@/lib/rota/v2/types';

// Simulador da primeira LIVE: roteiro personalizado + cronômetro de ensaio. Nada é transmitido.
export function LiveSimulator({ modality, onRehearsed }: { modality: ModalityEvalV2; onRehearsed: () => void }) {
  const [topic, setTopic] = useState('');
  const [dur, setDur] = useState<20 | 45 | 60>(20);
  const [running, setRunning] = useState(false);
  const [sec, setSec] = useState(0);
  const done = useRef(false);
  const script = useMemo(() => buildLiveScript(modality, topic, dur), [modality, topic, dur]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  const min = sec / 60;
  const current = script.blocks.findIndex((b) => min >= b.from && min < b.to);
  useEffect(() => { if (sec >= 120 && !done.current) { done.current = true; onRehearsed(); } }, [sec, onRehearsed]);
  const mm = String(Math.floor(sec / 60)).padStart(2, '0'), ss = String(sec % 60).padStart(2, '0');

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div>
        <p className="eyebrow">Simulador da primeira LIVE · {modality.name}</p>
        <label className="mt-4 grid gap-1 text-sm"><span>Tema da sua LIVE</span><input className="field" maxLength={60} placeholder="Ex.: maquiagem para iniciantes" value={topic} onChange={(e) => setTopic(e.target.value)} id="sim-tema" /></label>
        <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Duração">
          {([20, 45, 60] as const).map((d) => <button key={d} role="radio" aria-checked={dur === d} onClick={() => setDur(d)} className={`rounded-full border px-4 py-2 text-sm ${dur === d ? 'border-sun bg-sun/10' : 'border-line'}`}>{d} min</button>)}
        </div>
        <div className="mt-6 rounded-2xl border border-line bg-night p-5 text-center">
          <p className="text-xs text-mist/50">Ensaio (nada é transmitido)</p>
          <p className="mt-1 font-mono text-5xl font-bold tabular-nums" aria-live="polite">{mm}:{ss}</p>
          <p className="mt-2 text-sm text-sun">{current >= 0 ? script.blocks[current].title : sec ? 'Tempo encerrado' : 'Pronto para começar'}</p>
          <div className="mt-4 flex justify-center gap-2">
            <button className="btn-sun !py-2" onClick={() => setRunning((r) => !r)}>{running ? 'Pausar' : sec ? 'Continuar' : 'Começar ensaio'}</button>
            <button className="btn-ghost !py-2" onClick={() => { setRunning(false); setSec(0); }}>Zerar</button>
          </div>
        </div>
        <p className="mt-3 text-xs text-mist/50">Baseado no “Roteiro de LIVE · 45 minutos” do e-book (p. 19), adaptado à sua modalidade.</p>
      </div>
      <div>
        <h4 className="text-lg font-semibold">{script.title}</h4>
        <ol className="mt-3 space-y-2">
          {script.blocks.map((b, i) => (
            <li key={b.title} className={`rounded-xl border p-3 text-sm ${i === current ? 'border-sun bg-sun/10' : 'border-line'}`}>
              <p className="font-semibold"><span className="mr-2 text-xs text-lilac">{String(b.from).padStart(2, '0')}–{String(b.to).padStart(2, '0')} min</span>{b.title}</p>
              <p className="mt-1 text-mist/80">{b.say}</p><p className="mt-1 text-xs text-mist/50">{b.tip}</p>
            </li>
          ))}
        </ol>
        <details className="mt-3 rounded-xl border border-line p-3 text-sm"><summary className="cursor-pointer font-semibold">5 perguntas para puxar o chat</summary><ul className="mt-2 list-disc space-y-1 pl-5 text-mist/80">{script.questions.map((q) => <li key={q}>{q}</li>)}</ul></details>
        <details className="mt-2 rounded-xl border border-line p-3 text-sm"><summary className="cursor-pointer font-semibold">Regras de segurança</summary><ul className="mt-2 list-disc space-y-1 pl-5 text-mist/80">{script.rules.map((q) => <li key={q}>{q}</li>)}</ul></details>
      </div>
    </div>
  );
}
