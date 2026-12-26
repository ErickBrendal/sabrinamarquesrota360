import type { Methodology, Question } from './types';
// Versão "pública" da metodologia para o navegador: só perguntas e opções (sem pesos nem matriz).
export function publicQuestions(m: Methodology): { version: string; questions: Question[] } {
  return { version: m.version, questions: m.questions };
}
