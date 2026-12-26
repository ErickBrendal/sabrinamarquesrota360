import type { Answers, EngineResult } from '../rota/types';
import type { Diagnostico } from '../ai/schema';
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
  engine: EngineResult;
  diagnostico: Diagnostico | null; // null no fluxo protegido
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
  status: 'novo' | 'contatado' | 'em_conversa' | 'fechado' | 'descartado';
  notes: string | null;
  createdAt: string;
  primaryRoute?: string | null;
}

export interface RadarSourceRow { id: string; titulo: string; url: string; kbId: string | null; lastHash: string | null; lastStatus: number | null; lastCheckedAt: string | null; lastChangedAt: string | null }
export interface RadarEventRow { id: number; sourceId: string; detectedAt: string; kind: 'changed' | 'error' | 'first_seen'; excerpt: string | null; reviewStatus: 'pendente' | 'revisado' | 'ignorado'; reviewNote: string | null }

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
  createLead(id: string, token: string, l: { firstName: string; email: string | null; whatsapp: string | null; preferredChannel: 'email' | 'whatsapp'; interest: string | null; consentTextVersion: string }): Promise<boolean>;
  recordUsage(u: { model?: string; source: string; fallbackReason?: string; inputTokens?: number; outputTokens?: number; latencyMs: number }): Promise<void>;
  audit(actor: string, action: string, entity: string, entityId?: string, meta?: Record<string, unknown>): Promise<void>;
  // administração (chamadas só depois de checar perfil da equipe)
  adminListSessions(f: { status?: string; route?: string; limit?: number }): Promise<(SessionRow & { primaryRoute: string | null; source: string | null })[]>;
  adminGetSession(id: string): Promise<{ session: SessionRow; result: ResultRow | null } | null>;
  adminStats(): Promise<Stats>;
  adminListLeads(): Promise<LeadRow[]>;
  adminUpdateLead(id: string, status: LeadRow['status'], notes?: string): Promise<void>;
  listKb(): Promise<KbItem[]>;
  upsertKb(item: KbItem, actor: string): Promise<void>;
  listRadar(): Promise<{ sources: RadarSourceRow[]; events: RadarEventRow[] }>;
  upsertRadarSource(s: RadarSourceRow): Promise<void>;
  addRadarEvent(e: Omit<RadarEventRow, 'id' | 'detectedAt' | 'reviewStatus' | 'reviewNote'>): Promise<void>;
  reviewRadarEvent(id: number, status: RadarEventRow['reviewStatus'], note: string, actor: string): Promise<void>;
  getActiveMethodology(): Promise<unknown | null>;
  listMethodologies(): Promise<{ version: string; status: string; createdAt: string; publishedAt: string | null }[]>;
  saveMethodologyDraft(version: string, content: unknown, actor: string): Promise<void>;
  publishMethodology(version: string, actor: string): Promise<void>;
  saveTikTok(id: string, token: string, c: { openId: string; scopes: string[]; accessTokenEnc: string; refreshTokenEnc: string | null; expiresAt: string; stats: unknown }): Promise<boolean>;
  getTikTokStats(id: string, token: string): Promise<unknown | null>;
  getCommercial(): Promise<Record<string, unknown>>;
  setCommercial(key: string, value: unknown, actor: string): Promise<void>;
}
