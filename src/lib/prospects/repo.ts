import 'server-only';
import { randomUUID } from 'node:crypto';
import { flags } from '../env';
import { createAdminClient } from '../supabase/admin';
import type { Prospect, ProspectInput, ProspectPatch } from './types';

export interface ProspectRepo {
  list(): Promise<Prospect[]>;
  create(p: ProspectInput): Promise<{ id: string; created: boolean }>;
  importMany(rows: { tiktok: string; displayName: string | null }[], source: string): Promise<{ added: number; skipped: number }>;
  patch(p: ProspectPatch): Promise<void>;
  remove(id: string): Promise<void>;
}
const now = () => new Date().toISOString();
const g = globalThis as unknown as { __rotaProspects?: Prospect[] };
const mem = () => (g.__rotaProspects ??= []);
const clean = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;

export function memoryProspects(): ProspectRepo {
  return {
    async list() { return [...mem()]; },
    async create(p) {
      const ex = mem().find((x) => x.tiktok === p.tiktok); if (ex) return { id: ex.id, created: false };
      const row: Prospect = { id: randomUUID(), createdAt: now(), updatedAt: now(), tiktok: p.tiktok, displayName: p.displayName ?? null, source: p.source, stage: p.stage, temperature: p.temperature, owner: p.owner ?? null, interest: p.interest ?? null, nextContactAt: p.nextContactAt ?? null, lastContactAt: null, notes: p.notes ?? null, lostReason: null };
      mem().unshift(row); return { id: row.id, created: true };
    },
    async importMany(rows, source) { let added = 0; for (const r of rows) { const res = await this.create({ tiktok: r.tiktok, displayName: r.displayName, source: source as ProspectInput['source'], stage: 'novo', temperature: 'morno', interest: null, notes: null, nextContactAt: null }); if (res.created) added++; } return { added, skipped: rows.length - added }; },
    async patch({ id, ...p }) { const x = mem().find((y) => y.id === id); if (x) Object.assign(x, clean(p), { updatedAt: now() }); },
    async remove(id) { g.__rotaProspects = mem().filter((x) => x.id !== id); },
  };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const fromRow = (r: any): Prospect => ({ id: r.id, createdAt: r.created_at, updatedAt: r.updated_at, tiktok: r.tiktok, displayName: r.display_name, source: r.source, stage: r.stage, temperature: r.temperature, owner: r.owner, interest: r.interest, nextContactAt: r.next_contact_at, lastContactAt: r.last_contact_at, notes: r.notes, lostReason: r.lost_reason });
const toRow = (p: Partial<ProspectPatch & ProspectInput>) => clean({ display_name: p.displayName, source: p.source, stage: p.stage, temperature: p.temperature, owner: p.owner, interest: p.interest, next_contact_at: p.nextContactAt, last_contact_at: (p as ProspectPatch).lastContactAt, notes: p.notes, lost_reason: (p as ProspectPatch).lostReason });

export function supabaseProspects(): ProspectRepo {
  const db = createAdminClient();
  return {
    async list() { const { data, error } = await db.from('prospects').select('*').order('created_at', { ascending: false }).limit(2000); if (error) throw error; return (data ?? []).map(fromRow); },
    async create(p) {
      const { data, error } = await db.from('prospects').upsert({ tiktok: p.tiktok, ...toRow(p) }, { onConflict: 'tiktok', ignoreDuplicates: true }).select('id');
      if (error) throw error;
      if (data?.length) return { id: data[0].id, created: true };
      const { data: ex } = await db.from('prospects').select('id').eq('tiktok', p.tiktok).single();
      return { id: ex?.id ?? '', created: false };
    },
    async importMany(rows, source) {
      if (!rows.length) return { added: 0, skipped: 0 };
      const { data, error } = await db.from('prospects').upsert(rows.map((r) => ({ tiktok: r.tiktok, display_name: r.displayName, source })), { onConflict: 'tiktok', ignoreDuplicates: true }).select('id');
      if (error) throw error;
      return { added: data?.length ?? 0, skipped: rows.length - (data?.length ?? 0) };
    },
    async patch({ id, ...p }) { const { error } = await db.from('prospects').update({ ...toRow(p), updated_at: now() }).eq('id', id); if (error) throw error; },
    async remove(id) { const { error } = await db.from('prospects').delete().eq('id', id); if (error) throw error; },
  };
}

let cached: ProspectRepo | null = null;
export function getProspects(): ProspectRepo {
  if (cached) return cached;
  if (!flags.supabase && process.env.NODE_ENV === 'production' && process.env.ALLOW_MEMORY_DB !== '1') throw new Error('Supabase não configurado');
  cached = flags.supabase ? supabaseProspects() : memoryProspects();
  return cached;
}
