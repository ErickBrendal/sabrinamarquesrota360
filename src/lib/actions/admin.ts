'use server';
// Server actions do painel (padrão EBL OS: mutações em src/lib/actions/<dominio>.ts).
// Toda ação confere o papel da equipe no servidor e registra auditoria sem dados pessoais.
import { z } from 'zod';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getRepo } from '../data';
import { requireStaff } from '../supabase/server';
import { env, flags } from '../env';
import { hashToken, safeEqualHex } from '../security/token';
import { rateLimit } from '../security/ratelimit';
import { parseMethodology, parseMethodologyV2 } from '../methodology/schema';
import { runEngineV2 } from '../rota/v2/engine';
import { runEngine } from '../rota/engine';
import { ROUTES } from '../rota/types';
import { runRadar } from '../radar/check';
import { summarizeGuidelineChange } from '../ai/consultoria';
import { TEST_PROFILES_FOR_PREVIEW, TEST_PROFILES_V2_PREVIEW } from '../methodology/preview';

type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string; errors?: string[] };
const denied: Result = { ok: false, error: 'não autorizado' };

export async function devLogin(token: string): Promise<Result> {
  if (!flags.devAdmin) return { ok: false, error: 'indisponível' };
  if (!rateLimit('devlogin', 5, 15 * 60 * 1000).ok) return { ok: false, error: 'muitas tentativas' };
  if (!token || !safeEqualHex(hashToken(token), hashToken(env.adminDevToken))) return { ok: false, error: 'token inválido' };
  (await cookies()).set('rota_admin_dev', token, { httpOnly: true, sameSite: 'strict', path: '/', maxAge: 8 * 3600 });
  return { ok: true };
}

const LeadStatus = z.enum(['novo', 'contatado', 'em_conversa', 'fechado', 'descartado', 'contato_solicitado', 'em_qualificacao', 'atendimento_agendado', 'atendimento_realizado', 'proposta_apresentada', 'contratacao_confirmada', 'nao_convertido', 'acompanhamento']);
export async function updateLeadStatus(id: string, status: string, notes?: string): Promise<Result> {
  const st = await requireStaff('mentor'); if (!st) return denied;
  const s = LeadStatus.safeParse(status); if (!s.success) return { ok: false, error: 'status inválido' };
  await getRepo().adminUpdateLead(id, s.data, notes?.slice(0, 1000));
  await getRepo().audit(st.id, 'lead.update', 'lead', id, { status: s.data });
  revalidatePath('/admin');
  return { ok: true };
}

export async function reviewRadarEvent(id: number, status: 'revisado' | 'ignorado', note: string): Promise<Result> {
  const st = await requireStaff('mentor'); if (!st) return denied;
  if (!['revisado', 'ignorado'].includes(status)) return { ok: false, error: 'status inválido' };
  await getRepo().reviewRadarEvent(id, status, note.slice(0, 1000), st.id);
  await getRepo().audit(st.id, 'radar.review', 'radar_event', String(id), { status });
  revalidatePath('/admin');
  return { ok: true };
}

export async function runRadarNow(): Promise<Result<{ checked: number; changed: number; errors: number }>> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const r = await runRadar(getRepo(), { delayMs: 300, summarize: flags.ai ? summarizeGuidelineChange : undefined });
  revalidatePath('/admin'); revalidatePath('/diretrizes');
  return { ok: true, data: { checked: r.checked, changed: r.changed.length, errors: r.errors.length } };
}

const KbItem = z.object({
  id: z.string().regex(/^[a-z0-9-]{3,60}$/),
  categoria: z.enum(['metodologia', 'rotas', 'ebook', 'faq', 'diretrizes', 'live', 'shop', 'monetizacao', 'studio', 'ia', 'seguranca', 'comercial']),
  tipo: z.enum(['regra_oficial', 'recomendacao_rota', 'hipotese']),
  titulo: z.string().min(3).max(160), conteudo: z.string().min(10).max(4000), fonte: z.string().min(2).max(160),
  url: z.string().url().or(z.literal('')), data_publicacao: z.string().nullable(), data_verificacao: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  versao: z.string().default('1'), status: z.enum(['valido', 'revisar', 'expirado']), rotas: z.array(z.enum(ROUTES)),
}).refine((i) => i.tipo !== 'regra_oficial' || /^https:\/\/([a-z0-9-]+\.)*(tiktok\.com|tiktokshop\.com|tiktokglobalshop\.com)\//.test(i.url), { message: 'Regra oficial precisa de URL oficial do TikTok' });

export async function upsertKbItem(raw: unknown): Promise<Result> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = KbItem.safeParse(raw); if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? 'inválido' };
  await getRepo().upsertKb(p.data, st.id);
  await getRepo().audit(st.id, 'kb.upsert', 'kb_item', p.data.id);
  revalidatePath('/admin');
  return { ok: true };
}

export async function saveMethodologyDraft(raw: unknown): Promise<Result<{ perfil: string; principal?: string; score?: number; confianca: string }[]>> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p2 = parseMethodologyV2(raw);
  if (p2.ok) {
    const preview2 = TEST_PROFILES_V2_PREVIEW.map((p) => { const e = runEngineV2(p2.value, p.answers); return { perfil: p.name, principal: e.topAffinity ?? undefined, score: e.routes.find((r) => r.route === e.topAffinity)?.affinity ?? undefined, confianca: e.confidence }; });
    try { await getRepo().saveMethodologyDraft(p2.value.version, p2.value, st.id); } catch (e) { return { ok: false, error: (e as Error).message }; }
    await getRepo().audit(st.id, 'methodology.draft', 'methodology_version', p2.value.version);
    revalidatePath('/admin');
    return { ok: true, data: preview2 };
  }
  if ((raw as { schema?: number } | null)?.schema === 2 && !p2.ok) return { ok: false, error: 'Metodologia v2 inválida', errors: p2.errors };
  const parsed = parseMethodology(raw);
  if (!parsed.ok) return { ok: false, error: 'Metodologia inválida', errors: parsed.errors };
  const preview = TEST_PROFILES_FOR_PREVIEW.map((p) => { const e = runEngine(parsed.value, p.answers); return { perfil: p.name, principal: e.primary?.route, score: e.primary?.score, confianca: e.confidence }; });
  try { await getRepo().saveMethodologyDraft(parsed.value.version, parsed.value, st.id); } catch (e) { return { ok: false, error: (e as Error).message }; }
  await getRepo().audit(st.id, 'methodology.draft', 'methodology_version', parsed.value.version);
  revalidatePath('/admin');
  return { ok: true, data: preview };
}

export async function publishMethodology(version: string): Promise<Result> {
  const st = await requireStaff('admin'); if (!st) return denied;
  try { await getRepo().publishMethodology(version, st.id); } catch (e) { return { ok: false, error: (e as Error).message }; }
  await getRepo().audit(st.id, 'methodology.publish', 'methodology_version', version);
  revalidatePath('/admin');
  return { ok: true };
}

const Offer = z.object({
  id: z.string(), kind: z.enum(['servico', 'produto']), name: z.string().min(3).max(120), summary: z.string().max(400), includes: z.array(z.string().max(160)).max(12),
  price: z.number().positive().nullable(), available: z.boolean(), checkoutUrl: z.string().url().startsWith('https://').nullable(),
});
export async function saveOffers(raw: unknown): Promise<Result> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = z.array(Offer).max(20).safeParse(raw); if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? 'inválido' };
  await getRepo().setCommercial('offers', p.data, st.id);
  await getRepo().audit(st.id, 'commercial.update', 'commercial_config', 'offers');
  revalidatePath('/admin'); revalidatePath('/servicos'); revalidatePath('/produtos');
  return { ok: true };
}

// ---------- ROTA CRM ----------
const STAGE_EVENT: Record<string, 'lead_qualified' | 'meeting_scheduled' | 'meeting_attended' | 'proposal_sent' | 'mentorship_purchased'> = {
  em_qualificacao: 'lead_qualified', atendimento_agendado: 'meeting_scheduled', atendimento_realizado: 'meeting_attended',
  proposta_apresentada: 'proposal_sent', contratacao_confirmada: 'mentorship_purchased',
};
const Patch = z.object({
  status: z.enum(['contato_solicitado', 'em_qualificacao', 'atendimento_agendado', 'atendimento_realizado', 'proposta_apresentada', 'contratacao_confirmada', 'nao_convertido', 'acompanhamento']).optional(),
  owner: z.string().max(60).nullable().optional(),
  nextStep: z.string().trim().max(300).nullable().optional(),
  nextStepAt: z.string().datetime({ offset: true }).nullable().optional().or(z.literal('')),
  lostReason: z.enum(['sem_interesse', 'preco', 'momento', 'sem_resposta', 'nao_e_perfil', 'outro']).nullable().optional(),
  need: z.string().max(40).nullable().optional(),
});
export async function patchLead(id: string, raw: unknown): Promise<Result> {
  const st = await requireStaff('mentor'); if (!st) return denied;
  const p = Patch.safeParse(raw); if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? 'inválido' };
  const d = { ...p.data, nextStepAt: p.data.nextStepAt === '' ? null : p.data.nextStepAt };
  if (d.status === 'nao_convertido' && !d.lostReason) return { ok: false, error: 'Informe o motivo de perda' };
  const repo = getRepo();
  await repo.adminPatchLead(id, d);
  if (d.status) {
    await repo.addLeadActivity({ leadId: id, kind: 'status', text: `Status: ${d.status}${d.lostReason ? ` (${d.lostReason})` : ''}`, dueAt: null, actor: st.id });
    const ev = STAGE_EVENT[d.status];
    if (ev) await repo.trackEvent({ name: ev, journeyId: `lead:${id}`, sessionId: null, methodologyVersion: null, source: null, device: 'desconhecido', block: null, route: null, variant: null, fallback: null, durationMs: null, isDemo: flags.analyticsIsDemo, props: {} });
  }
  await repo.audit(st.id, 'lead.patch', 'lead', id, { status: d.status ?? null });
  revalidatePath('/admin'); revalidatePath(`/admin/leads/${id}`);
  return { ok: true };
}

const Activity = z.object({ kind: z.enum(['nota', 'contato', 'tarefa']), text: z.string().trim().min(2).max(1000), dueAt: z.string().datetime({ offset: true }).nullable().optional().or(z.literal('')) });
export async function addActivity(leadId: string, raw: unknown): Promise<Result> {
  const st = await requireStaff('mentor'); if (!st) return denied;
  const p = Activity.safeParse(raw); if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? 'inválido' };
  await getRepo().addLeadActivity({ leadId, kind: p.data.kind, text: p.data.text, dueAt: p.data.dueAt || null, actor: st.id });
  revalidatePath(`/admin/leads/${leadId}`);
  return { ok: true };
}

// ---------- Radar 360° editorial ----------
const RadarPatch = z.object({
  workflow: z.enum(['identificado', 'em_analise', 'revisado', 'aprovado', 'publicado', 'aplicado', 'descartado']).optional(),
  summary: z.string().trim().max(1200).optional(), changeDetected: z.string().trim().max(1000).optional(),
  routesImpacted: z.array(z.enum(ROUTES)).optional(), productsImpacted: z.array(z.enum(['live', 'shop', 'conteudo', 'monetizacao', 'ia', 'conta'])).optional(),
  region: z.string().max(10).optional(), publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(), effectiveAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  reviewNote: z.string().max(1000).optional(),
});
const ORDER = ['identificado', 'em_analise', 'revisado', 'aprovado', 'publicado', 'aplicado'];
export async function patchRadar(id: number, raw: unknown): Promise<Result> {
  const st = await requireStaff('mentor'); if (!st) return denied;
  const p = RadarPatch.safeParse(raw); if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? 'inválido' };
  // aprovar/publicar/aplicar exige admin: notícia não validada nunca muda regras sozinha
  if (p.data.workflow && ORDER.indexOf(p.data.workflow) >= ORDER.indexOf('aprovado') && st.role !== 'admin') return { ok: false, error: 'Somente admin aprova e publica' };
  if (p.data.workflow && ['aprovado', 'publicado', 'aplicado'].includes(p.data.workflow) && !p.data.summary) {
    const { events } = await getRepo().listRadar();
    if (!events.find((e) => e.id === id)?.summary) return { ok: false, error: 'Escreva o resumo da alteração antes de aprovar' };
  }
  if (p.data.workflow && ['publicado', 'aplicado'].includes(p.data.workflow)) {
    const { events } = await getRepo().listRadar();
    const cur = events.find((e) => e.id === id);
    const sum = p.data.summary ?? cur?.summary ?? '';
    if (/^\[Rascunho da IA/.test(sum)) return { ok: false, error: 'Revise o rascunho da IA e apague a marcação [Rascunho da IA] antes de publicar' };
    if (!cur?.publishedAt && p.data.publishedAt === undefined) p.data.publishedAt = new Date().toISOString().slice(0, 10);
  }
  await getRepo().patchRadarEvent(id, p.data, st.id);
  await getRepo().audit(st.id, 'radar.patch', 'radar_event', String(id), { workflow: p.data.workflow ?? null });
  revalidatePath('/admin'); revalidatePath('/diretrizes');
  return { ok: true };
}

export async function restoreKbVersion(id: string, versao: number): Promise<Result> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const v = (await getRepo().listKbVersions(id)).find((x) => x.versao === versao);
  if (!v) return { ok: false, error: 'Versão não encontrada' };
  await getRepo().upsertKb({ ...v.snapshot, id }, st.id); // rollback vira uma nova versão (histórico preservado)
  await getRepo().audit(st.id, 'kb.rollback', 'kb_item', id, { to: versao });
  revalidatePath('/admin');
  return { ok: true };
}
