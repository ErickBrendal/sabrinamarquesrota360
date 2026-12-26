import type { AnswerValue, Answers, Condition, Methodology, Question } from './types';

const UNKNOWN_TEXT = /^(ainda\s+)?n[aã]o\s+sei\.?$|^n\/?a$|^-$/i;

/** Resposta ausente ou declarada como desconhecida. Nunca vira nota zero. */
export function isUnknown(q: Question | undefined, v: AnswerValue | undefined): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') {
    if (v.trim() === '') return true;
    if (q?.type === 'text' && UNKNOWN_TEXT.test(v.trim())) return true;
    const opt = q?.options?.find((o) => o.value === v);
    if (opt?.unknown) return true;
  }
  if (Array.isArray(v)) {
    if (v.length === 0) return true;
    if (q?.options && v.every((x) => q.options!.find((o) => o.value === x)?.unknown)) return true;
  }
  return false;
}

export function evalCondition(c: Condition | undefined, a: Answers, m: Methodology): boolean {
  if (!c) return true;
  if ('all' in c) return c.all.every((x) => evalCondition(x, a, m));
  if ('any' in c) return c.any.some((x) => evalCondition(x, a, m));
  if ('not' in c) return !evalCondition(c.not, a, m);
  const v = a[c.q];
  switch (c.op) {
    case 'answered': {
      const q = m.questions.find((x) => x.id === c.q);
      return !isUnknown(q, v);
    }
    case 'eq':
      return v === c.value;
    case 'neq':
      return v !== undefined && v !== null && v !== c.value;
    case 'in':
      return v !== undefined && v !== null && !Array.isArray(v) && c.value.includes(v as never);
    case 'includes': {
      const wanted = Array.isArray(c.value) ? c.value : [c.value];
      return Array.isArray(v) && v.some((x) => wanted.includes(x));
    }
    case 'gte':
      return typeof v === 'number' && v >= c.value;
    case 'lte':
      return typeof v === 'number' && v <= c.value;
  }
}

/**
 * Perguntas visíveis na ordem, avaliadas de forma incremental:
 * uma pergunta só "enxerga" respostas de perguntas que também estão visíveis.
 */
export function visibleQuestions(m: Methodology, answers: Answers): Question[] {
  const effective: Answers = {};
  const out: Question[] = [];
  for (const q of m.questions) {
    if (evalCondition(q.showIf, effective, m)) {
      out.push(q);
      if (answers[q.id] !== undefined) effective[q.id] = answers[q.id];
    }
  }
  return out;
}

/** Remove respostas de perguntas que deixaram de ser aplicáveis (HU04) e valores inválidos. */
export function pruneAnswers(m: Methodology, answers: Answers): Answers {
  const vis = visibleQuestions(m, answers);
  const out: Answers = {};
  for (const q of vis) {
    const v = answers[q.id];
    if (v === undefined) continue;
    const clean = sanitizeAnswer(q, v);
    if (clean !== undefined) out[q.id] = clean;
  }
  return out;
}

export function sanitizeAnswer(q: Question, v: AnswerValue): AnswerValue | undefined {
  if (v === null) return null;
  const allowed = new Set(q.options?.map((o) => o.value));
  switch (q.type) {
    case 'single':
      return typeof v === 'string' && allowed.has(v) ? v : undefined;
    case 'multi':
    case 'rank': {
      if (!Array.isArray(v)) return undefined;
      const uniq = [...new Set(v.filter((x) => typeof x === 'string' && allowed.has(x)))];
      return q.max ? uniq.slice(0, q.max) : uniq;
    }
    case 'scale':
      return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 4 ? v : undefined;
    case 'boolean':
      return typeof v === 'boolean' ? v : undefined;
    case 'text':
      return typeof v === 'string' ? v.slice(0, 600) : undefined;
  }
}

export function nextQuestion(m: Methodology, answers: Answers): Question | null {
  const vis = visibleQuestions(m, answers);
  return vis.find((q) => answers[q.id] === undefined) ?? null;
}

export function progress(m: Methodology, answers: Answers): { answered: number; total: number; pct: number } {
  const vis = visibleQuestions(m, answers);
  const answered = vis.filter((q) => answers[q.id] !== undefined).length;
  return { answered, total: vis.length, pct: vis.length ? Math.round((answered / vis.length) * 100) : 0 };
}

/** Diagnóstico pode ser concluído quando todas as obrigatórias visíveis foram respondidas (aprofundamentos podem ser pulados). */
export function canFinish(m: Methodology, answers: Answers): boolean {
  if (answers.maior18 === 'nao') return true;
  return visibleQuestions(m, answers).every((q) => q.optional || q.followUp || answers[q.id] !== undefined);
}

export function isMinor(answers: Answers): boolean {
  return answers.maior18 === 'nao';
}
