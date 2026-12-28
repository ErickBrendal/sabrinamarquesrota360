import { createHash } from 'node:crypto';
import type { Repo } from '../data/types';
import { RADAR_SOURCES } from './sources';

// Radar de Atualizações: o TikTok não oferece API de "mudanças de diretrizes".
// Este job consulta páginas OFICIAIS públicas em baixa frequência (sugestão: 1x por dia),
// detecta mudanças por hash do texto e abre uma revisão humana. Nada é publicado no site
// automaticamente: um responsável revisa e atualiza a base de conhecimento (versão + data).

const UA = 'RotaDoCriador360-Radar/1.0 (monitor de fontes oficiais; baixa frequência)';

export function extractText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#\d+;/g, ' ')
    .replace(/\b\d{10,}\b/g, ' ') // ids e timestamps voláteis
    .replace(/\s+/g, ' ')
    .trim();
}

export function hashText(t: string): string {
  return createHash('sha256').update(t).digest('hex');
}

export interface RadarRunReport { checked: number; changed: string[]; changedTitles: string[]; errors: string[]; dynamic: string[]; at: string }

const MAX_TEXT = 60000;
const sentences = (t: string) => t.split(/(?<=[.!?:;])\s+|\s{2,}|\s(?=•)/).map((x) => x.trim()).filter((x) => x.length >= 25);
const normalizeNoise = (x: string) => x.replace(/\d+/g, '#').replace(/\s+/g, ' ').toLowerCase();

/** Compara dois textos por frases. Ignora frases que só mudaram datas/números (contadores, "há 2 dias"). */
export function diffText(oldText: string, newText: string) {
  const o = sentences(oldText), n = sentences(newText);
  const oset = new Set(o.map(normalizeNoise)), nset = new Set(n.map(normalizeNoise));
  const added = [...new Set(n.filter((x) => !oset.has(normalizeNoise(x))))];
  const removed = [...new Set(o.filter((x) => !nset.has(normalizeNoise(x))))];
  const weight = [...added, ...removed].join(' ').replace(/[\d\W_]+/g, '').length;
  return { added, removed, significant: weight >= 60 };
}

/** Texto curto legível do que mudou, para o painel e para o aviso. */
export function describeDiff(d: { added: string[]; removed: string[] }) {
  const cut = (a: string[]) => a.slice(0, 6).map((x) => (x.length > 240 ? x.slice(0, 237) + '…' : x));
  const parts: string[] = [];
  if (d.added.length) parts.push('ENTROU:\n' + cut(d.added).map((x) => '+ ' + x).join('\n') + (d.added.length > 6 ? `\n(+${d.added.length - 6} trechos)` : ''));
  if (d.removed.length) parts.push('SAIU:\n' + cut(d.removed).map((x) => '− ' + x).join('\n') + (d.removed.length > 6 ? `\n(+${d.removed.length - 6} trechos)` : ''));
  return parts.join('\n\n').slice(0, 3800);
}

export type Summarizer = (input: { titulo: string; url: string; diff: string }) => Promise<string | null>;

export async function runRadar(repo: Repo, opts: { fetchImpl?: typeof fetch; delayMs?: number; only?: string[]; summarize?: Summarizer } = {}): Promise<RadarRunReport> {
  const f = opts.fetchImpl ?? fetch;
  const { sources } = await repo.listRadar();
  const known = new Map(sources.map((s) => [s.id, s]));
  const report: RadarRunReport = { checked: 0, changed: [], changedTitles: [], errors: [], dynamic: [], at: new Date().toISOString() };
  const list = RADAR_SOURCES.filter((s) => !opts.only || opts.only.includes(s.id));
  for (const src of list) {
    const prev = known.get(src.id);
    const now = new Date().toISOString();
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 15000);
      const res = await f(src.url, { headers: { 'user-agent': UA, accept: 'text/html' }, signal: ctrl.signal, redirect: 'follow' });
      clearTimeout(t);
      const text = extractText(await res.text());
      const hash = hashText(text);
      report.checked++;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (text.length < 500) report.dynamic.push(src.id); // página montada por JavaScript: revisar manualmente
      const stored = text.slice(0, MAX_TEXT);
      let changedNow = false;
      if (!prev?.lastHash) {
        await repo.addRadarEvent({ sourceId: src.id, kind: 'first_seen', excerpt: text.slice(0, 280) });
        changedNow = true;
      } else if (prev.lastHash !== hash) {
        if (prev.lastText) {
          const d = diffText(prev.lastText, stored);
          if (d.significant) {
            const what = describeDiff(d);
            const summary = opts.summarize ? await opts.summarize({ titulo: src.titulo, url: src.url, diff: what }).catch(() => null) : null;
            report.changed.push(src.id); report.changedTitles.push(src.titulo); changedNow = true;
            await repo.addRadarEvent({ sourceId: src.id, kind: 'changed', excerpt: (d.added[0] ?? d.removed[0] ?? text).slice(0, 280), changeDetected: what, summary: summary ? `[Rascunho da IA — revisar] ${summary}` : null });
          }
        } else {
          // Primeira leitura com texto guardado: vira a referência, sem alarme.
        }
      }
      await repo.upsertRadarSource({ id: src.id, titulo: src.titulo, url: src.url, kbId: prev?.kbId ?? null, lastHash: hash, lastStatus: res.status, lastCheckedAt: now, lastChangedAt: changedNow ? now : prev?.lastChangedAt ?? null, lastText: stored });
    } catch (e) {
      report.errors.push(src.id);
      await repo.addRadarEvent({ sourceId: src.id, kind: 'error', excerpt: String((e as Error).message).slice(0, 200) });
      await repo.upsertRadarSource({ id: src.id, titulo: src.titulo, url: src.url, kbId: prev?.kbId ?? null, lastHash: prev?.lastHash ?? null, lastStatus: null, lastCheckedAt: now, lastChangedAt: prev?.lastChangedAt ?? null });
    }
    if (opts.delayMs !== 0) await new Promise((r) => setTimeout(r, opts.delayMs ?? 1500));
  }
  // Fontes alteradas marcam o item da base como "revisar" até um humano conferir
  if (report.changed.length) {
    const kb = await repo.listKb();
    for (const item of kb) if (report.changed.includes(item.id) && item.status === 'valido') await repo.upsertKb({ ...item, status: 'revisar' }, 'system:radar');
  }
  await repo.audit('system', 'radar.run', 'radar', undefined, { ...report });
  return report;
}
