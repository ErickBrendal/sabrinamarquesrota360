import { z } from 'zod';

// Participantes da mentoria: cadastro público + CRM de clientes (visível só para os administradores).
// Coleta mínima: nada de CPF, endereço, documentos ou senha.

export const PARTICIPANT_STATUS = [
  ['interessado', 'Interessado'],
  ['em_contato', 'Em contato'],
  ['aguardando_ativacao', 'Aguardando ativação'],
  ['cliente_ativo', 'Cliente ativo'],
  ['pausado', 'Pausado'],
  ['encerrado', 'Encerrado'],
  ['nao_seguiu', 'Não seguiu'],
] as const;
export type ParticipantStatus = (typeof PARTICIPANT_STATUS)[number][0];
export const STATUS_LABEL = Object.fromEntries(PARTICIPANT_STATUS) as Record<ParticipantStatus, string>;
/** Status que exigem motivo registrado. */
export const NEEDS_REASON: ParticipantStatus[] = ['pausado', 'encerrado', 'nao_seguiu'];
/** Funil comercial (antes de virar cliente) e carteira de clientes. */
export const FUNNEL: ParticipantStatus[] = ['interessado', 'em_contato', 'aguardando_ativacao'];
export const CLIENT_STATES: ParticipantStatus[] = ['cliente_ativo', 'pausado', 'encerrado'];

export const STAGES = [
  ['comecando', 'Estou começando agora'],
  ['ja_posto', 'Já posto, mas sem constância'],
  ['ja_faco_live', 'Já faço LIVE'],
  ['ja_vendo', 'Já vendo pelo TikTok'],
] as const;
export const GOALS = [
  ['crescer', 'Crescer e ganhar seguidores'],
  ['lives', 'Fazer lives melhores'],
  ['vender', 'Vender pelo TikTok Shop'],
  ['ia', 'Usar IA para produzir'],
  ['marca', 'Construir minha marca'],
  ['nao_sei', 'Ainda não sei'],
] as const;
export const INTERESTS = [
  ['mentoria', 'Quero participar da mentoria'],
  ['semana_vitrine', 'Quero a Semana da Vitrine'],
  ['consultoria', 'Quero uma consultoria'],
  ['materiais', 'Quero o e-book ou os cursos'],
  ['analise_perfil', 'Quero a análise de perfil'],
  ['novidades', 'Por enquanto, só quero novidades'],
] as const;
export const HEARD_FROM = [
  ['tiktok', 'TikTok'], ['live', 'Live da Sabrina'], ['instagram', 'Instagram'], ['indicacao', 'Indicação'], ['diagnostico', 'Bússola do Criador'], ['outro', 'Outro'],
] as const;
export const OWNERS = ['Erick', 'Sabrina'] as const;

const keys = <T extends readonly (readonly [string, string])[]>(a: T) => a.map(([k]) => k) as unknown as [T[number][0], ...T[number][0][]];
export const labelOf = (list: readonly (readonly [string, string])[], k: string | null | undefined) => (k ? list.find(([x]) => x === k)?.[1] ?? k : '—');

export const CONSENT_CADASTRO_VERSION = 'cadastro-2026-12';

/** Corpo do cadastro público. Validado no servidor (e reaproveitado no formulário). */
export const CadastroSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome').max(80),
  email: z.string().trim().toLowerCase().email('E-mail inválido').max(120),
  whatsapp: z.string().trim().regex(/^\+?[\d\s()-]{10,20}$/, 'WhatsApp inválido').optional().or(z.literal('')),
  tiktok: z.string().trim().regex(/^@?[\w.]{2,30}$/, 'Use só o @ do TikTok').optional().or(z.literal('')),
  stage: z.enum(keys(STAGES)),
  goal: z.enum(keys(GOALS)),
  interest: z.enum(keys(INTERESTS)),
  heardFrom: z.enum(keys(HEARD_FROM)).optional(),
  message: z.string().trim().max(500).optional().or(z.literal('')),
  consentContact: z.literal(true, { errorMap: () => ({ message: 'É preciso autorizar o contato' }) }),
  consentVersion: z.literal(CONSENT_CADASTRO_VERSION),
  promoConsent: z.boolean().default(false),
  shareDiagnosis: z.boolean().default(false),
  website: z.string().max(0).optional(), // honeypot
});
export type CadastroInput = z.infer<typeof CadastroSchema>;

export interface Participant {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  email: string;
  whatsapp: string | null;
  tiktok: string | null;
  stage: string | null;
  goal: string | null;
  interest: string | null;
  heardFrom: string | null;
  message: string | null;
  origin: 'cadastro' | 'sessao_zero' | 'manual';
  sessionId: string | null;
  shareDiagnosis: boolean;
  promoConsent: boolean;
  consentVersion: string;
  status: ParticipantStatus;
  owner: string | null;
  nextStep: string | null;
  nextStepAt: string | null;
  plan: string | null;
  cohort: string | null;
  startDate: string | null;
  endDate: string | null;
  activatedAt: string | null;
  activatedBy: string | null;
  statusReason: string | null;
  isDemo?: boolean;
}

export interface ParticipantActivity { id: number; participantId: string; kind: 'nota' | 'contato' | 'status' | 'cadastro' | 'ativacao'; text: string; actor: string; createdAt: string }

/** Dados para criar/atualizar a partir do cadastro ou da Sessão Zero. */
export type ParticipantUpsert = Pick<Participant, 'name' | 'email' | 'whatsapp' | 'tiktok' | 'stage' | 'goal' | 'interest' | 'heardFrom' | 'message' | 'origin' | 'sessionId' | 'shareDiagnosis' | 'promoConsent' | 'consentVersion'>;

export const ActivateSchema = z.object({
  id: z.string().min(1).max(64),
  plan: z.string().trim().min(2, 'Informe o plano ou programa').max(80),
  cohort: z.string().trim().max(60).optional().or(z.literal('')),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe a data de início'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')),
}).refine((d) => !d.endDate || d.endDate >= d.startDate, { message: 'A data de término deve ser depois do início' });

export const StatusSchema = z.object({
  id: z.string().min(1).max(64),
  status: z.enum(keys(PARTICIPANT_STATUS)),
  reason: z.string().trim().max(300).optional().or(z.literal('')),
}).refine((d) => !NEEDS_REASON.includes(d.status) || !!d.reason, { message: 'Registre o motivo' })
  .refine((d) => d.status !== 'cliente_ativo', { message: 'Use “Ativar como cliente” para registrar plano e início' });

export const PatchSchema = z.object({
  id: z.string().min(1).max(64),
  owner: z.enum(OWNERS).nullable().optional(),
  nextStep: z.string().trim().max(200).nullable().optional(),
  nextStepAt: z.string().regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/).nullable().optional().or(z.literal('')),
});

export interface ParticipantSummary { total: number; byStatus: Record<ParticipantStatus, number>; activeClients: number; newLast7: number; pendingFollowUps: number }

export function summarize(list: Participant[], nowMs = Date.now()): ParticipantSummary {
  const byStatus = Object.fromEntries(PARTICIPANT_STATUS.map(([k]) => [k, 0])) as Record<ParticipantStatus, number>;
  for (const p of list) byStatus[p.status] = (byStatus[p.status] ?? 0) + 1;
  return {
    total: list.length,
    byStatus,
    activeClients: byStatus.cliente_ativo,
    newLast7: list.filter((p) => nowMs - Date.parse(p.createdAt) <= 7 * 864e5).length,
    pendingFollowUps: list.filter((p) => p.nextStepAt && Date.parse(p.nextStepAt) <= nowMs && !['encerrado', 'nao_seguiu'].includes(p.status)).length,
  };
}

/** Busca e filtro usados no painel (servidor) e na demonstração. */
export function filterParticipants(list: Participant[], f: { q?: string; status?: string; owner?: string }) {
  const q = f.q?.trim().toLowerCase();
  return list.filter((p) => (!f.status || p.status === f.status) && (!f.owner || p.owner === f.owner)
    && (!q || [p.name, p.email, p.tiktok ?? '', p.whatsapp ?? '', p.plan ?? '', p.cohort ?? ''].some((x) => x.toLowerCase().includes(q))));
}

/** Oferta do site → interesse pré-marcado no cadastro (link "Tenho interesse"). */
export const OFFER_TO_INTEREST: Record<string, string> = { mentoria: 'mentoria', consultoria: 'consultoria', 'sessao-zero': 'consultoria', 'ebook-rota': 'materiais', 'semana-vitrine': 'semana_vitrine' };
