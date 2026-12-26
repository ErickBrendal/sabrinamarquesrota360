// Tipos do Método ROTA — Bússola do Criador 360°
// Código puro (sem dependências de framework), compartilhado por servidor, testes e demonstração.

export const ROUTES = ['LIVE', 'CONTENT', 'GROWTH', 'SHOP', 'IA', 'BUSINESS'] as const;
export type RouteId = (typeof ROUTES)[number];

export const DIMENSIONS = ['objetivos', 'interesses', 'comunicacao', 'estrutura', 'experiencia', 'formato'] as const;
export type DimensionId = (typeof DIMENSIONS)[number];

export type QuestionType = 'single' | 'multi' | 'rank' | 'scale' | 'text' | 'boolean';

export interface Option {
  value: string;
  label: string;
  /** Marca a alternativa "ainda não sei"/"prefiro não informar": tratada como desconhecida. */
  unknown?: boolean;
}

export type Condition =
  | { q: string; op: 'eq' | 'neq'; value: string | number | boolean }
  | { q: string; op: 'in'; value: (string | number | boolean)[] }
  | { q: string; op: 'includes'; value: string | string[] } // multi/rank contém algum dos valores
  | { q: string; op: 'gte' | 'lte'; value: number }
  | { q: string; op: 'answered' }
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition };

export interface Question {
  id: string;
  block: number; // 1..8 (blocos do formulário) ou 9 (aprofundamentos)
  type: QuestionType;
  label: string;
  help?: string;
  options?: Option[];
  /** Para multi/rank: quantidade máxima de seleções. */
  max?: number;
  optional?: boolean;
  showIf?: Condition;
  /** Pergunta de aprofundamento (adaptativa). */
  followUp?: boolean;
  placeholder?: string;
}

/** Qualquer instrumento com perguntas (v1 ou v2). */
export interface QuestionSet { questions: Question[] }

export type AnswerValue = string | string[] | number | boolean | null;
export type Answers = Record<string, AnswerValue>;

/** Sinal que alimenta uma dimensão de uma rota ou modalidade. */
export type Signal =
  | { kind: 'scale'; q: string; w: number; invert?: boolean } // 0..4 -> 0..100
  | { kind: 'choice'; q: string; w: number; map: Record<string, number> } // valor -> 0..100
  | { kind: 'multi'; q: string; w: number; map: Record<string, number> } // máximo entre selecionados (0..1 -> 0..100)
  | { kind: 'rank'; q: string; w: number; map: Record<string, number>; positions: number[] }; // rank com fator de posição

export interface RouteDef {
  id: RouteId;
  name: string;
  short: string;
  focusMetric: string;
  complexity: number; // menor = começa mais fácil (desempate)
  /** Recurso que condiciona a execução (não a afinidade). */
  requires?: { q: string; okValues: string[]; label: string }[];
  dimensions: Record<DimensionId, Signal[]>;
}

export interface ModalityDef {
  id: string;
  name: string;
  isLive: boolean;
  needsCamera: boolean;
  complexity: number;
  signals: Signal[];
  requires?: { q: string; okValues: string[]; label: string }[];
  howTo: string;
  preparation: string[];
}

export interface Methodology {
  version: string;
  publishedAt: string;
  weights: Record<DimensionId, number>; // soma 100
  bands: { min: number; label: string; key: BandKey }[];
  questions: Question[];
  routes: RouteDef[];
  modalities: ModalityDef[];
}

export type BandKey = 'alta' | 'promissora' | 'desenvolvimento' | 'baixa';
export type Confidence = 'alta' | 'media' | 'baixa';
export type Eligibility = 'disponivel' | 'depende_de_acesso' | 'nao_recomendado_agora' | 'desconhecida';

export interface RouteScore {
  route: RouteId;
  name: string;
  score: number; // 0..100 inteiro
  band: BandKey;
  bandLabel: string;
  coverage: number; // 0..1 parcela de peso com dados conhecidos
  dimensions: Record<DimensionId, number | null>;
  eligibility: Eligibility;
  eligibilityNotes: string[];
}

export interface ModalityScore {
  id: string;
  name: string;
  score: number;
  eligibility: Eligibility;
  notes: string[];
  howTo: string;
  preparation: string[];
}

export interface Evidence {
  question: string;
  answer: string;
  supports: string;
}

export interface PlanDay {
  day: number;
  title: string;
  action: string;
  minutes: number;
}

export interface EngineResult {
  methodologyVersion: string;
  computedAt: string;
  protectedFlow: boolean; // menor de idade
  routes: RouteScore[]; // ordenadas
  primary: RouteScore | null;
  secondary: RouteScore | null;
  modalities: ModalityScore[]; // top 3
  niches: { name: string; why: string; audience: string }[];
  readiness: 'inicial' | 'em_desenvolvimento' | 'pronto_para_testar' | 'avancado';
  confidence: Confidence;
  coverage: number;
  strengths: string[];
  gaps: string[];
  challenges: string[];
  inconsistencies: string[];
  pendingQuestions: string[];
  evidence: Evidence[];
  plan: PlanDay[];
  goals: { d30?: string; d60?: string; d90?: string };
  declaredOnly: true; // dados declarados, não verificados
}
