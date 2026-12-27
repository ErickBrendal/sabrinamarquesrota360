'use client';
import { useEffect, useState } from 'react';

// Espera do diagnóstico: o cálculo das rotas é imediato; a explicação escrita pela IA leva de 15 a 30 segundos.
// A barra é uma estimativa de tempo (não um percentual real) e nunca chega a 100% antes da resposta.
const STEPS: [number, string][] = [
  [0, 'Calculando suas seis rotas…'],
  [3, 'Avaliando formatos de LIVE e de conteúdo para o seu momento…'],
  [9, 'Escrevendo seu diagnóstico e sua primeira missão…'],
  [18, 'Conferindo o texto com as regras da metodologia…'],
  [28, 'Quase pronto…'],
];

export function Generating() {
  const [t, setT] = useState(0);
  useEffect(() => { const id = setInterval(() => setT((x) => x + 1), 1000); return () => clearInterval(id); }, []);
  const label = [...STEPS].reverse().find(([s]) => t >= s)?.[1] ?? STEPS[0][1];
  const pct = Math.min(92, Math.round(100 * (1 - Math.exp(-t / 12))));
  return (
    <div className="mt-6" role="status" aria-live="polite">
      <div className="h-2 overflow-hidden rounded-full bg-line" aria-hidden><div className="h-full rounded-full bg-sun transition-all duration-1000" style={{ width: `${pct}%` }} /></div>
      <p className="mt-3 text-sm text-mist/80">{label}</p>
      <p className="mt-1 text-xs text-mist/50">Costuma levar de 15 a 30 segundos. Não feche esta página.</p>
    </div>
  );
}
