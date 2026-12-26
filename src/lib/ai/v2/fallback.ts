import type { KbItem } from '../../kb/seed';
import type { EngineResultV2 } from '../../rota/v2/types';
import { ELIGIBILITY_LABEL } from '../../rota/v2/types';
import type { Interpretacao } from './schema';

// Interpretação determinística: usada sem chave, com falha da IA, limite de custo ou saída inválida.
// Mesmo formato da IA, só com frases das regras oficiais.

const ROUTE_NAME: Record<string, string> = { LIVE: 'Rota LIVE', CONTENT: 'Rota CONTENT', GROWTH: 'Rota GROWTH', SHOP: 'Rota SHOP', IA: 'Rota IA', BUSINESS: 'Rota BUSINESS' };
const DIRECAO: Record<string, string> = {
  LIVE: 'transformar conversa e presença em comunidade ao vivo',
  CONTENT: 'transformar o que você sabe e vive em conteúdo',
  GROWTH: 'evoluir com testes e indicadores',
  SHOP: 'demonstrar produtos com honestidade',
  IA: 'usar tecnologia e IA para criar melhor e mais rápido',
  BUSINESS: 'transformar autoridade em oportunidades',
};

/** Ideias concretas a partir do primeiro nicho candidato e da modalidade principal (sem placeholders). */
function ideas(e: EngineResultV2): string[] {
  const topic = (e.niches[0]?.name ?? 'o seu tema').toLowerCase();
  const fill = (t: string) => t.replace(/\[[^\]]+\]/g, topic);
  const base = [
    `3 erros de quem está começando em ${topic}`,
    `Respondendo a dúvida mais comum sobre ${topic}`,
    `O que eu faria diferente se começasse hoje em ${topic}`,
    `Antes e depois: um passo simples de ${topic}`,
  ];
  const first = e.modalities[0]?.detail.exampleTitle ? [fill(e.modalities[0].detail.exampleTitle)] : [];
  return [...first, ...base].slice(0, 5);
}

export function fallbackInterpretacao(e: EngineResultV2, kb: KbItem[]): Interpretacao {
  const top = e.topAffinity ?? e.startNow ?? 'CONTENT';
  const start = e.startNow ?? 'CONTENT';
  const ev = (id: string) => e.routes.find((r) => r.route === id)!;
  const m = e.mission!;
  return {
    metodologia: { id: 'rota-bussola', versao: e.methodologyVersion },
    direcionamento: `Seu caminho: ${DIRECAO[top]}.`,
    resumo_perfil: `Pelas suas respostas, a ${ROUTE_NAME[top]} é a de maior afinidade (${ev(top).affinity ?? '—'}/100). Para começar agora, a recomendação é a ${ROUTE_NAME[start]}, com prontidão ${ev(start).readiness ?? '—'}/100. Confiança do diagnóstico: ${e.confidence}.`,
    rota_maior_afinidade: { rota: top, justificativa: `Combina objetivos, temas e a Bússola do e-book${ev(top).ebook.score !== null ? ` (${ev(top).ebook.score}/12)` : ''}.` },
    rota_para_comecar: { rota: start, justificativa: e.startNowReason },
    competencia_complementar: { rota: e.complementary, como_ajuda: e.complementaryReason || 'Sem competência complementar definida.' },
    avaliacoes: e.routes.map((r) => ({ rota: r.route, afinidade: r.affinity, prontidao: r.readiness, elegibilidade: r.eligibility })),
    nichos_candidatos: e.niches.map((n) => ({ nome: n.name, publico: n.audience, problema: n.problem, formato: n.format, viabilidade: n.feasibility, status: 'hipotese' as const })),
    posicionamento: `Ajudo ${e.niches[0]?.audience ?? 'meu público'} a resolver ${e.niches[0]?.problem ?? 'dúvidas do dia a dia'}, por meio de ${(e.niches[0]?.format ?? 'vídeos curtos').toLowerCase()}.`.slice(0, 300),
    modalidades: e.modalities.map((x) => ({ id: x.id, motivo: x.why.join(' ') })),
    primeira_missao: { id: m.id, titulo: m.title, por_que: m.why, passos: m.steps, concluida_quando: m.doneWhen },
    plano_sete_dias: e.plan.map((p) => ({ dia: p.day, titulo: p.title, acao: p.action })),
    ideias_videos: ideas(e),
    indicadores: e.indicators,
    restricoes: [...e.restrictions, ...e.routes.filter((r) => r.eligibility === 'acesso_declarado').map((r) => `${r.name}: ${ELIGIBILITY_LABEL[r.eligibility]}. Não verificamos sua conta.`)].slice(0, 8),
    fatos_x_hipoteses: {
      fatos: e.evidence.slice(0, 6).map((x) => `${x.question}: ${x.answer}`.slice(0, 240)),
      hipoteses: ['Os nichos sugeridos precisam ser validados com publicações reais.', 'As pontuações são indicadores autorais de orientação, não probabilidades de sucesso.'],
    },
    quando_ajuda_humana: e.confidence === 'baixa' || e.inconsistencies.length
      ? 'Algumas respostas ficaram em aberto ou se contradizem. Uma conversa com a equipe ROTA pode ajudar a escolher o caminho com mais segurança.'
      : 'Você já pode seguir o plano sozinho. O acompanhamento ajuda se quiser revisar seus números reais ou acelerar a execução.',
    referencias: kb.filter((k) => /^https:\/\//.test(k.url)).slice(0, 5).map((k) => ({ id: k.id, titulo: k.titulo, url: k.url })),
    aviso: 'Diagnóstico educacional preliminar, baseado em respostas declaradas e em indicadores autorais da metodologia ROTA (não são probabilidades de sucesso). Não há garantia de seguidores, vendas ou renda. Sem vínculo com o TikTok.',
  };
}
