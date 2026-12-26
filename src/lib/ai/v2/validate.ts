import type { KbItem } from '../../kb/seed';
import type { EngineResultV2 } from '../../rota/v2/types';
import { FORBIDDEN, PII } from '../validate';
import { InterpretacaoSchema, type Interpretacao } from './schema';

export type ValidationV2 = { ok: true; data: Interpretacao } | { ok: false; errors: string[] };

/** Schema + regras de negócio: a IA não pode mudar nada que o motor decidiu. */
export function validateInterpretacao(raw: unknown, e: EngineResultV2, kb: KbItem[]): ValidationV2 {
  const p = InterpretacaoSchema.safeParse(raw);
  if (!p.success) return { ok: false, errors: p.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) };
  const d = p.data;
  const errors: string[] = [];
  if (d.metodologia.versao !== e.methodologyVersion) errors.push('versão da metodologia divergente');
  if (d.rota_maior_afinidade.rota !== e.topAffinity) errors.push('rota de maior afinidade divergente');
  if (d.rota_para_comecar.rota !== e.startNow) errors.push('rota para começar divergente');
  if (d.competencia_complementar.rota !== e.complementary) errors.push('competência complementar divergente');
  for (const r of e.routes) {
    const g = d.avaliacoes.find((x) => x.rota === r.route);
    if (!g || g.afinidade !== r.affinity || g.prontidao !== r.readiness || g.elegibilidade !== r.eligibility) errors.push(`avaliação alterada: ${r.route}`);
  }
  const modIds = new Set(e.modalities.map((x) => x.id));
  for (const x of d.modalidades) if (!modIds.has(x.id)) errors.push(`modalidade fora do motor: ${x.id}`);
  if (e.mission && d.primeira_missao.id !== e.mission.id) errors.push('missão divergente');
  const kbIds = new Set(kb.map((k) => k.id));
  for (const f of d.referencias) if (!kbIds.has(f.id)) errors.push(`referência fora da base: ${f.id}`);
  const dias = d.plano_sete_dias.map((x) => x.dia).join(',');
  if (dias !== '1,2,3,4,5,6,7') errors.push('plano fora de ordem');

  const text = JSON.stringify({ ...d, referencias: d.referencias.map((f) => ({ ...f, url: '' })) });
  for (const re of FORBIDDEN) {
    for (const m of text.matchAll(new RegExp(re.source, 'gi'))) {
      const before = text.slice(Math.max(0, (m.index ?? 0) - 30), m.index ?? 0);
      if (/(n[aã]o\s+(h[aá]|existe|oferece|damos|promete\w*)|sem|nenhuma|nunca)\s*$/i.test(before)) continue;
      errors.push(`conteúdo proibido: ${m[0]}`);
    }
  }
  for (const re of PII) if (re.test(text)) errors.push('dado pessoal na resposta');
  if (!e.liveSuitableNow && /fa[çc]a (uma|sua) live (hoje|agora|amanh)/i.test(text)) errors.push('LIVE sugerida sem condição de execução');
  if (/elegibilidade confirmada|acesso confirmado pelo tiktok/i.test(text)) errors.push('elegibilidade apresentada como confirmada');
  return errors.length ? { ok: false, errors } : { ok: true, data: d };
}
