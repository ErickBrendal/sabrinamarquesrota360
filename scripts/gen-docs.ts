// Gera docs/06-matriz-de-pontuacao.md (v2 + v1 preservada) e docs/schemas/*.json a partir do código (fonte única).
import { writeFileSync } from 'node:fs';
import { methodologyV1 } from '../src/lib/rota/methodology.v1';
import { methodologyV2 as m } from '../src/lib/rota/v2/methodology.v2';
import { EBOOK_ITEMS } from '../src/lib/rota/v2/questions';
import { diagnosticoJsonSchema } from '../src/lib/ai/schema';
import { interpretacaoJsonSchema } from '../src/lib/ai/v2/schema';
import type { Signal } from '../src/lib/rota/types';

const sig = (s: Signal) => s.kind === 'scale' ? `${s.q} (0–4)×${s.w}` : `${s.q} [${Object.entries(s.map).map(([k, v]) => `${k}=${v}`).join(', ')}]×${s.w}`;
let md = `# Matriz de perguntas e pontuação · metodologia ${m.version}\n\nGerado de \`src/lib/rota/v2/\` por \`npm run docs:gen\`. Não editar à mão. A v1 (${methodologyV1.version}) continua preservada para diagnósticos antigos (ver fim do documento).\n\n`;
md += `## Três avaliações independentes por rota\n\n| Avaliação | Pergunta que responde | Como é calculada |\n|---|---|---|\n`;
md += `| Afinidade (0–100) | Combina com você? | Bússola do e-book ${m.affinityWeights.ebook}% + objetivos ${m.affinityWeights.objetivos}% + temas/formatos ${m.affinityWeights.interesses}%. Componente sem resposta sai da conta (não vira zero). |\n`;
md += `| Prontidão (0–100) | Dá para executar agora? | Média ponderada de recursos, tempo e experiência da rota. |\n`;
md += `| Elegibilidade (estado) | O recurso existe para a conta? | Estados explícitos a partir do acesso declarado, do limite de exposição, da conta e de restrições. Nunca "confirmado". |\n\n`;
md += `**Rota de maior afinidade:** maior afinidade. Empate técnico (diferença ≤ ${m.nearTie}): objetivos → Bússola do e-book → menor custo de execução (regra do e-book, p. 9).\n\n`;
md += `**Rota para começar agora:** só entre rotas com elegibilidade "sem requisito" ou "acesso declarado"; nota = afinidade × ${m.startBlend.affinity}% + prontidão × ${m.startBlend.readiness}%.\n\n`;
md += `**Competência complementar:** maior afinidade entre GROWTH, IA e BUSINESS (fora a principal e a inicial). Abaixo de 35, usa GROWTH como base transversal.\n\n`;
md += `## Faixas\n\n| Afinidade a partir de | Classificação |\n|---|---|\n` + m.bands.map((b) => `| ${b.min} | ${b.label} |`).join('\n') + `\n\n| Bússola do e-book (soma 0–12) a partir de | Classificação (e-book p. 9) |\n|---|---|\n` + m.ebookBands.map((b) => `| ${b.min} | ${b.label} |`).join('\n') + '\n';
md += `\n## Matriz de equivalência com o e-book\n\nO e-book traz **dois instrumentos diferentes**, que a plataforma mantém separados:\n\n| Instrumento | Onde | Mede | Na plataforma |\n|---|---|---|---|\n| Bússola do Criador (A1–F3, 0–4, soma 0–12 por rota) | e-book p. 8–9 | Autopercepção de afinidade | Os 18 itens estão no questionário com o mesmo texto e escala. A nota 0–12 é calculada exatamente como no livro e exibida ao lado da afinidade. |\n| Quadro de avaliação ROTA (100 pontos) | e-book p. 10 | Maturidade da execução | Usado nos check-ins da Rota Viva (evolução ao longo do tempo). |\n| Afinidade 0–100 da plataforma | código v2 | Afinidade composta | Usa a nota do e-book como um dos três componentes (${m.affinityWeights.ebook}%). Não há conversão matemática entre 0–12 e 0–100: as duas notas são mostradas, cada uma com sua faixa. |\n| Score 0–100 da v1 (pesos 25/20/20/15/10/10) | código v1 | Mistura de afinidade e estrutura | Preservado para diagnósticos emitidos antes da v2. Não é recalculado. |\n\n`;
md += `| Item do e-book | Pergunta (id) | Rota |\n|---|---|---|\n` + Object.entries(EBOOK_ITEMS).map(([id, code]) => `| ${code} | ${id} | ${m.routes.find((r) => r.ebookItems.includes(id))?.id} |`).join('\n') + '\n';
for (const r of m.routes) {
  md += `\n## ${r.name}\n\n${r.short} Indicador-foco: ${r.focusMetric}. Complexidade ${r.complexity}.${r.competency ? ' Também funciona como competência complementar.' : ''}${r.access ? ` Acesso: \`${r.access.q}\`${r.access.personalLimit ? `; limite pessoal: \`${r.access.personalLimit.q}\` ∈ {${r.access.personalLimit.values.join(', ')}}` : ''}.` : ' Sem requisito de acesso.'}\n\n`;
  md += `| Componente | Sinais |\n|---|---|\n| Bússola do e-book | ${r.ebookItems.map((x) => `${EBOOK_ITEMS[x]} (${x})`).join(', ')} |\n| Objetivos | ${r.affinity.objetivos.map(sig).join('<br>')} |\n| Temas e formatos | ${r.affinity.interesses.map(sig).join('<br>')} |\n| Prontidão | ${r.readiness.map(sig).join('<br>')} |\n`;
}
md += `\n## Modalidades (${m.modalities.length})\n\n| Modalidade | Família | Rota | Câmera | Sinais |\n|---|---|---|---|---|\n` + m.modalities.map((x) => `| ${x.name} | ${x.family} | ${x.route} | ${x.needsCamera ? 'sim' : 'não'} | ${x.signals.map(sig).join('<br>')} |`).join('\n') + '\n';
md += `\nRegras: modalidade com câmera some para quem não quer aparecer e perde 40% para quem prefere não mostrar o rosto; LIVE perde 20% com até 2 h/semana; batalhas exigem respeito declarado ≥ 3; LIVE commerce herda o pior estado entre LIVE e SHOP. Lista final: até 3 LIVE com nota ≥ 50 e até 2 de conteúdo com nota ≥ 35 (sempre pelo menos 1 de conteúdo).\n`;
md += `\n## Perguntas (${m.questions.length})\n\n| id | bloco | tipo | pergunta | condição |\n|---|---|---|---|---|\n` + m.questions.map((q) => `| ${q.id} | ${q.block} | ${q.type}${q.optional ? ' (opcional)' : ''}${q.followUp ? ' (aprofundamento)' : ''} | ${q.label} | ${q.showIf ? '`' + JSON.stringify(q.showIf) + '`' : '—'} |`).join('\n') + '\n';
md += `\n## v1 preservada\n\nPesos ${Object.entries(methodologyV1.weights).map(([k, v]) => `${k} ${v}`).join(', ')}; faixas ${methodologyV1.bands.map((b) => b.min).join('/')}. Código em \`src/lib/rota/methodology.v1.ts\` e \`engine.ts\`.\n`;
writeFileSync('docs/06-matriz-de-pontuacao.md', md);
writeFileSync('docs/schemas/diagnostico.v1.schema.json', JSON.stringify(diagnosticoJsonSchema, null, 2));
writeFileSync('docs/schemas/interpretacao.v2.schema.json', JSON.stringify(interpretacaoJsonSchema, null, 2));
writeFileSync('docs/schemas/methodology.v1.json', JSON.stringify(methodologyV1, null, 2));
writeFileSync('docs/schemas/methodology.v2.json', JSON.stringify(m, null, 2));
console.log('docs gerados');
