// Gera docs/06-matriz-de-pontuacao.md e docs/schemas/*.json a partir do código (fonte única).
import { writeFileSync } from 'node:fs';
import { methodologyV1 as m } from '../src/lib/rota/methodology.v1';
import { diagnosticoJsonSchema } from '../src/lib/ai/schema';
const lab = (id: string) => m.questions.find((q) => q.id === id)?.label ?? id;
const sig = (s: any) => s.kind === 'scale' ? `${s.q} (escala${s.invert ? ', invertida' : ''}) ×${s.w}` : `${s.q} [${Object.entries(s.map).map(([k, v]) => `${k}=${v}`).join(', ')}] ×${s.w}`;
let md = `# Matriz de pontuação · metodologia ${m.version}\n\nGerado de \`src/lib/rota/methodology.v1.ts\` por \`scripts/gen-docs.ts\`. Não editar à mão.\n\n## Pesos das dimensões\n\n| Dimensão | Peso |\n|---|---|\n`;
for (const [k, v] of Object.entries(m.weights)) md += `| ${k} | ${v}% |\n`;
md += `\n## Faixas\n\n| A partir de | Classificação |\n|---|---|\n` + m.bands.map((b) => `| ${b.min} | ${b.label} |`).join('\n') + '\n';
md += `\n## Cálculo\n\n1. Cada sinal vira um valor de 0 a 100 (escala 0–4 → ×25; escolha → valor do mapa; múltipla → maior valor marcado × 100; ranking → valor × peso da posição × 100).\n2. A nota da dimensão é a média ponderada dos sinais **respondidos**. Resposta ausente ou "não sei" é ignorada, nunca vira zero.\n3. Score da rota = soma(peso da dimensão × nota) ÷ soma dos pesos com dado conhecido. Cobertura = parcela do peso com dado.\n4. Elegibilidade é separada da afinidade: LIVE e SHOP dependem de acesso; LIVE fica "não recomendado agora" para quem não quer aparecer; menor de idade entra no fluxo protegido.\n5. Desempate: objetivos → estrutura → menor complexidade.\n6. Confiança = cobertura média das rotas − 0,07 por inconsistência detectada (alta ≥ 0,80; média ≥ 0,55).\n`;
for (const r of m.routes) {
  md += `\n## ${r.name}\n\n${r.short} Indicador-foco: ${r.focusMetric}. Complexidade ${r.complexity}.${r.requires?.length ? ` Depende de: ${r.requires.map((x) => x.label).join(', ')}.` : ''}\n\n| Dimensão | Sinais |\n|---|---|\n`;
  for (const [d, ss] of Object.entries(r.dimensions)) md += `| ${d} | ${(ss as any[]).map(sig).join('<br>') || '—'} |\n`;
}
md += `\n## Modalidades (${m.modalities.length})\n\n| Modalidade | LIVE | Câmera | Sinais |\n|---|---|---|---|\n` + m.modalities.map((x) => `| ${x.name} | ${x.isLive ? 'sim' : 'não'} | ${x.needsCamera ? 'sim' : 'não'} | ${x.signals.map(sig).join('<br>')} |`).join('\n') + '\n';
md += `\n## Perguntas (${m.questions.length})\n\n| id | bloco | tipo | pergunta | condição |\n|---|---|---|---|---|\n` + m.questions.map((q) => `| ${q.id} | ${q.block} | ${q.type}${q.optional ? ' (opcional)' : ''}${q.followUp ? ' (aprofundamento)' : ''} | ${q.label} | ${q.showIf ? '`' + JSON.stringify(q.showIf) + '`' : '—'} |`).join('\n') + '\n';
writeFileSync('docs/06-matriz-de-pontuacao.md', md);
writeFileSync('docs/schemas/diagnostico.schema.json', JSON.stringify(diagnosticoJsonSchema, null, 2));
writeFileSync('docs/schemas/methodology.v1.json', JSON.stringify(m, null, 2));
console.log('ok', lab('maior18'));
