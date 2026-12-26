// Tipos da Metodologia ROTA v2 — três avaliações independentes por rota:
// AFINIDADE (combina com você), PRONTIDÃO (você consegue executar agora) e ELEGIBILIDADE (o recurso existe para a conta).
// Código puro, compartilhado por servidor, testes e demonstração.
import type { Answers, Question, RouteId, Signal } from '../types';

export type { Answers, Question, RouteId, Signal };

/** Estados explícitos de elegibilidade. Nunca afirmamos elegibilidade confirmada pela plataforma. */
export type EligibilityState =
  | 'sem_requisito' // a rota não depende de recurso liberado pela plataforma
  | 'acesso_declarado' // a pessoa declarou ter acesso: aparentemente compatível, não verificado
  | 'em_preparacao' // declarou não ter acesso: dá para preparar sem simular o recurso
  | 'nao_confirmado' // respondeu "não sei"
  | 'requer_verificacao' // sem conta, restrição declarada ou acesso desconhecido
  | 'indisponivel'; // limite pessoal (não aparecer) ou idade

export const ELIGIBILITY_LABEL: Record<EligibilityState, string> = {
  sem_requisito: 'Sem requisito de acesso',
  acesso_declarado: 'Acesso declarado (aparentemente compatível)',
  em_preparacao: 'Em preparação',
  nao_confirmado: 'Não confirmado',
  requer_verificacao: 'Requer verificação',
  indisponivel: 'Indisponível agora',
};

/** Estados que permitem executar a rota já. */
export const CAN_START: EligibilityState[] = ['sem_requisito', 'acesso_declarado'];

export interface AccessRule {
  q: string; // pergunta de acesso (sim | nao | nao_sei)
  label: string; // "acesso ao recurso LIVE"
  /** Limite pessoal que torna a rota indisponível (ex.: exposicao = nao_aparecer para LIVE). */
  personalLimit?: { q: string; values: string[]; reason: string };
}

export interface RouteDefV2 {
  id: RouteId;
  name: string;
  short: string;
  focusMetric: string;
  complexity: number; // desempate: menor começa mais fácil
  /** GROWTH, IA e BUSINESS também funcionam como competências complementares. */
  competency: boolean;
  /** Itens da Bússola do e-book (A1..F3), escala 0–4, soma 0–12. */
  ebookItems: [string, string, string];
  affinity: { objetivos: Signal[]; interesses: Signal[] };
  readiness: Signal[];
  access?: AccessRule;
}

export interface ModalityDetail {
  knowledge: string[]; // conhecimentos necessários
  resources: string[]; // recursos mínimos
  format: string; // formato sugerido
  exampleTitle: string;
  structure: string[]; // estrutura inicial
  difficulties: string[];
  safety: string[];
  indicators: string[];
  alternative: string; // se o recurso não estiver disponível
}

export interface ModalityDefV2 {
  id: string;
  name: string;
  family: 'live' | 'conteudo';
  needsCamera: boolean;
  complexity: number;
  route: RouteId; // rota à qual a modalidade pertence
  signals: Signal[];
  /** Motivos legíveis (pergunta → frase) para explicar "por que combina". */
  reasons: { q: string; values?: string[]; minScale?: number; text: string }[];
  detail: ModalityDetail;
}

export interface MethodologyV2 {
  schema: 2;
  id: 'rota-bussola';
  version: string;
  publishedAt: string;
  /** Pesos da AFINIDADE (soma 100). Componentes ausentes são ignorados, nunca viram zero. */
  affinityWeights: { ebook: number; objetivos: number; interesses: number };
  /** Peso da afinidade x prontidão na "rota para começar agora" (soma 100). */
  startBlend: { affinity: number; readiness: number };
  /** Diferença máxima (pontos) para considerar duas rotas próximas. */
  nearTie: number;
  bands: { min: number; label: string; key: 'alta' | 'promissora' | 'desenvolvimento' | 'baixa' }[];
  ebookBands: { min: number; label: string }[]; // 0–4, 5–8, 9–12 (fonte: e-book, p. 9)
  questions: Question[];
  routes: RouteDefV2[];
  modalities: ModalityDefV2[];
}

export interface RouteEvalV2 {
  route: RouteId;
  name: string;
  affinity: number | null; // 0..100
  affinityBand: string | null;
  readiness: number | null; // 0..100
  eligibility: EligibilityState;
  eligibilityNote: string | null;
  ebook: { score: number | null; answered: number; band: string | null }; // 0..12
  coverage: number; // 0..1
  components: { ebook: number | null; objetivos: number | null; interesses: number | null };
}

export interface ModalityEvalV2 {
  id: string;
  name: string;
  family: 'live' | 'conteudo';
  route: RouteId;
  score: number;
  eligibility: EligibilityState;
  why: string[];
  detail: ModalityDetail;
}

export interface Mission {
  id: string;
  title: string;
  why: string;
  steps: string[];
  doneWhen: string;
  minutes: number;
}

export interface EngineResultV2 {
  schema: 2;
  methodologyId: 'rota-bussola';
  methodologyVersion: string;
  computedAt: string;
  protectedFlow: boolean;
  routes: RouteEvalV2[]; // ordem fixa LIVE..BUSINESS
  ranking: RouteId[]; // por afinidade
  topAffinity: RouteId | null;
  startNow: RouteId | null;
  startNowReason: string;
  complementary: RouteId | null;
  complementaryReason: string;
  nearTies: { route: RouteId; diff: number }[];
  tieBreak: string | null;
  modalities: ModalityEvalV2[]; // até 4, compatíveis
  liveSuitableNow: boolean;
  niches: { name: string; audience: string; problem: string; format: string; feasibility: string }[];
  mission: Mission | null;
  plan: { day: number; title: string; action: string; minutes: number }[];
  indicators: string[];
  restrictions: string[];
  strengths: string[];
  gaps: string[];
  challenges: string[];
  challengeIds: string[];
  needs: { support: string | null; learning: string[]; wantsFollowUp: string | null };
  inconsistencies: string[];
  pendingQuestions: string[];
  evidence: { question: string; answer: string; supports: string }[];
  confidence: 'alta' | 'media' | 'baixa';
  coverage: number;
  readinessLevel: 'inicial' | 'em_desenvolvimento' | 'pronto_para_testar' | 'avancado';
  declaredOnly: true;
}
