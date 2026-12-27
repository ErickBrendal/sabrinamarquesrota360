'use server';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { requireStaff } from '../supabase/server';
import { getRepo } from '../data';
import { getConsultoria } from '../consultoria/repo';
import { draftAnalysis } from '../ai/consultoria';
import { ANALISE_STATUS, ORDER_STATUS, PixConfigSchema, TierPatchSchema } from '../consultoria/types';
import { OWNERS } from '../participants/types';

type R = { ok: true } | { ok: false; error: string };
const denied: R = { ok: false, error: 'não autorizado' };
const keys = <T extends readonly (readonly [string, string])[]>(a: T) => a.map(([k]) => k) as [T[number][0], ...T[number][0][]];

const AnPatch = z.object({ id: z.string().min(1).max(64), status: z.enum(keys(ANALISE_STATUS)).optional(), owner: z.enum(OWNERS).nullable().optional(), notes: z.string().max(4000).nullable().optional() });
export async function patchAnalysis(input: unknown): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = AnPatch.safeParse(input); if (!p.success) return { ok: false, error: 'dados inválidos' };
  const { id, ...rest } = p.data;
  await getConsultoria().patchAnalysis(id, rest);
  await getRepo().audit(st.id, 'analise.patch', 'profile_analysis', id, { status: rest.status });
  revalidatePath('/admin'); revalidatePath(`/admin/analises/${id}`); return { ok: true };
}

export async function generateAnalysisDraft(id: string): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const repo = getConsultoria(); const a = await repo.getAnalysis(id);
  if (!a) return { ok: false, error: 'análise não encontrada' };
  const t0 = Date.now(); const r = await draftAnalysis(a.answers, a.summary);
  await getRepo().recordUsage({ source: 'rascunho_analise', model: 'model' in r ? r.model : undefined, fallbackReason: 'error' in r ? 'erro_api' : undefined, latencyMs: Date.now() - t0 }).catch(() => undefined);
  if ('error' in r) return { ok: false, error: r.error };
  await repo.patchAnalysis(id, { aiDraft: r.draft, aiModel: r.model, ...(a.status === 'nova' ? { status: 'em_analise' as const } : {}) });
  await getRepo().audit(st.id, 'analise.ia', 'profile_analysis', id);
  revalidatePath(`/admin/analises/${id}`); return { ok: true };
}

export async function deleteAnalysis(id: string, confirm: string): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  if (confirm !== 'EXCLUIR') return { ok: false, error: 'digite EXCLUIR para confirmar' };
  await getConsultoria().deleteAnalysis(id); await getRepo().audit(st.id, 'analise.delete', 'profile_analysis', id);
  revalidatePath('/admin'); return { ok: true };
}

const OrdPatch = z.object({ id: z.string().min(1).max(64), status: z.enum(keys(ORDER_STATUS)), notes: z.string().max(500).optional() });
export async function setOrderStatus(input: unknown): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = OrdPatch.safeParse(input); if (!p.success) return { ok: false, error: 'dados inválidos' };
  await getConsultoria().setOrderStatus(p.data.id, p.data.status, p.data.notes);
  await getRepo().audit(st.id, 'ebook.status', 'ebook_order', p.data.id, { status: p.data.status });
  revalidatePath('/admin'); return { ok: true };
}

export async function saveTier(input: unknown): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = TierPatchSchema.safeParse(input); if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? 'dados inválidos' };
  const repo = getConsultoria(); const cur = (await repo.listTiers()).find((t) => t.id === p.data.id);
  if (!cur) return { ok: false, error: 'mentoria não encontrada' };
  await repo.saveTier({ ...cur, ...p.data });
  await getRepo().audit(st.id, 'mentoria.save', 'mentorship_tier', p.data.id, { finalPrice: p.data.finalPrice });
  revalidatePath('/admin'); return { ok: true };
}

export async function savePixConfig(input: unknown): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = PixConfigSchema.safeParse(input); if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? 'dados inválidos' };
  await getConsultoria().setPix(p.data); await getRepo().audit(st.id, 'pix.config', 'commercial_config', 'pix');
  revalidatePath('/admin'); return { ok: true };
}

export async function saveEbookPrice(value: number): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  if (!Number.isFinite(value) || value <= 0 || value > 1000) return { ok: false, error: 'valor inválido' };
  await getConsultoria().setEbookPrice(Math.round(value * 100) / 100); await getRepo().audit(st.id, 'ebook.price', 'commercial_config', 'ebook_price', { value });
  revalidatePath('/admin'); revalidatePath('/ebook'); return { ok: true };
}
