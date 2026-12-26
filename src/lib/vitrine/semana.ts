// Semana da Vitrine — estrutura original da Sabrina Marques (cronograma semanal dos stories, SEG a DOM; LIVE diária das 19h às 22h30).
// Duas trilhas: essencial (pouco tempo) e intensiva (acompanha a programação completa). Participar das lives é opcional.

export interface DiaVitrine {
  dia: 'SEG' | 'TER' | 'QUA' | 'QUI' | 'SEX' | 'SAB' | 'DOM';
  tema: string;
  missao: string;
  essencial: string[]; // ~15 minutos
  intensiva: string[]; // programação completa
  semAcessoShop: string; // preparação sem simular vendas
  indicador: string;
  material: string; // referência ao e-book
}

export const LIVE_HORARIO = { inicio: '19h', fim: '22h30', diaria: true } as const;

export const SEMANA: DiaVitrine[] = [
  {
    dia: 'SEG', tema: 'Do zero à liberação da vitrine', missao: 'Saber exatamente o que falta para liberar a sua vitrine.',
    essencial: ['Abra o app e veja os requisitos atuais do TikTok Shop para criador afiliado', 'Anote o que você já cumpre e o que falta'],
    intensiva: ['Faça o essencial', 'Revise bio, foto e nome do perfil para deixar claro o que você indica', 'Acompanhe a LIVE do dia com sua lista de dúvidas'],
    semAcessoShop: 'Registre o que falta e planeje conteúdos educativos para cumprir os requisitos de forma legítima.',
    indicador: 'Requisitos cumpridos x pendentes', material: 'E-book p. 22',
  },
  {
    dia: 'TER', tema: 'Vitrine, produtos e amostras', missao: 'Escolher 3 produtos que você conhece e poderia demonstrar com honestidade.',
    essencial: ['Liste 3 produtos que você já usa', 'Para cada um: 2 prós, 1 contra e para quem não serve'],
    intensiva: ['Faça o essencial', 'Pesquise como solicitar amostras pelos canais oficiais', 'Monte a ficha de cada produto'],
    semAcessoShop: 'Use os mesmos 3 produtos para vídeos de review educativos, sem link de venda.',
    indicador: 'Fichas de produto completas', material: 'E-book p. 23–25',
  },
  {
    dia: 'QUA', tema: 'Saúde da conta, diretrizes e violações', missao: 'Conferir a saúde da conta antes de vender.',
    essencial: ['Abra o status da conta no app e veja se há avisos', 'Leia o mapa de risco do e-book'],
    intensiva: ['Faça o essencial', 'Revise suas 10 últimas publicações com o checklist de conformidade', 'Corrija ou arquive o que estiver em risco'],
    semAcessoShop: 'Mesma tarefa: conta saudável é pré-requisito para qualquer rota.',
    indicador: 'Avisos ativos (meta: zero)', material: 'E-book p. 11 e 31',
  },
  {
    dia: 'QUI', tema: 'Live Shop, vídeos POV e TikTok Studio', missao: 'Planejar uma demonstração (vídeo POV ou LIVE) e saber onde medir.',
    essencial: ['Escreva o roteiro de um vídeo POV de 30 segundos', 'Encontre no TikTok Studio onde ver cliques e retenção'],
    intensiva: ['Faça o essencial', 'Grave o POV', 'Se tiver acesso, planeje uma Live Shop curta com 1 a 3 produtos'],
    semAcessoShop: 'Grave o POV como conteúdo educativo, sem simular venda ao vivo.',
    indicador: 'Retenção do POV', material: 'E-book p. 25 e 32',
  },
  {
    dia: 'SEX', tema: 'Gancho, CTA, descrição e agendamento', missao: 'Deixar 3 publicações prontas e agendadas.',
    essencial: ['Escreva 3 ganchos diferentes para o mesmo produto', 'Agende 1 publicação'],
    intensiva: ['Faça o essencial', 'Escreva descrições com CTA claro e honesto', 'Agende 3 publicações para a próxima semana'],
    semAcessoShop: 'Agende conteúdos educativos com CTA para seguir o perfil.',
    indicador: 'Publicações agendadas', material: 'E-book p. 17 e 41',
  },
  {
    dia: 'SAB', tema: 'Tema livre', missao: 'Revisar a semana com calma.',
    essencial: ['Anote o que funcionou e o que travou'], intensiva: ['Faça o essencial', 'Assista à LIVE do dia se quiser e leve uma dúvida'],
    semAcessoShop: 'Revise o plano de preparação.', indicador: 'Dificuldades registradas', material: 'E-book p. 42',
  },
  {
    dia: 'DOM', tema: 'Tema livre', missao: 'Planejar a próxima semana.',
    essencial: ['Escolha a principal tarefa da próxima semana'], intensiva: ['Faça o essencial', 'Faça o check-in semanal na Rota Viva'],
    semAcessoShop: 'Defina o próximo requisito a trabalhar.', indicador: 'Próximo passo definido', material: 'E-book p. 37',
  },
];
