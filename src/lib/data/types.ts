import type { Answers, EngineResult } from '../rota/types';
import type { EngineResultV2 } from '../rota/v2/types';
import type { Diagnostico } from '../ai/schema';
import type { Interpretacao } from '../ai/v2/schema';
import type { KbItem } from '../kb/seed';

export interface SessionRow {
  id: string;
  status: 'started' | 'completed' | 'abandoned' | 'deleted';
  methodologyVersion: string;
  answers: Answers;
  lastQuestion: string | null;
  answeredCount: number;
  protectedFlow: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface ResultRow {
  id: string;
  sessionId: string;
  methodologyVersion: string;
  agentVersion: string;
  engine: EngineResult | EngineResultV2; // v1 preservado para diagnósticos antigos
  diagnostico: Diagnostico | Interpretacao | null; // null no fluxo protegido
  source: 'ia' | 'fallback' | 'protegido';
  fallbackReason: string | null;
  createdAt: string;
}

export interface LeadRow {
  id: string;
  sessionId: string | null;
  firstName: string;
  email: string | null;
  whatsapp: string | null;
  preferredChannel: 'email' | 'whatsapp' | null;
  interest: string | null;
  status: LeadStatus;
  notes: string | null;
  createdAt: string;
  primaryRoute?: string | null;
  need?: string | null;
  origin?: string | null;
  routeInterest?: string | null;
  maturity?: string | null;
  owner?: string | null;
  nextStep?: string | null;
  nextStepAt?: string | null;
  lostReason?: string | null;
  shareDiagnosis?: boolean;
  promoConsent?: boolean;
}

/** Pipeline v2 do ROTA CRM. Valores v1 continuam válidos e são exibidos pelo equivalente. */
export const PIPELINE = [
  ['contato_solicitado', 'Contato solicitado'], ['em_qualificacao', 'Em qualificação'], ['atendimento_agendado', 'Atendimento agendado'],
  ['atendimento_realizado', 'Atendimento realizado'], ['proposta_apresentada', 'Proposta apresentada'], ['contratacao_confirmada', 'Contratação confirmada'],
  ['nao_convertido', 'Não convertido'], ['acompanhamento', 'Acompanhamento autorizado'],
] as const;
export type PipelineStatus = (typeof PIPELINE)[number][0];
export type LegacyLeadStatus = 'novo' | 'contatado' | 'em_conversa' | 'fechado' | 'descartado';
export type LeadStatus = PipelineStatus | LegacyLeadStatus;
export const LEGACY_TO_PIPELINE: Record<LegacyLeadStatus, PipelineStatus> = {
  novo: 'contato_solicitado', contatado: 'em_qualificacao', em_conversa: 'atendimento_agendado', fechado: 'contratacao_confirmada', descartado: 'nao_convertido',
};
export const pipelineOf = (s: LeadStatus): PipelineStatus => (s in LEGACY_TO_PIPELINE ? LEGACY_TO_PIPELINE[s as LegacyLeadStatus] : (s as PipelineStatus));

export interface LeadActivity { id: number; leadId: string; kind: 'nota' | 'contato' | 'tarefa' | 'status'; text: string; dueAt: string | null; done: boolean; actor: string; createdAt: string }

export const EVENT_NAMES = [
  'landing_view', 'diagnostic_started', 'diagnostic_step_viewed', 'diagnostic_step_completed', 'diagnostic_completed',
  'result_viewed', 'result_shared', 'mission_started', 'mission_completed', 'weekly_checkin_completed', 'contact_requested',
  'lead_qualified', 'meeting_scheduled', 'meeting_attended', 'proposal_sent', 'mentorship_purchased',
] as const;
export type EventName = (typeof EVENT_NAMES)[number];
export interface EventRow {
  id?: number; at: string; name: EventName; journeyId: string; sessionId: string | null; methodologyVersion: string | null;
  source: string | null; device: 'mobile' | 'tablet' | 'desktop' | 'tiktok_inapp' | 'desconhecido'; block: number | null; route: string | null;
  variant: string | null; fallback: boolean | null; durationMs: number | null; isDemo: boolean; props: Record<string, string | number | boolean>;
}

export interface CheckinRow { id: number; createdAt: string; executed: string; difficulty: string | null; availabilityChange: string | null; observed: string | null; nextStep: string | null; quadro: Record<string, number> }
export interface MissionRow { missionId: string; status: 'iniciada' | 'concluida'; updatedAt: string }

export type RadarWorkflow = 'identificado' | 'em_analise' | 'revisado' | 'aprovado' | 'publicado' | 'aplicado' | 'descartado';

export interface RadarSourceRow { id: string; titulo: string; url: string; kbId: string | null; lastHash: string | null; lastStatus: number | null; lastCheckedAt: string | null; lastChangedAt: string | null; lastText?: string | null }
export interface RadarEventRow {
  id: number; sourceId: string; detectedAt: string; kind: 'changed' | 'error' | 'first_seen'; excerpt: string | null; reviewStatus: 'pendente' | 'revisado' | 'ignorado'; reviewNote: string | null;
  workflow?: RadarWorkflow; region?: string | null; summary?: string | null; changeDetected?: string | null; routesImpacted?: string[]; productsImpacted?: string[];
  owner?: string | null; publishedAt?: string | null; effectiveAt?: string | null; version?: number;
}

export interface Stats {
  started: number; completed: number; completionRate: number;
  byRoute: Record<string, number>;
  topNiches: { name: string; n: number }[];
  topChallenges: { name: string; n: number }[];
  abandonByQuestion: { question: string; n: number }[];
  leads: number; fallbackRate: number;
  tokens: { input: number; output: number };
}

export interface Repo {
  kind: 'supabase' | 'memory';
  createSession(i: { methodologyVersion: string; consentTextVersion: string }): Promise<{ id: string; token: string }>;
  getSession(id: string, token: string): Promise<SessionRow | null>;
  saveAnswers(id: string, token: string, p: { answers: Answers; lastQuestion: string | null; answeredCount: number; protectedFlow: boolean }): Promise<boolean>;
  saveResult(id: string, token: string, r: Omit<ResultRow, 'id' | 'sessionId' | 'createdAt'>): Promise<string | null>;
  getResult(id: string, token: string): Promise<ResultRow | null>;
  deleteSession(id: string, token: string): Promise<boolean>;
  createLead(id: string, token: string, l: { firstName: string; email: string | null; whatsapp: string | null; preferredChannel: 'email' | 'whatsapp'; interest: string | null; consentTextVersion: string; need?: string | null; origin?: string | null; routeInterest?: string | null; maturity?: string | null; shareDiagnosis?: boolean; promoConsent?: boolean }): Promise<boolean>;
  recordUsage(u: { model?: string; source: string; fallbackReason?: string; inputTokens?: number; outputTokens?: number; latencyMs: number; agentVersion?: string; costUsd?: number | null }): Promise<void>;
  countAiCalls(sinceIso: string, source?: string): Promise<number>;
  listUsage(f: { from?: string; to?: string }): Promise<{ at: string; source: string; costUsd?: number | null; latencyMs?: number; fallbackReason?: string | null }[]>;
  trackEvent(e: Omit<EventRow, 'id' | 'at'>): Promise<void>;
  listEvents(f: { from?: string; to?: string; includeDemo?: boolean }): Promise<EventRow[]>;
  setMission(id: string, token: string, missionId: string, status: MissionRow['status']): Promise<boolean>;
  listMissions(id: string, token: string): Promise<MissionRow[] | null>;
  addCheckin(id: string, token: string, c: Omit<CheckinRow, 'id' | 'createdAt'>): Promise<boolean>;
  listCheckins(id: string, token: string): Promise<CheckinRow[] | null>;
  audit(actor: string, action: string, entity: string, entityId?: string, meta?: Record<string, unknown>): Promise<void>;
  // administração (chamadas só depois de checar perfil da equipe)
  adminListSessions(f: { status?: string; route?: string; limit?: number }): Promise<(SessionRow & { primaryRoute: string | null; source: string | null })[]>;
  adminGetSession(id: string): Promise<{ session: SessionRow; result: ResultRow | null } | null>;
  adminStats(): Promise<Stats>;
  adminListLeads(): Promise<LeadRow[]>;
  adminUpdateLead(id: string, status: LeadRow['status'], notes?: string): Promise<void>;
  adminPatchLead(id: string, p: { status?: LeadStatus; owner?: string | null; nextStep?: string | null; nextStepAt?: string | null; lostReason?: string | null; need?: string | null }): Promise<void>;
  addLeadActivity(a: Omit<LeadActivity, 'id' | 'createdAt' | 'done'> & { done?: boolean }): Promise<void>;
  listLeadActivities(leadId: string): Promise<LeadActivity[]>;
  adminGetLead(id: string): Promise<{ lead: LeadRow; result: ResultRow | null } | null>;
  listKb(): Promise<KbItem[]>;
  upsertKb(item: KbItem, actor: string): Promise<void>;
  listRadar(): Promise<{ sources: RadarSourceRow[]; events: RadarEventRow[] }>;
  upsertRadarSource(s: RadarSourceRow): Promise<void>;
  addRadarEvent(e: Omit<RadarEventRow, 'id' | 'detectedAt' | 'reviewStatus' | 'reviewNote'>): Promise<number | void>;
  reviewRadarEvent(id: number, status: RadarEventRow['reviewStatus'], note: string, actor: string): Promise<void>;
  patchRadarEvent(id: number, p: Partial<Pick<RadarEventRow, 'workflow' | 'summary' | 'changeDetected' | 'routesImpacted' | 'productsImpacted' | 'region' | 'publishedAt' | 'effectiveAt' | 'reviewNote'>>, actor: string): Promise<void>;
  listKbVersions(id: string): Promise<{ versao: number; snapshot: KbItem; changedAt: string }[]>;
  getActiveMethodology(): Promise<unknown | null>;
  listMethodologies(): Promise<{ version: string; status: string; createdAt: string; publishedAt: string | null }[]>;
  saveMethodologyDraft(version: string, content: unknown, actor: string): Promise<void>;
  publishMethodology(version: string, actor: string): Promise<void>;
  saveTikTok(id: string, token: string, c: { openId: string; scopes: string[]; accessTokenEnc: string; refreshTokenEnc: string | null; expiresAt: string; stats: unknown }): Promise<boolean>;
  getTikTokStats(id: string, token: string): Promise<unknown | null>;
  getCommercial(): Promise<Record<string, unknown>>;
  setCommercial(key: string, value: unknown, actor: string): Promise<void>;
}
