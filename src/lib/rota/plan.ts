import type { Answers, EngineResult, ModalityScore, PlanDay, RouteScore } from './types';

// Plano inicial de 7 dias: ações simples, concretas e compatíveis com a disponibilidade.

export const PLANS: Record<string, [string, string][]> = {
  LIVE: [
    ['Prepare o perfil', 'Bio com quem você ajuda, o que entrega e o horário da live. Fixe um vídeo de apresentação.'],
    ['Confira o acesso', 'Veja no app se o recurso LIVE está disponível e revise as regras de LIVE.'],
    ['Roteiro da primeira live', 'Defina tema, abertura, 5 perguntas-guia e encerramento anunciando a próxima.'],
    ['Vídeo-convite', 'Grave um vídeo curto convidando para a live, com tema e horário.'],
    ['Live curta', 'Faça uma live de 30 a 45 minutos ou, sem acesso, grave a mesma dinâmica em vídeo.'],
    ['Corte os melhores momentos', 'Transforme 2 trechos da live em vídeos curtos.'],
    ['Revise e anote', 'Anote permanência, comentários e o que repetir na próxima semana.'],
  ],
  CONTENT: [
    ['Defina 3 pilares', 'Escolha 3 temas fixos e escreva uma promessa editorial de uma linha.'],
    ['Liste 10 ideias', 'Transforme dúvidas reais do público em 10 títulos de vídeo.'],
    ['Grave em lote', 'Grave 3 vídeos curtos com gancho nos 3 primeiros segundos.'],
    ['Publique o 1º', 'Publique com legenda que repete a dúvida como alguém buscaria.'],
    ['Publique o 2º', 'Teste um gancho diferente no mesmo tema.'],
    ['Responda comentários', 'Responda os comentários e transforme uma pergunta em vídeo.'],
    ['Revise', 'Compare retenção e compartilhamentos dos vídeos da semana.'],
  ],
  GROWTH: [
    ['Linha de base', 'Anote seguidores, mediana de views dos últimos 10 vídeos e frequência.'],
    ['Uma hipótese', 'Escreva uma hipótese de teste: “gancho com pergunta retém mais que afirmação”.'],
    ['Vídeo A', 'Publique o vídeo A do teste.'],
    ['Vídeo B', 'Publique o vídeo B, mesmo tema e duração, outro gancho.'],
    ['Leia o TikTok Studio', 'Compare retenção, comentários relevantes e novos seguidores.'],
    ['Registre', 'Monte uma planilha simples com data, tema, gancho e resultados.'],
    ['Decida', 'Repita o que funcionou e defina a hipótese da próxima semana.'],
  ],
  SHOP: [
    ['Confira elegibilidade', 'Veja no app os requisitos do TikTok Shop para a sua conta.'],
    ['Escolha 3 produtos', 'Use só produtos que conhece; anote prós, contras e para quem não servem.'],
    ['Revise as regras', 'Leia a política de conteúdo do Shop e os rótulos de conteúdo comercial.'],
    ['Vídeo de demonstração', 'Grave o produto real funcionando em 20 a 30 segundos.'],
    ['Vídeo POV', 'Mostre o produto resolvendo uma situação do dia a dia.'],
    ['Responda objeções', 'Transforme dúvidas de comentários em um vídeo de perguntas e respostas.'],
    ['Revise', 'Analise cliques e comentários; sem acesso ao Shop, siga com conteúdo educativo.'],
  ],
  IA: [
    ['Escolha 2 ferramentas', 'Escolha uma ferramenta de texto e uma de edição para testar.'],
    ['Prompt de ideias', 'Peça 15 ideias de vídeo a partir dos seus temas e escolha 5.'],
    ['Roteiro com IA', 'Gere um roteiro, revise fatos e reescreva com a sua voz.'],
    ['Grave e publique', 'Publique um tutorial curto mostrando o antes e depois.'],
    ['Rótulo e transparência', 'Revise quando rotular conteúdo gerado por IA realista.'],
    ['Automatize uma tarefa', 'Crie um modelo reutilizável de legenda ou roteiro.'],
    ['Revise', 'Meça o tempo poupado e a qualidade percebida pelo público.'],
  ],
  BUSINESS: [
    ['Posicionamento', 'Complete: ajudo [público] a [resultado] por meio de [formato].'],
    ['Necessidades', 'Liste 10 dúvidas reais do seu público.'],
    ['Vídeo de autoridade', 'Grave um vídeo resolvendo uma dessas dúvidas com clareza.'],
    ['Prova honesta', 'Conte um caso real com contexto, sem prometer resultado.'],
    ['Oferta mínima', 'Esboce um serviço ou produto simples e o que ele não inclui.'],
    ['Conversa', 'Converse com 3 pessoas do público sobre a necessidade.'],
    ['Revise', 'Anote oportunidades qualificadas e ajuste a promessa.'],
  ],
};

export function buildPlan(a: Answers, primary: RouteScore | null, mods: ModalityScore[], readiness: EngineResult['readiness']): PlanDay[] {
  if (!primary) return [];
  let key = primary.route as string;
  // Sem aparecer: LIVE vira CONTENT na semana 1
  if (key === 'LIVE' && a.exposicao === 'nao_aparecer') key = 'CONTENT';
  const base = PLANS[key];
  const minutes = a.horas === 'ate2' ? 15 : a.horas === '3a5' ? 30 : 45;
  const plan = base.map(([title, action], i) => ({ day: i + 1, title, action, minutes }));
  if (a.horas === 'ate2') {
    // frequência sustentável: dias 3 e 5 viram dias de descanso ativo
    plan[2] = { day: 3, title: 'Pausa planejada', action: 'Só observe 3 perfis de referência e anote ideias. Sem gravar.', minutes: 10 };
  }
  if (readiness === 'inicial') {
    plan[0].action += ' Se ainda não tem perfil, crie a conta com nome claro e foto nítida.';
  }
  const topMod = mods[0];
  if (topMod && key === 'LIVE') {
    plan[2].action = `${plan[2].action} Modalidade sugerida: ${topMod.name}.`;
  }
  return plan;
}
