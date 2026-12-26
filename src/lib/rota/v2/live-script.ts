import type { ModalityDetail } from './types';

// Simulador da primeira LIVE: roteiro personalizado a partir do "Roteiro de LIVE · 45 minutos" do e-book (p. 19),
// adaptado à modalidade recomendada e à duração escolhida. Não transmite nada: é só ensaio.

export interface LiveBlock { from: number; to: number; title: string; say: string; tip: string }
export interface LiveScript { title: string; duration: number; blocks: LiveBlock[]; questions: string[]; rules: string[]; afterwards: string[] }

const BASE = [
  { share: 5 / 45, title: 'Entrada e promessa', say: 'Bem-vindo! Hoje vamos falar de [tema] e, no final, você vai sair com [entrega]. Se chegou agora, me conta sua maior dúvida.', tip: 'Reapresente o tema para quem chega, sem repetir a mesma frase o tempo todo.' },
  { share: 10 / 45, title: 'Primeiro bloco', say: 'Explique um conceito e mostre um exemplo real. Faça uma pergunta de escolha simples para o chat.', tip: 'Responda comentários relevantes e evite silêncio prolongado.' },
  { share: 10 / 45, title: 'Segundo bloco', say: 'Demonstre uma técnica, convide alguém quando fizer sentido ou proponha um minidesafio sem risco.', tip: 'O moderador sinaliza dúvidas repetidas, abuso e dados pessoais.' },
  { share: 13 / 45, title: 'Interação guiada', say: 'Perguntas e respostas: conecte histórias do público ao tema. Se desviar: "vamos voltar ao assunto, depois conversamos sobre isso".', tip: 'Não pressione ninguém a gastar.' },
  { share: 7 / 45, title: 'Síntese e próximo passo', say: 'Recapitule três aprendizados, anuncie a próxima LIVE e convide quem se interessou a seguir.', tip: 'Agradeça toda participação, com ou sem presentes.' },
];

export function buildLiveScript(modality: { name: string; detail: ModalityDetail }, topic: string, duration: 20 | 45 | 60): LiveScript {
  const t = topic.trim() || 'o seu tema';
  let acc = 0;
  const blocks: LiveBlock[] = BASE.map((b) => {
    const len = Math.max(2, Math.round(b.share * duration));
    const from = acc; acc += len;
    return { from, to: acc, title: b.title, say: b.say.replace('[tema]', t).replace('[entrega]', 'uma ação prática para usar hoje'), tip: b.tip };
  });
  blocks[blocks.length - 1].to = duration; // fecha exatamente no tempo escolhido
  const structure = modality.detail.structure;
  if (structure.length >= 3) { blocks[1].say = `${structure[1]}. ${blocks[1].say}`; blocks[2].say = `${structure[2]}. ${blocks[2].say}`; }
  return {
    title: modality.detail.exampleTitle.replace(/\[(tema|produto|produtos|jogo|ferramenta|tarefa|situação do seu nicho)\]/gi, t),
    duration,
    blocks,
    questions: [
      `Qual é a sua maior dúvida sobre ${t}?`,
      `Você prefere A ou B quando o assunto é ${t}? Responde aqui.`,
      'Quem aqui já tentou isso? Conta como foi.',
      'Qual parte foi mais útil até agora?',
      'O que você quer ver na próxima LIVE?',
    ],
    rules: modality.detail.safety,
    afterwards: ['Anote permanência, comentários e o que repetir', 'Separe 2 trechos para virar vídeos curtos', 'Registre incidentes de moderação, se houver'],
  };
}
