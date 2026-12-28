'use server';
import { revalidatePath } from 'next/cache';
import { requireStaff } from '../supabase/server';
import { getRepo } from '../data';
import { getProspects } from '../prospects/repo';
import { parseImport, PROSPECT_SOURCES, ProspectPatchSchema, ProspectSchema } from '../prospects/types';

type R = { ok: true; msg?: string } | { ok: false; error: string };
const denied: R = { ok: false, error: 'não autorizado' };
const done = () => { revalidatePath('/admin'); };

export async function addProspect(input: unknown): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = ProspectSchema.safeParse(input); if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? 'dados inválidos' };
  const r = await getProspects().create(p.data);
  await getRepo().audit(st.id, 'prospect.create', 'prospect', r.id);
  done(); return r.created ? { ok: true, msg: `@${p.data.tiktok} adicionado` } : { ok: false, error: `@${p.data.tiktok} já está na carteira` };
}

export async function importProspects(text: string, source: string): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  if (typeof text !== 'string' || text.length > 20000) return { ok: false, error: 'lista grande demais' };
  const src = PROSPECT_SOURCES.some(([k]) => k === source) ? source : 'tiktok_favoritos';
  const rows = parseImport(text).slice(0, 500);
  if (!rows.length) return { ok: false, error: 'nenhum @ encontrado na lista' };
  const r = await getProspects().importMany(rows, src);
  await getRepo().audit(st.id, 'prospect.import', 'prospect', undefined, { added: r.added, skipped: r.skipped });
  done(); return { ok: true, msg: `${r.added} adicionado(s)${r.skipped ? ` · ${r.skipped} já estavam na carteira` : ''}` };
}

export async function patchProspect(input: unknown): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = ProspectPatchSchema.safeParse(input); if (!p.success) return { ok: false, error: 'dados inválidos' };
  await getProspects().patch(p.data);
  await getRepo().audit(st.id, 'prospect.patch', 'prospect', p.data.id, { stage: p.data.stage });
  done(); return { ok: true };
}

export async function removeProspect(id: string): Promise<R> {
  const st = await requireStaff('admin'); if (!st) return denied;
  if (!/^[0-9a-f-]{36}$/.test(id)) return { ok: false, error: 'dados inválidos' };
  await getProspects().remove(id); await getRepo().audit(st.id, 'prospect.delete', 'prospect', id);
  done(); return { ok: true };
}
