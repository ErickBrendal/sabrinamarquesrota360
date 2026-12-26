import type { Question } from './types';
// Versão "pública" da metodologia para o navegador: só perguntas e opções (sem pesos nem matriz).
export function publicQuestions(m: { version: string; questions: Question[] }): { version: string; questions: Question[] } {
  return { version: m.version, questions: m.questions };
}
