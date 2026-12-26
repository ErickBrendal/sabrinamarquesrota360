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

export interface RadarRunReport { checked: number; changed: string[]; errors: string[]; dynamic: string[] }

export async function runRadar(repo: Repo, opts: { fetchImpl?: typeof fetch; delayMs?: number; only?: string[] } = {}): Promise<RadarRunReport> {
  const f = opts.fetchImpl ?? fetch;
  const { sources } = await repo.listRadar();
  const known = new Map(sources.map((s) => [s.id, s]));
  const report: RadarRunReport = { checked: 0, changed: [], errors: [], dynamic: [] };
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
      if (!prev?.lastHash) {
        await repo.addRadarEvent({ sourceId: src.id, kind: 'first_seen', excerpt: text.slice(0, 280) });
      } else if (prev.lastHash !== hash) {
        report.changed.push(src.id);
        await repo.addRadarEvent({ sourceId: src.id, kind: 'changed', excerpt: text.slice(0, 280) });
      }
      await repo.upsertRadarSource({ id: src.id, titulo: src.titulo, url: src.url, kbId: prev?.kbId ?? null, lastHash: hash, lastStatus: res.status, lastCheckedAt: now, lastChangedAt: !prev?.lastHash || prev.lastHash !== hash ? now : prev.lastChangedAt });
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
