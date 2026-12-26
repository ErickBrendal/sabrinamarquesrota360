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
import { parseMethodology } from '../methodology/schema';
import { runEngine } from '../rota/engine';
import { ROUTES } from '../rota/types';
import { runRadar } from '../radar/check';
import { TEST_PROFILES_FOR_PREVIEW } from '../methodology/preview';

type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string; errors?: string[] };
const denied: Result = { ok: false, error: 'não autorizado' };

export async function devLogin(token: string): Promise<Result> {
  if (!flags.devAdmin) return { ok: false, error: 'indisponível' };
  if (!rateLimit('devlogin', 5, 15 * 60 * 1000).ok) return { ok: false, error: 'muitas tentativas' };
  if (!token || !safeEqualHex(hashToken(token), hashToken(env.adminDevToken))) return { ok: false, error: 'token inválido' };
  (await cookies()).set('rota_admin_dev', token, { httpOnly: true, sameSite: 'strict', path: '/', maxAge: 8 * 3600 });
  return { ok: true };
}

const LeadStatus = z.enum(['novo', 'contatado', 'em_conversa', 'fechado', 'descartado']);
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
  const r = await runRadar(getRepo());
  revalidatePath('/admin');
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
