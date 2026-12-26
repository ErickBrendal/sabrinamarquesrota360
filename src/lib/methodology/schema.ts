import { z } from 'zod';
import { DIMENSIONS, ROUTES } from '../rota/types';
import type { Methodology } from '../rota/types';
import type { MethodologyV2 } from '../rota/v2/types';

// Validação de uma nova versão da metodologia criada no painel (HU11).
const option = z.object({ value: z.string().min(1).max(40), label: z.string().min(1).max(120), unknown: z.boolean().optional() });
const condition: z.ZodType<unknown> = z.lazy(() => z.union([
  z.object({ q: z.string(), op: z.enum(['eq', 'neq']), value: z.union([z.string(), z.number(), z.boolean()]) }),
  z.object({ q: z.string(), op: z.literal('in'), value: z.array(z.union([z.string(), z.number(), z.boolean()])) }),
  z.object({ q: z.string(), op: z.literal('includes'), value: z.union([z.string(), z.array(z.string())]) }),
  z.object({ q: z.string(), op: z.enum(['gte', 'lte']), value: z.number() }),
  z.object({ q: z.string(), op: z.literal('answered') }),
  z.object({ all: z.array(condition) }),
  z.object({ any: z.array(condition) }),
  z.object({ not: condition }),
]));
const question = z.object({
  id: z.string().regex(/^[a-z0-9_]{2,40}$/), block: z.number().int().min(1).max(9),
  type: z.enum(['single', 'multi', 'rank', 'scale', 'text', 'boolean']), label: z.string().min(3).max(200),
  help: z.string().max(300).optional(), options: z.array(option).optional(), max: z.number().int().positive().optional(),
  optional: z.boolean().optional(), showIf: condition.optional(), followUp: z.boolean().optional(), placeholder: z.string().max(120).optional(),
});
const signal = z.union([
  z.object({ kind: z.literal('scale'), q: z.string(), w: z.number().positive(), invert: z.boolean().optional() }),
  z.object({ kind: z.literal('choice'), q: z.string(), w: z.number().positive(), map: z.record(z.number().min(0).max(100)) }),
  z.object({ kind: z.literal('multi'), q: z.string(), w: z.number().positive(), map: z.record(z.number().min(0).max(1)) }),
  z.object({ kind: z.literal('rank'), q: z.string(), w: z.number().positive(), map: z.record(z.number().min(0).max(1)), positions: z.array(z.number().min(0).max(1)).min(1) }),
]);
const req = z.object({ q: z.string(), okValues: z.array(z.string()), label: z.string() });

export const MethodologySchema = z.object({
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  publishedAt: z.string(),
  weights: z.object(Object.fromEntries(DIMENSIONS.map((d) => [d, z.number().min(0).max(100)])) as Record<(typeof DIMENSIONS)[number], z.ZodNumber>),
  bands: z.array(z.object({ min: z.number().min(0).max(100), label: z.string(), key: z.enum(['alta', 'promissora', 'desenvolvimento', 'baixa']) })).length(4),
  questions: z.array(question).min(5),
  routes: z.array(z.object({
    id: z.enum(ROUTES), name: z.string(), short: z.string(), focusMetric: z.string(), complexity: z.number().int().min(1).max(5),
    requires: z.array(req).optional(),
    dimensions: z.object(Object.fromEntries(DIMENSIONS.map((d) => [d, z.array(signal)])) as Record<(typeof DIMENSIONS)[number], z.ZodArray<typeof signal>>),
  })).length(6),
  modalities: z.array(z.object({
    id: z.string(), name: z.string(), isLive: z.boolean(), needsCamera: z.boolean(), complexity: z.number().int().min(1).max(5),
    signals: z.array(signal).min(1), requires: z.array(req).optional(), howTo: z.string(), preparation: z.array(z.string()),
  })).min(3),
}).superRefine((m, ctx) => {
  const sum = Object.values(m.weights).reduce((a, b) => a + b, 0);
  if (sum !== 100) ctx.addIssue({ code: 'custom', message: `Pesos devem somar 100 (somam ${sum})` });
  const ids = new Set(m.questions.map((q) => q.id));
  if (ids.size !== m.questions.length) ctx.addIssue({ code: 'custom', message: 'IDs de pergunta duplicados' });
  for (const id of ['maior18', 'objetivos', 'horas', 'exposicao']) if (!ids.has(id)) ctx.addIssue({ code: 'custom', message: `Pergunta obrigatória ausente: ${id}` });
  for (const r of m.routes) for (const sigs of Object.values(r.dimensions)) for (const s of sigs) if (!ids.has(s.q)) ctx.addIssue({ code: 'custom', message: `${r.id} usa pergunta inexistente: ${s.q}` });
});

export function parseMethodology(raw: unknown): { ok: true; value: Methodology } | { ok: false; errors: string[] } {
  const r = MethodologySchema.safeParse(raw);
  return r.success ? { ok: true, value: r.data as Methodology } : { ok: false, errors: r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) };
}

// ---------- Metodologia v2 (afinidade, prontidão, elegibilidade) ----------

const detail = z.object({
  knowledge: z.array(z.string()).min(1), resources: z.array(z.string()).min(1), format: z.string().min(3), exampleTitle: z.string().min(3),
  structure: z.array(z.string()).min(2), difficulties: z.array(z.string()).min(1), safety: z.array(z.string()).min(1), indicators: z.array(z.string()).min(1), alternative: z.string().min(3),
});
export const MethodologyV2Schema = z.object({
  schema: z.literal(2), id: z.literal('rota-bussola'), version: z.string().regex(/^\d+\.\d+\.\d+$/), publishedAt: z.string(),
  affinityWeights: z.object({ ebook: z.number().min(0).max(100), objetivos: z.number().min(0).max(100), interesses: z.number().min(0).max(100) }),
  startBlend: z.object({ affinity: z.number().min(0).max(100), readiness: z.number().min(0).max(100) }),
  nearTie: z.number().min(0).max(20),
  bands: z.array(z.object({ min: z.number().min(0).max(100), label: z.string(), key: z.enum(['alta', 'promissora', 'desenvolvimento', 'baixa']) })).length(4),
  ebookBands: z.array(z.object({ min: z.number().min(0).max(12), label: z.string() })).length(3),
  questions: z.array(question).min(10),
  routes: z.array(z.object({
    id: z.enum(ROUTES), name: z.string(), short: z.string(), focusMetric: z.string(), complexity: z.number().int().min(1).max(5), competency: z.boolean(),
    ebookItems: z.tuple([z.string(), z.string(), z.string()]),
    affinity: z.object({ objetivos: z.array(signal), interesses: z.array(signal) }), readiness: z.array(signal).min(1),
    access: z.object({ q: z.string(), label: z.string(), personalLimit: z.object({ q: z.string(), values: z.array(z.string()), reason: z.string() }).optional() }).optional(),
  })).length(6),
  modalities: z.array(z.object({
    id: z.string(), name: z.string(), family: z.enum(['live', 'conteudo']), needsCamera: z.boolean(), complexity: z.number().int().min(1).max(5), route: z.enum(ROUTES),
    signals: z.array(signal).min(1), reasons: z.array(z.object({ q: z.string(), values: z.array(z.string()).optional(), minScale: z.number().optional(), text: z.string() })), detail,
  })).min(5),
}).superRefine((m, ctx) => {
  const w = m.affinityWeights.ebook + m.affinityWeights.objetivos + m.affinityWeights.interesses;
  if (w !== 100) ctx.addIssue({ code: 'custom', message: `Pesos de afinidade devem somar 100 (somam ${w})` });
  if (m.startBlend.affinity + m.startBlend.readiness !== 100) ctx.addIssue({ code: 'custom', message: 'startBlend deve somar 100' });
  const ids = new Set(m.questions.map((q) => q.id));
  if (ids.size !== m.questions.length) ctx.addIssue({ code: 'custom', message: 'IDs de pergunta duplicados' });
  for (const id of ['maior18', 'objetivos', 'horas', 'exposicao']) if (!ids.has(id)) ctx.addIssue({ code: 'custom', message: `Pergunta obrigatória ausente: ${id}` });
  const sigs = [...m.routes.flatMap((r) => [...r.affinity.objetivos, ...r.affinity.interesses, ...r.readiness]), ...m.modalities.flatMap((x) => x.signals)];
  for (const s of sigs) if (!ids.has(s.q)) ctx.addIssue({ code: 'custom', message: `Sinal usa pergunta inexistente: ${s.q}` });
  for (const r of m.routes) for (const e of r.ebookItems) if (!ids.has(e)) ctx.addIssue({ code: 'custom', message: `${r.id}: item do e-book inexistente ${e}` });
});

export function parseMethodologyV2(raw: unknown): { ok: true; value: MethodologyV2 } | { ok: false; errors: string[] } {
  const r = MethodologyV2Schema.safeParse(raw);
  return r.success ? { ok: true, value: r.data as MethodologyV2 } : { ok: false, errors: r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) };
}
