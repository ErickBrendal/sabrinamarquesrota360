import type { EngineResult } from '../rota/types';
import type { KbItem } from '../kb/seed';
import { DiagnosticoSchema, type Diagnostico } from './schema';

// Validação em duas camadas: schema (Zod) + regras de negócio.

export const FORBIDDEN: RegExp[] = [
  /garant\w*\s+(de\s+)?(seguidores|renda|vendas|ganhos|presentes|crescimento|resultado)/i,
  /(compr\w+|adquir\w+)\s+(de\s+)?(seguidores|curtidas|visualiza)/i,
  /sigo\s+de\s+volta|follow\s*for\s*follow|troca\s+de\s+(seguidores|curtidas)\s+(é|e)\s+(boa|recomendad)/i,
  /contornar\s+(a\s+)?(restri|banimento)|criar\s+outra\s+conta\s+para/i,
  /ganhe\s+R\$\s?\d/i,
];
export const PII = [/[\w.+-]+@[\w-]+\.[\w.]+/, /\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}/];

export type ValidationResult = { ok: true; data: Diagnostico } | { ok: false; errors: string[] };

export function validateDiagnostico(raw: unknown, engine: EngineResult, kb: KbItem[]): ValidationResult {
  const parsed = DiagnosticoSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) };
  const d = parsed.data;
  const errors: string[] = [];

  // Scores do backend são imutáveis
  for (const r of engine.routes) {
    const got = d.scores_rotas.find((s) => s.rota === r.route);
    if (!got || got.score !== r.score) errors.push(`score alterado para ${r.route}`);
  }
  if (engine.primary && (d.rota_principal.rota !== engine.primary.route || d.rota_principal.score !== engine.primary.score)) errors.push('rota principal divergente do motor');
  if (engine.secondary && (d.rota_complementar.rota !== engine.secondary.route || d.rota_complementar.score !== engine.secondary.score)) errors.push('rota complementar divergente do motor');
  if (d.nivel_preparacao !== engine.readiness) errors.push('nível de preparação divergente');
  if (d.grau_confianca !== engine.confidence) errors.push('grau de confiança divergente');

  // Fontes só da base fornecida
  const kbIds = new Set(kb.map((k) => k.id));
  for (const f of d.fontes_consultadas) if (!kbIds.has(f.id)) errors.push(`fonte fora da base: ${f.id}`);

  // Conteúdo proibido e dados pessoais (URLs das fontes ficam fora da checagem de PII)
  const text = JSON.stringify({ ...d, fontes_consultadas: d.fontes_consultadas.map((f) => ({ ...f, url: '' })) });
  for (const re of FORBIDDEN) {
    const g = new RegExp(re.source, 'gi');
    for (const m of text.matchAll(g)) {
      const before = text.slice(Math.max(0, (m.index ?? 0) - 30), m.index ?? 0);
      if (/(n[aã]o\s+(h[aá]|existe|oferece|damos|promete\w*)|sem|nenhuma|nunca)\s*$/i.test(before)) continue; // negação: aviso legítimo
      errors.push(`conteúdo proibido: ${m[0]}`);
    }
  }
  for (const re of PII) if (re.test(text)) errors.push('dado pessoal na resposta');

  // LIVE indisponível não pode ser apresentada como pronta
  const live = engine.routes.find((r) => r.route === 'LIVE');
  if (live && live.eligibility === 'nao_recomendado_agora' && d.melhor_live.live_adequada_agora) errors.push('LIVE marcada como adequada contra restrição declarada');

  return errors.length ? { ok: false, errors } : { ok: true, data: d };
}
