import type { EngineResult } from '../rota/types';
import type { KbItem } from '../kb/seed';
import type { Diagnostico } from './schema';

// Resultado básico gerado só pelo motor determinístico (HU13).
// Usado quando a OpenAI está indisponível, sem chave, em timeout ou quando a resposta falha na validação.

const READINESS: Record<EngineResult['readiness'], string> = {
  inicial: 'no início da jornada',
  em_desenvolvimento: 'em desenvolvimento',
  pronto_para_testar: 'pronto para testar formatos',
  avancado: 'com base avançada',
};

export function fallbackDiagnostico(e: EngineResult, kb: KbItem[]): Diagnostico {
  if (!e.primary || !e.secondary) throw new Error('fallback exige resultado com rotas');
  const p = e.primary;
  const s = e.secondary;
  const top = e.modalities[0];
  const liveRoute = e.routes.find((r) => r.route === 'LIVE');
  const liveOk = !!top && liveRoute?.eligibility !== 'nao_recomendado_agora' && top.eligibility !== 'nao_recomendado_agora';
  const restr = e.routes.flatMap((r) => r.eligibilityNotes).filter((v, i, a) => a.indexOf(v) === i).slice(0, 6);
  return {
    resumo_perfil: `Pelas suas respostas, você está ${READINESS[e.readiness]}. Sua maior afinidade hoje é com a ${p.name} (${p.score}/100, ${p.bandLabel.toLowerCase()}), e a ${s.name} aparece como complemento. ${e.strengths[0] ? `Destaque: ${e.strengths[0].toLowerCase()}.` : ''} Este é um resultado básico calculado pelas regras da metodologia.`,
    rota_principal: { rota: p.route, score: p.score, justificativa: `Maior pontuação entre as seis rotas, considerando objetivos, interesses, comunicação, estrutura, experiência e formato. ${p.eligibilityNotes[0] ?? ''}`.trim() },
    rota_complementar: { rota: s.route, score: s.score, como_fortalece: `A ${s.name} apoia a principal: ${s.route === 'GROWTH' ? 'testes e leitura de indicadores ajudam a saber o que repetir' : s.route === 'IA' ? 'ferramentas de IA reduzem o tempo de produção' : s.route === 'CONTENT' ? 'vídeos curtos alimentam descoberta e convidam para outras ações' : s.route === 'LIVE' ? 'a interação ao vivo aprofunda o relacionamento com quem chega pelos vídeos' : s.route === 'SHOP' ? 'demonstrações honestas abrem um caminho de monetização quando houver acesso' : 'posicionamento e oferta organizam a monetização futura'}.` },
    scores_rotas: e.routes.map((r) => ({ rota: r.route, score: r.score })),
    nichos_recomendados: e.niches.map((n) => ({ nome: n.name, justificativa: n.why, publico_inicial: n.audience })),
    publico_inicial: e.niches[0]?.audience ?? 'A definir: valide com cinco dúvidas reais do público.',
    modalidades_recomendadas: e.modalities.map((m) => ({ modalidade: m.name, motivo: m.notes[0] ?? m.howTo, elegibilidade: m.eligibility })),
    melhor_live: {
      live_adequada_agora: liveOk,
      modalidade: top?.name ?? 'Produção de conteúdo sem LIVE',
      motivo: liveOk ? `Melhor combinação entre suas respostas e a dinâmica da modalidade (${top?.score}/100).` : 'Por agora, conteúdo gravado é mais adequado ao que você declarou.',
      formato: top?.howTo ?? 'Vídeos curtos editados.',
      dinamica: 'Blocos curtos, recapitulação do tema para quem chega e encerramento anunciando o próximo encontro.',
      preparacao: top?.preparation.slice(0, 5) ?? ['Defina 3 pilares de conteúdo'],
      alternativa: 'Vídeos curtos com o mesmo tema, levando o público para a próxima etapa quando houver acesso.',
    },
    evidencias_respostas: e.evidence.map((v) => ({ pergunta: v.question, resposta: v.answer.slice(0, 300), sustenta: v.supports })),
    pontos_fortes: e.strengths,
    pontos_desenvolvimento: e.gaps,
    nivel_preparacao: e.readiness,
    grau_confianca: e.confidence,
    restricoes_elegibilidade: restr,
    plano_sete_dias: e.plan.map((d) => ({ dia: d.day, titulo: d.title, acao: d.action })),
    perguntas_pendentes: e.pendingQuestions,
    fontes_consultadas: kb.slice(0, 5).map((k) => ({ id: k.id, titulo: k.titulo, url: k.url })),
    aviso_diagnostico_preliminar: 'Diagnóstico educacional preliminar, baseado apenas nas respostas declaradas. A interpretação personalizada por IA não estava disponível; este resultado vem das regras da metodologia ROTA. Não há garantia de crescimento, seguidores, presentes, vendas ou renda. Material independente, sem vínculo com o TikTok.',
  };
}
