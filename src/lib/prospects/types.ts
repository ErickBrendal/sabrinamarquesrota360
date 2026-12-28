import { z } from 'zod';

// Carteira de possíveis clientes: perfis do TikTok que conversam com vocês e podem virar mentorados.
// Só o @, nome de exibição e o acompanhamento comercial. Nenhum conteúdo de conversa é copiado.
export const PROSPECT_STAGES = [
  ['novo', 'Novo'],
  ['primeiro_contato', 'Primeiro contato'],
  ['conversando', 'Conversando'],
  ['proposta', 'Proposta enviada'],
  ['cliente', 'Virou cliente'],
  ['perdido', 'Não avançou'],
] as const;
export type ProspectStage = (typeof PROSPECT_STAGES)[number][0];
export const OPEN_STAGES: ProspectStage[] = ['novo', 'primeiro_contato', 'conversando', 'proposta'];
export const TEMPERATURES = [['quente', 'Quente'], ['morno', 'Morno'], ['frio', 'Frio']] as const;
export const PROSPECT_SOURCES = [['tiktok_favoritos', 'TikTok · favoritos'], ['tiktok_dm', 'TikTok · conversa'], ['live', 'LIVE'], ['indicacao', 'Indicação'], ['outro', 'Outro']] as const;

const keys = <T extends readonly (readonly [string, string])[]>(a: T) => a.map(([k]) => k) as unknown as [T[number][0], ...T[number][0][]];
export const normalizeHandle = (v: string) => v.trim().replace(/^https?:\/\/(www\.)?tiktok\.com\//i, '').replace(/^@/, '').split(/[/?#\s]/)[0].toLowerCase();
const Handle = z.string().transform(normalizeHandle).refine((v) => /^[a-z0-9._]{2,30}$/.test(v), 'Use um @ válido do TikTok');
const dateOrNull = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional().or(z.literal('').transform(() => null));

export const ProspectSchema = z.object({
  tiktok: Handle,
  displayName: z.string().trim().max(80).optional().transform((v) => v || null),
  source: z.enum(keys(PROSPECT_SOURCES)).default('tiktok_favoritos'),
  stage: z.enum(keys(PROSPECT_STAGES)).default('novo'),
  temperature: z.enum(keys(TEMPERATURES)).default('morno'),
  owner: z.enum(['Erick', 'Sabrina']).nullable().optional(),
  interest: z.string().trim().max(120).optional().transform((v) => v || null),
  nextContactAt: dateOrNull,
  notes: z.string().trim().max(2000).optional().transform((v) => v || null),
});
export const ProspectPatchSchema = z.object({
  id: z.string().uuid(),
  displayName: z.string().trim().max(80).nullable().optional(),
  stage: z.enum(keys(PROSPECT_STAGES)).optional(),
  temperature: z.enum(keys(TEMPERATURES)).optional(),
  owner: z.enum(['Erick', 'Sabrina']).nullable().optional(),
  interest: z.string().trim().max(120).nullable().optional(),
  nextContactAt: dateOrNull,
  lastContactAt: dateOrNull,
  notes: z.string().trim().max(2000).nullable().optional(),
  lostReason: z.string().trim().max(200).nullable().optional(),
});
export type ProspectInput = z.infer<typeof ProspectSchema>;
export type ProspectPatch = z.infer<typeof ProspectPatchSchema>;

export interface Prospect {
  id: string; createdAt: string; updatedAt: string;
  tiktok: string; displayName: string | null; source: string; stage: ProspectStage; temperature: string;
  owner: string | null; interest: string | null; nextContactAt: string | null; lastContactAt: string | null; notes: string | null; lostReason: string | null;
}

/** Lê uma lista colada: uma pessoa por linha, "@usuario" ou "@usuario | Nome" ou "Nome - @usuario". */
export function parseImport(text: string): { tiktok: string; displayName: string | null }[] {
  const out = new Map<string, string | null>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().replace(/https?:\/\/(www\.|m\.|vm\.)?tiktok\.com\/(?=@)/gi, ''); if (!line) continue;
    const m = line.match(/@([A-Za-z0-9._]{2,30})/) ?? line.match(/tiktok\.com\/@?([A-Za-z0-9._]{2,30})/i) ?? (/^[A-Za-z0-9._]{2,30}$/.test(line) ? [line, line] : null);
    if (!m) continue;
    const handle = m[1].toLowerCase();
    const name = line.replace(m[0], '').replace(/^[\s|,;:–—-]+|[\s|,;:–—-]+$/g, '').trim().slice(0, 80) || null;
    if (!out.has(handle) || (!out.get(handle) && name)) out.set(handle, name);
  }
  return [...out].map(([tiktok, displayName]) => ({ tiktok, displayName }));
}

const today = () => new Date().toISOString().slice(0, 10);
/** Contato vencido = etapa aberta com próximo contato para hoje ou antes. */
export const isDue = (p: Prospect, ref = today()) => OPEN_STAGES.includes(p.stage) && !!p.nextContactAt && p.nextContactAt <= ref;
export function prospectSummary(list: Prospect[], ref = today()) {
  const by = Object.fromEntries(PROSPECT_STAGES.map(([k]) => [k, 0])) as Record<ProspectStage, number>;
  list.forEach((p) => { by[p.stage]++; });
  const open = list.filter((p) => OPEN_STAGES.includes(p.stage));
  return { total: list.length, open: open.length, due: list.filter((p) => isDue(p, ref)).length, noNext: open.filter((p) => !p.nextContactAt).length, hot: open.filter((p) => p.temperature === 'quente').length, byStage: by };
}
/** Ordem de trabalho: vencidos primeiro, depois quentes, depois por data do próximo contato. */
export function sortForWork(list: Prospect[], ref = today()) {
  const w = (t: string) => (t === 'quente' ? 0 : t === 'morno' ? 1 : 2);
  return [...list].sort((a, b) => Number(isDue(b, ref)) - Number(isDue(a, ref)) || w(a.temperature) - w(b.temperature) || (a.nextContactAt ?? '9999').localeCompare(b.nextContactAt ?? '9999') || b.createdAt.localeCompare(a.createdAt));
}
