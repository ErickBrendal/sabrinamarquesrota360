'use server';
// Ações do CRM de participantes. Só administradores (ADMIN_EMAILS). Auditoria sem dados pessoais.
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { requireStaff } from '../supabase/server';
import { getRepo } from '../data';
import { getParticipants } from '../participants/repo';
import { ActivateSchema, PatchSchema, StatusSchema } from '../participants/types';

type Result = { ok: true } | { ok: false; error: string };
const denied: Result = { ok: false, error: 'não autorizado' };
const first = (e: z.ZodError) => e.issues[0]?.message ?? 'dados inválidos';
const refresh = (id?: string) => { revalidatePath('/admin'); if (id) revalidatePath(`/admin/participantes/${id}`); };

export async function setParticipantStatus(input: unknown): Promise<Result> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = StatusSchema.safeParse(input); if (!p.success) return { ok: false, error: first(p.error) };
  const repo = getParticipants();
  if (!(await repo.get(p.data.id))) return { ok: false, error: 'participante não encontrado' };
  await repo.setStatus(p.data.id, p.data.status, p.data.reason || null, st.name);
  await getRepo().audit(st.id, 'participant.status', 'participant', p.data.id, { status: p.data.status });
  refresh(p.data.id); return { ok: true };
}

export async function activateParticipant(input: unknown): Promise<Result> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = ActivateSchema.safeParse(input); if (!p.success) return { ok: false, error: first(p.error) };
  const repo = getParticipants();
  if (!(await repo.get(p.data.id))) return { ok: false, error: 'participante não encontrado' };
  await repo.activate(p.data.id, { plan: p.data.plan, cohort: p.data.cohort || null, startDate: p.data.startDate, endDate: p.data.endDate || null }, st.name);
  await getRepo().audit(st.id, 'participant.activate', 'participant', p.data.id);
  refresh(p.data.id); return { ok: true };
}

export async function patchParticipant(input: unknown): Promise<Result> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = PatchSchema.safeParse(input); if (!p.success) return { ok: false, error: first(p.error) };
  const { id, ...rest } = p.data;
  await getParticipants().patch(id, { ...rest, nextStepAt: rest.nextStepAt === '' ? null : rest.nextStepAt });
  refresh(id); return { ok: true };
}

const Note = z.object({ id: z.string().min(1).max(64), kind: z.enum(['nota', 'contato']), text: z.string().trim().min(2).max(1000) });
export async function addParticipantNote(input: unknown): Promise<Result> {
  const st = await requireStaff('admin'); if (!st) return denied;
  const p = Note.safeParse(input); if (!p.success) return { ok: false, error: 'escreva a nota (até 1000 caracteres)' };
  await getParticipants().addActivity({ participantId: p.data.id, kind: p.data.kind, text: p.data.text, actor: st.name });
  refresh(p.data.id); return { ok: true };
}

/** Exclusão definitiva (pedido da pessoa pela LGPD). Exige digitar EXCLUIR. */
export async function deleteParticipant(id: string, confirm: string): Promise<Result> {
  const st = await requireStaff('admin'); if (!st) return denied;
  if (confirm !== 'EXCLUIR') return { ok: false, error: 'digite EXCLUIR para confirmar' };
  await getParticipants().remove(id);
  await getRepo().audit(st.id, 'participant.delete', 'participant', id);
  revalidatePath('/admin'); return { ok: true };
}
