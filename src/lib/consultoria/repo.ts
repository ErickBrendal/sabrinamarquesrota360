import 'server-only';
import { randomUUID, randomInt } from 'node:crypto';
import { flags } from '../env';
import { createAdminClient } from '../supabase/admin';
import type { AnaliseAnswers, AnaliseSummary } from '../analise/questions';
import { DEFAULT_TIERS, EBOOK, type AiDraft, type AnaliseStatus, type EbookOrder, type MentorshipTier, type OrderStatus, type PixConfig, type ProfileAnalysis } from './types';

// Repositório da consultoria: análises de perfil, pedidos do e-book, catálogo de mentorias e configuração do Pix.
export interface NewAnalysis { name: string; email: string; whatsapp: string | null; tiktok: string | null; message: string | null; answers: AnaliseAnswers; summary: AnaliseSummary; consentVersion: string; promoConsent: boolean }
export interface ConsultoriaRepo {
  createAnalysis(a: NewAnalysis): Promise<string>;
  listAnalyses(): Promise<ProfileAnalysis[]>;
  getAnalysis(id: string): Promise<ProfileAnalysis | null>;
  patchAnalysis(id: string, p: { status?: AnaliseStatus; owner?: string | null; notes?: string | null; aiDraft?: AiDraft; aiModel?: string }): Promise<void>;
  deleteAnalysis(id: string): Promise<void>;
  createOrder(o: { name: string; email: string; whatsapp: string | null; amount: number; consentVersion: string }): Promise<EbookOrder>;
  getOrderByCode(code: string): Promise<EbookOrder | null>;
  listOrders(): Promise<EbookOrder[]>;
  setOrderStatus(id: string, status: OrderStatus, notes?: string | null): Promise<void>;
  listTiers(): Promise<MentorshipTier[]>;
  saveTier(t: MentorshipTier): Promise<void>;
  getPix(): Promise<PixConfig | null>;
  setPix(p: PixConfig): Promise<void>;
  getEbookPrice(): Promise<number>;
  setEbookPrice(v: number): Promise<void>;
}

const now = () => new Date().toISOString();
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newOrderCode = () => 'ROTA' + Array.from({ length: 6 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('');

// ---------- memória ----------
interface Mem { analyses: ProfileAnalysis[]; orders: EbookOrder[]; tiers: MentorshipTier[]; config: Record<string, unknown> }
const g = globalThis as unknown as { __rotaConsultoria?: Mem };
const mem = (): Mem => (g.__rotaConsultoria ??= { analyses: [], orders: [], tiers: DEFAULT_TIERS.map((t) => ({ ...t })), config: {} });

export function memoryConsultoria(): ConsultoriaRepo {
  // Lê o estado global a cada acesso (testes e recarga de módulo em desenvolvimento podem trocá-lo).
  const s = new Proxy({} as Mem, { get: (_t, k) => mem()[k as keyof Mem], set: (_t, k, v) => { (mem() as unknown as Record<string | symbol, unknown>)[k] = v; return true; } });
  return {
    async createAnalysis(a) { const id = randomUUID(); s.analyses.unshift({ id, createdAt: now(), updatedAt: now(), name: a.name, email: a.email, whatsapp: a.whatsapp, tiktok: a.tiktok, message: a.message, answers: a.answers, summary: a.summary, status: 'nova', owner: null, notes: null, aiDraft: null, aiModel: null, promoConsent: a.promoConsent }); return id; },
    async listAnalyses() { return [...s.analyses]; },
    async getAnalysis(id) { return s.analyses.find((x) => x.id === id) ?? null; },
    async patchAnalysis(id, p) { const x = s.analyses.find((y) => y.id === id); if (x) Object.assign(x, Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)), { updatedAt: now() }); },
    async deleteAnalysis(id) { s.analyses = s.analyses.filter((x) => x.id !== id); },
    async createOrder(o) { const order: EbookOrder = { id: randomUUID(), code: newOrderCode(), createdAt: now(), name: o.name, email: o.email, whatsapp: o.whatsapp, amount: o.amount, status: 'aguardando_pagamento', paidAt: null, sentAt: null, notes: null }; s.orders.unshift(order); return order; },
    async getOrderByCode(code) { return s.orders.find((x) => x.code === code) ?? null; },
    async listOrders() { return [...s.orders]; },
    async setOrderStatus(id, status, notes) { const x = s.orders.find((y) => y.id === id); if (!x) return; x.status = status; if (status === 'pago' && !x.paidAt) x.paidAt = now(); if (status === 'enviado') { x.sentAt = now(); x.paidAt ??= now(); } if (notes !== undefined) x.notes = notes; },
    async listTiers() { return [...s.tiers].sort((a, b) => a.level - b.level); },
    async saveTier(t) { const i = s.tiers.findIndex((x) => x.id === t.id); if (i >= 0) s.tiers[i] = t; else s.tiers.push(t); },
    async getPix() { return (s.config.pix as PixConfig) ?? null; },
    async setPix(p) { s.config.pix = p; },
    async getEbookPrice() { return (s.config.ebook_price as number) ?? EBOOK.defaultPrice; },
    async setEbookPrice(v) { s.config.ebook_price = v; },
  };
}

// ---------- Supabase ----------
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
const toA = (r: Row): ProfileAnalysis => ({ id: r.id, createdAt: r.created_at, updatedAt: r.updated_at, name: r.name, email: r.email, whatsapp: r.whatsapp, tiktok: r.tiktok, message: r.message, answers: r.answers, summary: r.summary, status: r.status, owner: r.owner, notes: r.notes, aiDraft: r.ai_draft, aiModel: r.ai_model, promoConsent: !!r.promo_consent });
const toO = (r: Row): EbookOrder => ({ id: r.id, code: r.code, createdAt: r.created_at, name: r.name, email: r.email, whatsapp: r.whatsapp, amount: Number(r.amount), status: r.status, paidAt: r.paid_at, sentAt: r.sent_at, notes: r.notes });
const toT = (r: Row): MentorshipTier => ({ id: r.id, name: r.name, level: r.level, difficulty: r.difficulty, magnitude: r.magnitude, description: r.description, deliverables: r.deliverables ?? [], meetings: r.meetings, durationWeeks: r.duration_weeks, hours: Number(r.hours), hourlyRef: r.hourly_ref, finalPrice: r.final_price === null ? null : Number(r.final_price), active: !!r.active });
const isUuid = (x: string) => /^[0-9a-f-]{36}$/.test(x);

export function supabaseConsultoria(): ConsultoriaRepo {
  const db = createAdminClient();
  const must = <T extends { error: unknown }>(r: T) => { if (r.error) throw new Error('Falha no banco de dados'); return r; };
  const getCfg = async (key: string) => { const { data } = await db.from('commercial_config').select('value').eq('key', key).maybeSingle(); return data?.value ?? null; };
  const setCfg = async (key: string, value: unknown) => { must(await db.from('commercial_config').upsert({ key, value, updated_at: now() })); };
  return {
    async createAnalysis(a) {
      const { data } = must(await db.from('profile_analyses').insert({ name: a.name, email: a.email, whatsapp: a.whatsapp, tiktok: a.tiktok, message: a.message, answers: a.answers, summary: a.summary, consent_version: a.consentVersion, promo_consent: a.promoConsent }).select('id').single());
      return data!.id;
    },
    async listAnalyses() { const { data } = must(await db.from('profile_analyses').select('*').order('created_at', { ascending: false }).limit(1000)); return (data ?? []).map(toA); },
    async getAnalysis(id) { if (!isUuid(id)) return null; const { data } = await db.from('profile_analyses').select('*').eq('id', id).maybeSingle(); return data ? toA(data) : null; },
    async patchAnalysis(id, p) {
      const upd: Row = { updated_at: now() };
      if (p.status !== undefined) upd.status = p.status; if (p.owner !== undefined) upd.owner = p.owner; if (p.notes !== undefined) upd.notes = p.notes;
      if (p.aiDraft !== undefined) upd.ai_draft = p.aiDraft; if (p.aiModel !== undefined) upd.ai_model = p.aiModel;
      must(await db.from('profile_analyses').update(upd).eq('id', id));
    },
    async deleteAnalysis(id) { must(await db.from('profile_analyses').delete().eq('id', id)); },
    async createOrder(o) {
      for (let i = 0; i < 4; i++) {
        const r = await db.from('ebook_orders').insert({ code: newOrderCode(), name: o.name, email: o.email, whatsapp: o.whatsapp, amount: o.amount, consent_version: o.consentVersion }).select('*').single();
        if (!r.error) return toO(r.data);
      }
      throw new Error('Falha ao criar pedido');
    },
    async getOrderByCode(code) { const { data } = await db.from('ebook_orders').select('*').eq('code', code).maybeSingle(); return data ? toO(data) : null; },
    async listOrders() { const { data } = must(await db.from('ebook_orders').select('*').order('created_at', { ascending: false }).limit(1000)); return (data ?? []).map(toO); },
    async setOrderStatus(id, status, notes) {
      const upd: Row = { status };
      if (status === 'pago') upd.paid_at = now(); if (status === 'enviado') upd.sent_at = now(); if (notes !== undefined) upd.notes = notes;
      must(await db.from('ebook_orders').update(upd).eq('id', id));
      if (status === 'enviado') await db.from('ebook_orders').update({ paid_at: now() }).eq('id', id).is('paid_at', null);
    },
    async listTiers() {
      const { data } = await db.from('mentorship_tiers').select('*').order('level');
      return data && data.length ? data.map(toT) : DEFAULT_TIERS.map((t) => ({ ...t }));
    },
    async saveTier(t) {
      must(await db.from('mentorship_tiers').upsert({ id: t.id, name: t.name, level: t.level, difficulty: t.difficulty, magnitude: t.magnitude, description: t.description, deliverables: t.deliverables, meetings: t.meetings, duration_weeks: t.durationWeeks, hours: t.hours, hourly_ref: t.hourlyRef, final_price: t.finalPrice, active: t.active, updated_at: now() }));
    },
    async getPix() { return (await getCfg('pix')) as PixConfig | null; },
    async setPix(p) { await setCfg('pix', p); },
    async getEbookPrice() { const v = await getCfg('ebook_price'); return typeof v === 'number' ? v : EBOOK.defaultPrice; },
    async setEbookPrice(v) { await setCfg('ebook_price', v); },
  };
}

let cached: ConsultoriaRepo | null = null;
export function getConsultoria(): ConsultoriaRepo {
  if (cached) return cached;
  if (!flags.supabase && process.env.NODE_ENV === 'production' && process.env.ALLOW_MEMORY_DB !== '1') throw new Error('Supabase não configurado');
  cached = flags.supabase ? supabaseConsultoria() : memoryConsultoria();
  return cached;
}
