import { z } from 'zod';
import type { AnaliseAnswers, AnaliseSummary } from '../analise/questions';

// ---------- Catálogo de mentorias (painel) ----------
// Preço médio de referência = horas de trabalho × valor-hora de referência por nível de complexidade.
// Valor-hora: tabela de consultoria remota do Sebrae SP (Padrão R$ 122,00/h; Avançada R$ 260,00/h),
// conforme compilado em estudo de mercado 2024–2025. O preço final é sempre decisão dos administradores.
export const HOURLY_REFS = {
  padrao: { value: 122, label: 'Sebrae SP · Consultoria Padrão remota (R$ 122,00/h)' },
  avancada: { value: 260, label: 'Sebrae SP · Consultoria Avançada remota (R$ 260,00/h)' },
} as const;
export const PRICE_SOURCE = {
  title: 'Estudo de mercado: valor-hora praticado por consultorias no Brasil (2024–2025), com a tabela de valores do Sebrae SP',
  url: 'https://www.robertodiasduarte.com.br/en/estudo-de-mercado-valor-hora-praticado-por-consultorias-no-brasil-2024-2025/',
  checkedAt: '2026-12-27',
};
export type Difficulty = 'Básica' | 'Intermediária' | 'Avançada' | 'Especialista';
export interface MentorshipTier {
  id: string; name: string; level: number; difficulty: Difficulty; magnitude: string; description: string; deliverables: string[];
  meetings: number; durationWeeks: number; hours: number; hourlyRef: keyof typeof HOURLY_REFS; finalPrice: number | null; active: boolean;
}
export const refPrice = (t: Pick<MentorshipTier, 'hours' | 'hourlyRef'>) => Math.round(t.hours * HOURLY_REFS[t.hourlyRef].value * 100) / 100;

export const DEFAULT_TIERS: MentorshipTier[] = [
  { id: 'analise-perfil', name: 'Análise de Perfil', level: 1, difficulty: 'Básica', magnitude: 'Pontual · 1 encontro', description: 'Leitura do perfil e das respostas da análise, com direcionamento inicial de nicho, formato e próximos passos.', deliverables: ['Análise prévia das respostas e do perfil', 'Encontro de 1 h', 'Resumo com 3 ações para a semana'], meetings: 1, durationWeeks: 1, hours: 2, hourlyRef: 'padrao', finalPrice: null, active: true },
  { id: 'sessao-estrategica', name: 'Sessão Estratégica', level: 2, difficulty: 'Básica', magnitude: 'Pontual · plano de 30 dias', description: 'Consultoria individual para aprofundar o diagnóstico e montar um plano de 30 dias com indicadores.', deliverables: ['Revisão do perfil com prints do TikTok Studio', 'Encontro de 1 h 30', 'Plano de 30 dias com indicadores'], meetings: 1, durationWeeks: 2, hours: 4, hourlyRef: 'padrao', finalPrice: null, active: true },
  { id: 'mentoria-essencial', name: 'Mentoria Essencial', level: 3, difficulty: 'Intermediária', magnitude: '4 semanas · Reconhecer + Orientar', description: 'Acompanhamento para definir nicho, posicionamento, rotina de conteúdo e primeira LIVE estruturada.', deliverables: ['4 encontros semanais de 1 h', 'Revisões de conteúdo entre encontros', 'Calendário de 30 dias'], meetings: 4, durationWeeks: 4, hours: 6, hourlyRef: 'padrao', finalPrice: null, active: true },
  { id: 'mentoria-acelera', name: 'Mentoria Acelera', level: 4, difficulty: 'Avançada', magnitude: '8 semanas · Transformar', description: 'Execução guiada de vídeos e LIVEs, com revisão de transmissões, ganchos, roteiros e uso de IA no planejamento.', deliverables: ['8 encontros de 1 h', 'Revisão de LIVEs e vídeos', 'Prompts e roteiros personalizados', 'Planos de 60 dias'], meetings: 8, durationWeeks: 8, hours: 10, hourlyRef: 'avancada', finalPrice: null, active: true },
  { id: 'mentoria-business', name: 'Mentoria Business 360°', level: 5, difficulty: 'Especialista', magnitude: '12 semanas · Acelerar e monetizar', description: 'Estratégia de monetização: TikTok Shop, oferta própria, funil e comunidade, com leitura de indicadores reais.', deliverables: ['12 encontros de 1 h', 'Estratégia de oferta e funil', 'Análise de indicadores', 'Plano de 90 dias'], meetings: 12, durationWeeks: 12, hours: 18, hourlyRef: 'avancada', finalPrice: null, active: true },
];

export const TierPatchSchema = z.object({
  id: z.string().min(2).max(60),
  name: z.string().trim().min(2).max(80),
  hours: z.number().min(0.5).max(200),
  hourlyRef: z.enum(['padrao', 'avancada']),
  finalPrice: z.number().min(0).max(100000).nullable(),
  active: z.boolean(),
});

// ---------- E-book (Pix) ----------
export const EBOOK = { id: 'ebook-rota', name: 'E-book Rota do Criador 360°', pages: 48, defaultPrice: 9.9 } as const;
export const ORDER_STATUS = [['aguardando_pagamento', 'Aguardando pagamento'], ['pago', 'Pagamento confirmado'], ['enviado', 'E-book enviado'], ['cancelado', 'Cancelado']] as const;
export type OrderStatus = (typeof ORDER_STATUS)[number][0];
export interface EbookOrder { id: string; code: string; createdAt: string; name: string; email: string; whatsapp: string | null; amount: number; status: OrderStatus; paidAt: string | null; sentAt: string | null; notes: string | null }
export interface PixConfig { chave: string; nome: string; cidade: string; whatsapp?: string }
export const PixConfigSchema = z.object({
  chave: z.string().trim().min(5, 'Informe a chave Pix').max(77),
  nome: z.string().trim().min(2, 'Informe o nome do recebedor').max(25, 'Até 25 caracteres (regra do Pix)'),
  cidade: z.string().trim().min(2, 'Informe a cidade').max(15, 'Até 15 caracteres (regra do Pix)'),
  // WhatsApp que recebe os comprovantes (só dígitos com DDI, ex.: 5511999999999). Opcional.
  whatsapp: z.string().trim().transform((v) => v.replace(/\D/g, '')).refine((v) => v === '' || /^\d{12,13}$/.test(v), 'WhatsApp com DDI e DDD, ex.: 55 11 99999-9999').optional(),
});
export const CONSENT_PEDIDO_VERSION = 'pedido-ebook-2026-12';
export const OrderSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome').max(80),
  email: z.string().trim().toLowerCase().email('E-mail inválido').max(120),
  whatsapp: z.string().trim().regex(/^\+?[\d\s()-]{10,20}$/, 'WhatsApp inválido').optional().or(z.literal('')),
  consent: z.literal(true, { errorMap: () => ({ message: 'É preciso autorizar o uso dos dados para a entrega' }) }),
  consentVersion: z.literal(CONSENT_PEDIDO_VERSION),
  website: z.string().max(0).optional(),
});

// ---------- Análises de perfil ----------
export const ANALISE_STATUS = [['nova', 'Nova'], ['em_analise', 'Em análise'], ['respondida', 'Respondida'], ['convertida', 'Virou cliente'], ['arquivada', 'Arquivada']] as const;
export type AnaliseStatus = (typeof ANALISE_STATUS)[number][0];
export interface AiDraft { resumo: string; nicho_sugerido: string; formato_live: string; rota_principal: string; pontos_fortes: string[]; pontos_de_atencao: string[]; proximos_passos: string[]; mensagem_sugerida: string; mentoria_indicada: string; justificativa_mentoria: string }
export interface ProfileAnalysis {
  id: string; createdAt: string; updatedAt: string; name: string; email: string; whatsapp: string | null; tiktok: string | null; message: string | null;
  answers: AnaliseAnswers; summary: AnaliseSummary; status: AnaliseStatus; owner: string | null; notes: string | null; aiDraft: AiDraft | null; aiModel: string | null; promoConsent: boolean;
}
export const CONSENT_ANALISE_VERSION = 'analise-perfil-2026-12';
export const AnaliseContactSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome ou apelido').max(80),
  email: z.string().trim().toLowerCase().email('E-mail inválido').max(120),
  whatsapp: z.string().trim().regex(/^\+?[\d\s()-]{10,20}$/, 'WhatsApp inválido').optional().or(z.literal('')),
  tiktok: z.string().trim().regex(/^@?[\w.]{2,30}$/, 'Use só o @ do TikTok').optional().or(z.literal('')),
  message: z.string().trim().max(800).optional().or(z.literal('')),
  consent: z.literal(true, { errorMap: () => ({ message: 'É preciso autorizar a análise e o contato' }) }),
  consentVersion: z.literal(CONSENT_ANALISE_VERSION),
  promoConsent: z.boolean().default(false),
  website: z.string().max(0).optional(),
});
