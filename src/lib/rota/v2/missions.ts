import type { Answers, RouteId } from '../types';
import type { EligibilityState, Mission, ModalityEvalV2 } from './types';

// Primeira missão: simples, personalizada, executável e nunca dependente de recurso indisponível.

const mins = (a: Answers) => (a.horas === 'ate2' ? 20 : a.horas === '3a5' ? 30 : 45);
const topic = (a: Answers) => {
  const d = typeof a.b2_dominio === 'string' && a.b2_dominio.trim() && !/^(ainda\s+)?n[aã]o\s+sei/i.test(a.b2_dominio.trim()) ? a.b2_dominio.trim().slice(0, 60) : null;
  return d ?? 'um assunto que você conhece';
};

export function buildMission(a: Answers, start: RouteId, el: EligibilityState, mods: ModalityEvalV2[]): Mission {
  const reserved = a.exposicao === 'sem_rosto' || a.exposicao === 'nao_aparecer';
  const t = topic(a);
  const m = mins(a);

  if (reserved && (start === 'CONTENT' || start === 'IA' || start === 'GROWTH')) {
    return {
      id: 'tutorial_tela', title: `Produza um tutorial curto por gravação de tela sobre ${t}`,
      why: 'Respeita sua preferência de não aparecer e mostra valor logo no primeiro vídeo.',
      steps: ['Escolha uma tarefa que você sabe fazer em até 3 passos', 'Esconda notificações e dados pessoais', 'Grave a tela e narre ou escreva legendas', 'Publique ou guarde como rascunho'],
      doneWhen: 'Você tem um vídeo de até 60 segundos pronto, publicado ou em rascunho.', minutes: m,
    };
  }
  if (start === 'LIVE' && el === 'acesso_declarado') {
    const mod = mods.find((x) => x.family === 'live');
    return {
      id: 'abertura_live', title: `Prepare e ensaie a abertura da sua ${mod?.name ?? 'LIVE'}`,
      why: 'Os primeiros minutos definem se as pessoas ficam. Ensaiar reduz a insegurança.',
      steps: ['Escreva o tema e a promessa da LIVE em uma frase', 'Liste 3 perguntas para puxar o chat', 'Grave um ensaio de 2 minutos no celular, sem publicar', 'Assista e ajuste uma coisa'],
      doneWhen: 'Você gravou um ensaio da abertura e anotou o que vai mudar.', minutes: m,
    };
  }
  if (start === 'SHOP' && el === 'acesso_declarado') {
    return {
      id: 'demo_produto', title: 'Grave uma demonstração honesta de um produto que você já usa',
      why: 'Confiança vem de teste real. Um produto conhecido evita exagero.',
      steps: ['Escolha 1 produto que você usa há pelo menos uma semana', 'Anote 2 prós, 1 contra e para quem não serve', 'Grave 30 a 45 segundos mostrando o produto funcionando', 'Revise as regras de conteúdo comercial antes de publicar'],
      doneWhen: 'Você tem uma demonstração gravada com prós, contras e para quem não serve.', minutes: m,
    };
  }
  if (start === 'GROWTH') {
    return {
      id: 'linha_base', title: 'Registre sua linha de base no TikTok Studio',
      why: 'Sem ponto de partida não dá para saber se algo melhorou.',
      steps: ['Abra o TikTok Studio', 'Anote visualizações e retenção dos últimos 10 vídeos', 'Calcule a mediana de visualizações', 'Escreva uma hipótese para testar nesta semana'],
      doneWhen: 'Você tem uma planilha com 10 vídeos e uma hipótese escrita.', minutes: m,
    };
  }
  if (start === 'IA') {
    return {
      id: 'ideias_ia', title: 'Use IA para gerar 10 ideias de vídeo e valide 3 com fatos',
      why: 'Mostra o ganho de tempo da IA sem abrir mão da verificação.',
      steps: [`Peça 10 ideias de vídeo sobre ${t} para o seu público`, 'Escolha 3 e confira cada fato em uma fonte confiável', 'Reescreva o melhor roteiro com a sua voz', 'Anote quanto tempo levou'],
      doneWhen: 'Você tem 3 ideias verificadas e 1 roteiro reescrito.', minutes: m,
    };
  }
  if (start === 'BUSINESS') {
    return {
      id: 'promessa', title: 'Escreva sua promessa de uma linha e 3 dúvidas do seu público',
      why: 'Posicionamento claro orienta conteúdo, oferta e atendimento.',
      steps: ['Complete: ajudo [público] a [resultado] por meio de [formato]', 'Liste 3 dúvidas reais que você já ouviu', 'Transforme a melhor dúvida em roteiro de 30 segundos'],
      doneWhen: 'Promessa escrita, 3 dúvidas listadas e 1 roteiro pronto.', minutes: m,
    };
  }
  // CONTENT (padrão) e rotas que ainda dependem de acesso
  const shopPrep = Array.isArray(a.objetivos) && (a.objetivos.includes('afiliado') || a.objetivos.includes('demonstrar')) && a.acesso_shop !== 'sim';
  if (shopPrep) {
    return {
      id: 'shop_preparo', title: 'Crie um vídeo educativo comparando dois produtos que você já usa e confira sua elegibilidade ao Shop',
      why: 'Você prepara a Rota SHOP sem simular vendas nem contornar requisitos.',
      steps: ['Abra o app e confira os requisitos do TikTok Shop para sua conta', 'Escolha dois produtos que você já usa', 'Grave uma comparação honesta de 30 a 45 segundos, sem link de venda', 'Anote dúvidas que aparecerem nos comentários'],
      doneWhen: 'Você conferiu a elegibilidade e tem uma comparação gravada.', minutes: m,
    };
  }
  return {
    id: 'primeiro_video', title: `Grave um vídeo respondendo uma dúvida sobre ${t}`,
    why: 'Responder uma dúvida real é o jeito mais simples de começar com valor.',
    steps: ['Anote uma dúvida que as pessoas já te fizeram', 'Comece o vídeo repetindo a dúvida em uma frase', 'Responda em até 3 passos', 'Termine convidando para a próxima dúvida'],
    doneWhen: 'Você tem um vídeo de até 60 segundos gravado.', minutes: m,
  };
}
