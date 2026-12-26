import type { Answers } from '../rota/types';

// Minimização de dados: nada de identificação vai para a OpenAI.
const DROP = new Set(['nome', 'perfil_link']);
const PII_PATTERNS: [RegExp, string][] = [
  [/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email removido]'],
  [/\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}/g, '[telefone removido]'],
  [/https?:\/\/\S+/g, '[link removido]'],
  [/@[\w.]{3,30}/g, '[perfil removido]'],
  [/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[documento removido]'],
];

export function scrubText(s: string): string {
  let out = s;
  for (const [re, rep] of PII_PATTERNS) out = out.replace(re, rep);
  return out.slice(0, 600);
}

export function minimizeForAi(a: Answers): Answers {
  const out: Answers = {};
  for (const [k, v] of Object.entries(a)) {
    if (DROP.has(k)) continue;
    out[k] = typeof v === 'string' ? scrubText(v) : v;
  }
  return out;
}
