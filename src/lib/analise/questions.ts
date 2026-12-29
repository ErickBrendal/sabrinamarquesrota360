// Análise de perfil PAPO TECH · Método ROTA — 31 perguntas em 7 etapas (formulário original da mentoria
// + etapa 6 de crescimento pago, pedida pela Sabrina para identificar perfis inflados por compra ou impulsionamento).
// Diferente da Bússola (autodiagnóstico automático): aqui a pessoa pede uma avaliação humana de Sabrina e Erick.

export interface AQ { id: string; step: number; label: string; help: string; type: 'single' | 'multi'; max?: number; options: string[] }
export const NAO_SEI = 'Ainda não sei / quero experimentar';
export const PREFIRO = 'Prefiro não responder';
export const NADA_PAGO = 'Não usei nada pago';
export const NENHUMA = 'Nenhuma delas';
const COMPRA = { nunca: 'Nunca comprei', seguidores: 'Já comprei seguidores', engajamento: 'Já comprei curtidas ou visualizações', ambos: 'Já comprei seguidores e engajamento' };
const PAGO = { nunca: 'Nunca usei', poucas: 'Usei o Promover algumas vezes', frequente: 'Uso o Promover com frequência', ads: 'Já fiz campanhas no TikTok Ads Manager' };
const ALCANCE = { soPagando: 'Melhorou só enquanto eu pagava', caiu: 'Caiu: os vídeos passaram a ter menos visualizações' };
const PRATICA = { grupos: 'Grupos de engajamento (curtir/comentar em troca)', sps: 'Sigo para seguir (seguir de volta)', sorteio: 'Sorteios para ganhar seguidores', lives: 'LIVEs de troca de seguidores', apps: 'Apps de seguidores automáticos' };
const VIEWS = { abaixo: 'Bem abaixo: poucas visualizações mesmo com muitos seguidores' };
/** Opções que anulam as outras na mesma pergunta. */
export const EXCLUSIVE = [NAO_SEI, 'Não tenho um limite definido', 'Não tenho dados ainda', 'Ainda não tenho nada', NADA_PAGO, NENHUMA];

export const STEPS = [
  { n: 1, title: 'Quem é você?', sub: 'Não precisa escolher um nicho ainda. Comece pelo que gosta e sabe fazer.' },
  { n: 2, title: 'Seu estilo de comunicação', sub: 'Encontre o formato que combina com sua energia e jeito de se expressar.' },
  { n: 3, title: 'Objetivos e monetização', sub: 'Separe o que você quer construir do que está preparado para fazer agora.' },
  { n: 4, title: 'Recursos e disponibilidade', sub: 'A recomendação precisa caber na sua rotina e no seu orçamento.' },
  { n: 5, title: 'Sua conta e ponto de partida', sub: 'Informe o que sabe. Não é necessário ter seguidores ou métricas para continuar.' },
  { n: 6, title: 'Crescimento pago e histórico da conta', sub: 'Seja sincero: ninguém julga. Compra de seguidores e impulsionamento mudam a leitura do perfil.' },
  { n: 7, title: 'Preferências e limites', sub: 'Ajuste o caminho às suas prioridades pessoais. Não há resposta certa.' },
] as const;

const m = (id: string, step: number, label: string, max: number, options: string[], help = `Escolha até ${max} opções.`): AQ => ({ id, step, label, help, type: 'multi', max, options });
const s = (id: string, step: number, label: string, options: string[]): AQ => ({ id, step, label, help: 'Escolha uma opção.', type: 'single', options });

export const ANALISE_QUESTIONS: AQ[] = [
  m('q1', 1, 'Quais assuntos realmente despertam seu interesse?', 3, ['Tecnologia, IA, apps e tutoriais', 'Jogos e universo gamer', 'Moda, beleza e autocuidado', 'Casa, rotina, família e organização', 'Receitas e gastronomia', 'Carreira, negócios e estudos', 'Arte, música, dança e criatividade', 'Esportes e hobbies', 'Humor, memes e diversão', 'Histórias, conselhos e conversas', 'Achados, produtos e avaliações', NAO_SEI], 'Escolha até 3, mesmo que não tenha experiência.'),
  m('q2', 1, 'Em que as pessoas costumam pedir sua ajuda?', 2, ['Resolver problemas técnicos', 'Ensinar ou explicar algo', 'Conversar, acolher ou conectar pessoas', 'Escolher ou avaliar produtos', 'Criar, cantar, atuar ou fazer rir', 'Esportes ou jogos', 'Receitas, organização ou atividades manuais', NAO_SEI]),
  m('q3', 1, 'Qual experiência você pode transformar em conteúdo?', 2, ['Experiência profissional ou formação', 'Hobby ou paixão pessoal', 'Vivências e aprendizados do cotidiano', 'Conhecimento de produtos e compras', 'Prática culinária ou artesanal', 'Nenhuma definida, quero aprender em público', NAO_SEI]),
  m('q4', 1, 'Com qual público você gostaria de conversar?', 2, ['Iniciantes que querem aprender', 'Pessoas que querem se divertir', 'Pessoas que procuram companhia ou histórias', 'Consumidores procurando boas escolhas', 'Fãs de uma paixão específica', NAO_SEI]),
  s('q5', 2, 'Como se sente diante da câmera?', ['Muito à vontade, gosto de aparecer', 'Gosto de aparecer quando tenho roteiro', 'Prefiro mostrar a tela, mãos ou gameplay', 'Ainda tenho vergonha e quero evoluir', NAO_SEI]),
  m('q6', 2, 'Qual situação parece mais natural para você?', 2, ['Explicar um assunto passo a passo', 'Improvisar e conversar com o chat', 'Entrevistar pessoas e fazer perguntas', 'Fazer brincadeiras e apresentações', 'Mostrar um produto ou experiência', 'Jogar, competir ou mostrar meu progresso', NAO_SEI]),
  s('q7', 2, 'Qual ritmo de transmissão combina com você?', ['Calmo, acolhedor e conversado', 'Organizado, temático e didático', 'Dinâmico, engraçado e espontâneo', 'Concentrado na atividade que estou realizando', NAO_SEI]),
  s('q8', 2, 'Como você se sente com convidados e competição?', ['Gosto de conversar com vários convidados', 'Gosto de disputas amistosas e desafios', 'Prefiro conduzir tudo sozinho', 'Aceitaria testar com alguém de confiança', 'Não tenho interesse em batalhas ou convidados', NAO_SEI]),
  m('q9', 3, 'O que você mais deseja nos próximos 90 dias?', 2, ['Criar uma comunidade e crescer', 'Ensinar e construir autoridade', 'Entreter e ser reconhecido', 'Vender produtos e gerar comissões', 'Ganhar com meus serviços ou cursos', 'Interagir em batalhas e lives com convidados', 'Descobrir o que funciona para mim']),
  s('q10', 3, 'O que você pensa sobre vender durante uma LIVE?', ['Gosto de demonstrar, comparar e responder dúvidas', 'Quero vender algo que eu produzo ou ensino', 'Aceito recomendar produtos úteis ocasionalmente', 'Prefiro não vender; quero audiência primeiro', NAO_SEI]),
  m('q11', 3, 'Você já possui algo para oferecer?', 2, ['Produtos físicos ou acesso a amostras', 'Serviço, conhecimento, curso ou e-book', 'Portfólio criativo ou uma habilidade', 'Ainda não tenho nada', NAO_SEI]),
  s('q12', 3, 'Como você lida com metas, exposição e pressão?', ['Gosto de desafio e competição saudável', 'Prefiro focar em qualidade e resultados graduais', 'Quero interagir sem depender de presentes', 'Gosto de vendas, sem prometer resultados', NAO_SEI]),
  s('q13', 4, 'Quantas horas por semana consegue dedicar?', ['Até 2 horas', '3 a 5 horas', '6 a 10 horas', 'Mais de 10 horas', NAO_SEI]),
  s('q14', 4, 'Quanto tempo consegue ficar em uma LIVE por sessão?', ['Até 20 minutos', '30 a 60 minutos', '60 a 120 minutos', 'Mais de 2 horas', 'Não sei ou ainda não faço LIVE']),
  m('q15', 4, 'Quais recursos você tem disponíveis?', 3, ['Só celular e internet', 'Celular e iluminação/microfone', 'Computador e captura de tela', 'Espaço para mostrar produtos', 'Instrumentos, materiais ou ambiente de prática', NAO_SEI]),
  s('q16', 4, 'Quanto deseja investir inicialmente?', ['Nenhum valor, usar o que já tenho', 'Até R$ 100', 'R$ 101 a R$ 300', 'Acima de R$ 300, se fizer sentido', NAO_SEI]),
  s('q17', 5, 'Qual sua situação hoje?', ['Ainda vou criar minha conta', 'Tenho conta, mas quase não publico', 'Publico, mas não tenho nicho definido', 'Já faço lives, mas busco outro modelo', 'Já vendo ou monetizo e quero melhorar']),
  s('q18', 5, 'Quantos seguidores tem aproximadamente?', ['Não tenho / não sei', 'Até 999', '1.000 a 4.999', '5.000 a 19.999', '20.000 ou mais']),
  m('q19', 5, 'O que parece funcionar melhor no seu perfil hoje?', 2, ['Tutoriais e dicas', 'Conversas e histórias', 'Humor, performance e jogos', 'Produtos e reviews', 'Batalhas e interação entre criadores', 'Não tenho dados ainda']),
  s('q20', 5, 'Você já verificou se sua conta está habilitada para LIVE e Shop?', ['LIVE e Shop disponíveis', 'Apenas LIVE disponível', 'Apenas Shop disponível', 'Nenhum disponível', 'Não sei / preciso verificar']),
  s('q25', 6, 'Você já comprou seguidores, curtidas ou visualizações (sites, apps ou pacotes)?', [COMPRA.nunca, COMPRA.seguidores, COMPRA.engajamento, COMPRA.ambos, PREFIRO]),
  s('q26', 6, 'Já usou impulsionamento pago no TikTok (Promover ou TikTok Ads)?', [PAGO.nunca, PAGO.poucas, PAGO.frequente, PAGO.ads, 'Não sei / não lembro']),
  m('q27', 6, 'Qual era o objetivo da compra ou do impulsionamento?', 2, ['Ganhar seguidores', 'Mais visualizações nos vídeos', 'Mais visitas ao perfil', 'Levar pessoas para a LIVE', 'Vender produto ou link', NADA_PAGO]),
  s('q28', 6, 'Quanto já investiu nisso, somando tudo?', ['Nada', 'Até R$ 100', 'R$ 101 a R$ 500', 'R$ 501 a R$ 2.000', 'Mais de R$ 2.000', PREFIRO]),
  s('q29', 6, 'O que aconteceu com o alcance depois?', [NADA_PAGO, 'Melhorou e se manteve', ALCANCE.soPagando, 'Não mudou nada', ALCANCE.caiu, 'Não sei avaliar']),
  m('q30', 6, 'Você já participou de alguma destas práticas?', 3, [PRATICA.grupos, PRATICA.sps, PRATICA.sorteio, PRATICA.lives, PRATICA.apps, NENHUMA], 'Escolha até 3.'),
  s('q31', 6, 'Hoje, como estão as visualizações em relação ao número de seguidores?', [VIEWS.abaixo, 'Parecidas com o que eu esperava', 'Acima: os vídeos alcançam além dos seguidores', 'Não sei avaliar']),
  m('q21', 7, 'Qual tipo de conteúdo você quer ser lembrado por?', 2, ['Conhecimento útil e confiável', 'Acolhimento e conexões', 'Diversão e criatividade', 'Boas recomendações e demonstrações', 'Desafios e espírito de equipe', 'Autenticidade e jornada pessoal', NAO_SEI]),
  m('q22', 7, 'O que você prefere evitar?', 6, ['Exposição de rotina pessoal', 'Competição ou batalha', 'Vendas diretas', 'Convidados e múltiplas janelas', 'Aparecer na câmera', 'Não tenho um limite definido'], 'Usaremos as restrições para ajustar as recomendações.'),
  m('q23', 7, 'Qual experimento você toparia fazer esta semana?', 2, ['Mini aula com uma dica útil', 'Bate-papo temático com perguntas', 'Entrevista com um convidado', 'Jogar, cantar ou apresentar um desafio', 'Demonstrar um produto com honestidade', 'Batalha amistosa com regras claras', 'Mostrar um projeto ou rotina', NAO_SEI]),
  s('q24', 7, 'Com que frequência pretende publicar?', ['1 vez por semana', '2 a 3 vezes por semana', '4 a 5 vezes por semana', 'Todos os dias, se conseguir', NAO_SEI]),
];

export type AnaliseAnswers = Record<string, string | string[]>;

/** Valida e normaliza: só opções existentes, respeita máximo, exige todas as 24. */
export function sanitizeAnswers(raw: unknown): { ok: true; answers: AnaliseAnswers } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Respostas ausentes' };
  const r = raw as Record<string, unknown>; const out: AnaliseAnswers = {};
  for (const q of ANALISE_QUESTIONS) {
    const v = r[q.id];
    if (q.type === 'single') {
      if (typeof v !== 'string' || !q.options.includes(v)) return { ok: false, error: `Responda a pergunta ${q.id.slice(1)}` };
      out[q.id] = v;
    } else {
      const arr = Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && q.options.includes(x)))] : [];
      if (!arr.length) return { ok: false, error: `Responda a pergunta ${q.id.slice(1)}` };
      out[q.id] = arr.slice(0, q.max ?? arr.length);
    }
  }
  return { ok: true, answers: out };
}

// ---------- Resumo automático (regras fixas; orienta a conversa, não substitui a análise humana) ----------
const NICHE: Record<string, string> = {
  'Tecnologia, IA, apps e tutoriais': 'Tecnologia, IA e ferramentas digitais', 'Jogos e universo gamer': 'Games e cultura gamer', 'Moda, beleza e autocuidado': 'Beleza, moda e autocuidado',
  'Casa, rotina, família e organização': 'Casa, rotina e lifestyle', 'Receitas e gastronomia': 'Gastronomia e receitas', 'Carreira, negócios e estudos': 'Carreira, negócios e estudos',
  'Arte, música, dança e criatividade': 'Arte, música e performance', 'Esportes e hobbies': 'Esportes e hobbies', 'Humor, memes e diversão': 'Humor e entretenimento',
  'Histórias, conselhos e conversas': 'Conversas, histórias e conselhos', 'Achados, produtos e avaliações': 'Achados e reviews de produtos',
};
const LIVE_FROM: Record<string, string> = {
  'Explicar um assunto passo a passo': 'LIVE educativa / demonstração', 'Improvisar e conversar com o chat': 'Bate-papo e comunidade', 'Entrevistar pessoas e fazer perguntas': 'Entrevistas e convidados',
  'Fazer brincadeiras e apresentações': 'Entretenimento e performance', 'Mostrar um produto ou experiência': 'LIVE Shop / demonstração de produtos', 'Jogar, competir ou mostrar meu progresso': 'Gameplay e desafios',
  'Mini aula com uma dica útil': 'LIVE educativa / demonstração', 'Bate-papo temático com perguntas': 'Bate-papo e comunidade', 'Entrevista com um convidado': 'Entrevistas e convidados',
  'Jogar, cantar ou apresentar um desafio': 'Gameplay e desafios', 'Demonstrar um produto com honestidade': 'LIVE Shop / demonstração de produtos', 'Batalha amistosa com regras claras': 'Batalhas e competições amistosas',
  'Mostrar um projeto ou rotina': 'Bastidores e rotina',
};
export interface AnaliseSummary { nichos: string[]; formatoLive: string; monetizacao: string; rota: 'LIVE' | 'CONTENT' | 'SHOP' | 'BUSINESS' | 'GROWTH' | 'IA'; momento: string; alertas: string[]; crescimentoPago?: string }

function paidGrowth(a: AnaliseAnswers, arr: (k: string) => string[]): string | null {
  if (a.q25 === undefined && a.q26 === undefined) return null;
  const comprou = [COMPRA.seguidores, COMPRA.engajamento, COMPRA.ambos].includes(a.q25 as string);
  const artificial = arr('q30').some((x) => [PRATICA.apps, PRATICA.lives, PRATICA.sps, PRATICA.grupos].includes(x));
  const pago = [PAGO.poucas, PAGO.frequente, PAGO.ads].includes(a.q26 as string);
  if (comprou || artificial) return pago ? 'Engajamento artificial + impulsionamento pago' : 'Engajamento artificial (compra ou troca)';
  if (pago) return 'Impulsionamento pago oficial';
  if (a.q25 === PREFIRO) return 'Não informou sobre compra';
  return 'Orgânico';
}

export function summarize(a: AnaliseAnswers): AnaliseSummary {
  const arr = (k: string) => (Array.isArray(a[k]) ? (a[k] as string[]) : a[k] ? [a[k] as string] : []);
  const nichos = arr('q1').map((x) => NICHE[x]).filter(Boolean);
  const avoid = arr('q22');
  const score: Record<string, number> = {};
  for (const x of [...arr('q6'), ...arr('q23')]) { const f = LIVE_FROM[x]; if (f) score[f] = (score[f] ?? 0) + 1; }
  if (avoid.includes('Competição ou batalha')) delete score['Batalhas e competições amistosas'];
  if (avoid.includes('Vendas diretas')) delete score['LIVE Shop / demonstração de produtos'];
  if (avoid.includes('Convidados e múltiplas janelas')) delete score['Entrevistas e convidados'];
  const formatoLive = Object.entries(score).sort((x, y) => y[1] - x[1])[0]?.[0] ?? 'Explorar formatos diferentes';
  const q9 = arr('q9'), q10 = a.q10 as string, q11 = arr('q11');
  // Quem declara "prefiro não vender" e não pede venda nos objetivos começa por audiência, mesmo tendo algo para oferecer.
  const audienceFirst = q10 === 'Prefiro não vender; quero audiência primeiro' && !q9.includes('Vender produtos e gerar comissões') && !q9.includes('Ganhar com meus serviços ou cursos');
  const monetizacao = audienceFirst ? 'Construção de audiência primeiro'
    : q9.includes('Vender produtos e gerar comissões') || q10 === 'Gosto de demonstrar, comparar e responder dúvidas' ? 'Afiliados / TikTok Shop'
    : q9.includes('Ganhar com meus serviços ou cursos') || q11.includes('Serviço, conhecimento, curso ou e-book') ? 'Produtos próprios e serviços'
    : q9.includes('Interagir em batalhas e lives com convidados') ? 'Presentes e apoio da comunidade'
    : 'Construção de audiência primeiro';
  const camOff = a.q5 === 'Prefiro mostrar a tela, mãos ou gameplay' || avoid.includes('Aparecer na câmera');
  const rota = monetizacao === 'Afiliados / TikTok Shop' ? 'SHOP' : monetizacao === 'Produtos próprios e serviços' ? 'BUSINESS'
    : !camOff && (a.q14 === '60 a 120 minutos' || a.q14 === 'Mais de 2 horas' || formatoLive.startsWith('Bate-papo')) ? 'LIVE' : 'CONTENT';
  const alertas: string[] = [];
  if (a.q20 === 'Não sei / preciso verificar' || a.q20 === 'Nenhum disponível') alertas.push('Verificar no app a elegibilidade de LIVE e Shop antes de planejar esses formatos.');
  if (rota === 'SHOP' && a.q20 !== 'LIVE e Shop disponíveis' && a.q20 !== 'Apenas Shop disponível') alertas.push('Quer vender, mas o Shop não está confirmado na conta.');
  if (a.q13 === 'Até 2 horas' && (a.q24 === 'Todos os dias, se conseguir' || a.q24 === '4 a 5 vezes por semana')) alertas.push('Frequência desejada maior do que o tempo disponível.');
  if (camOff) alertas.push('Prefere não aparecer: priorizar formatos com tela, mãos ou narração.');
  // Etapa 6 · crescimento pago (análises antigas não têm essas respostas)
  const crescimentoPago = paidGrowth(a, arr);
  if (crescimentoPago) {
    const comprou = [COMPRA.seguidores, COMPRA.engajamento, COMPRA.ambos].includes(a.q25 as string);
    const artificial = arr('q30').some((x) => [PRATICA.apps, PRATICA.lives, PRATICA.sps, PRATICA.grupos].includes(x));
    if (comprou) alertas.push('Comprou seguidores ou engajamento: parte da base pode não ser real nem engajar, o que derruba a taxa de engajamento. Comprar engajamento vai contra as Diretrizes da Comunidade do TikTok. Avaliar a audiência real antes de qualquer estratégia.');
    if (artificial) alertas.push('Participou de trocas ou apps de seguidores: seguidores que não se interessam pelo tema tendem a não assistir. Comparar visualizações e seguidores nos últimos vídeos.');
    if (a.q29 === ALCANCE.soPagando) alertas.push('Alcance dependente de mídia paga: o conteúdo orgânico ainda não se sustenta sozinho.');
    if (a.q29 === ALCANCE.caiu || a.q31 === VIEWS.abaixo) alertas.push('Sinais de perfil "flopado": visualizações baixas para o tamanho da base. Pedir prints do TikTok Studio (visualizações e engajamento dos últimos 30 dias) na conversa.');
    if (arr('q27').includes('Ganhar seguidores') && [PAGO.poucas, PAGO.frequente, PAGO.ads].includes(a.q26 as string)) alertas.push('Impulsionou com objetivo de ganhar seguidores: conferir se esses seguidores engajam antes de investir de novo.');
  }
  return { nichos: nichos.length ? nichos : ['Nicho em exploração'], formatoLive, monetizacao, rota, momento: (a.q17 as string) ?? '—', alertas, ...(crescimentoPago ? { crescimentoPago } : {}) };
}
