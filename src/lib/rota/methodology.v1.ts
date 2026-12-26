import type { Condition, Methodology, Option, Question, Signal } from './types';

// Metodologia ROTA — versão 1.0.0 (dez/2026)
// Fonte autoral: e-book "Rota do Criador 360°" (Bússola do Criador, seis rotas) e briefing da plataforma.
// Pesos e faixas são HIPÓTESES METODOLÓGICAS da consultoria, a calibrar com resultados reais.
// Não representam métricas oficiais do TikTok.

const yn: Option[] = [
  { value: 'sim', label: 'Sim' },
  { value: 'nao', label: 'Não' },
];
const ynu: Option[] = [...yn, { value: 'nao_sei', label: 'Não sei', unknown: true }];
const adult = { q: 'maior18', op: 'eq', value: 'sim' } as const;
const hasTikTok: Condition = { all: [adult, { q: 'tem_tiktok', op: 'eq', value: 'sim' }] };

const scale = (id: string, label: string, help?: string): Question => ({
  id,
  block: 4,
  type: 'scale',
  label,
  help: help ?? '0 = nada · 1 = pouco · 2 = em desenvolvimento · 3 = consigo · 4 = totalmente',
  showIf: adult,
});

export const OBJECTIVES: Option[] = [
  { value: 'nicho', label: 'Descobrir meu nicho' },
  { value: 'crescer', label: 'Crescer no TikTok' },
  { value: 'comunidade', label: 'Construir uma comunidade' },
  { value: 'conhecer_pessoas', label: 'Conhecer novas pessoas' },
  { value: 'fazer_lives', label: 'Fazer lives' },
  { value: 'entretenimento', label: 'Trabalhar com entretenimento' },
  { value: 'batalhas', label: 'Fazer batalhas' },
  { value: 'educacional', label: 'Produzir conteúdo educacional' },
  { value: 'demonstrar', label: 'Demonstrar produtos' },
  { value: 'afiliado', label: 'Trabalhar como afiliado' },
  { value: 'monetizar', label: 'Monetizar conteúdo' },
  { value: 'marca_pessoal', label: 'Desenvolver uma marca pessoal' },
  { value: 'divulgar_negocio', label: 'Divulgar meu negócio' },
  { value: 'aprender_ia', label: 'Aprender inteligência artificial' },
  { value: 'jogos', label: 'Trabalhar com jogos' },
  { value: 'profissional', label: 'Tornar-me criador profissional' },
  { value: 'nao_sei', label: 'Ainda não sei', unknown: true },
];

export const INTERESTS: Option[] = [
  { value: 'tecnologia', label: 'Tecnologia' },
  { value: 'ia', label: 'Inteligência artificial' },
  { value: 'beleza', label: 'Beleza' },
  { value: 'moda', label: 'Moda' },
  { value: 'games', label: 'Games' },
  { value: 'musica', label: 'Música' },
  { value: 'culinaria', label: 'Culinária' },
  { value: 'humor', label: 'Humor' },
  { value: 'historias', label: 'Histórias' },
  { value: 'entretenimento', label: 'Entretenimento' },
  { value: 'educacao', label: 'Educação' },
  { value: 'carreira', label: 'Carreira' },
  { value: 'empreendedorismo', label: 'Empreendedorismo' },
  { value: 'noticias', label: 'Notícias' },
  { value: 'esportes', label: 'Esportes' },
  { value: 'produtos', label: 'Produtos' },
  { value: 'estilo_vida', label: 'Estilo de vida' },
  { value: 'conversas', label: 'Conversas e amizades' },
  { value: 'outros', label: 'Outros' },
];

export const CHALLENGES: Option[] = [
  { value: 'nicho', label: 'Não sei qual nicho escolher' },
  { value: 'vergonha', label: 'Tenho vergonha de aparecer' },
  { value: 'edicao', label: 'Não sei editar vídeos' },
  { value: 'frequencia', label: 'Não consigo manter frequência' },
  { value: 'audiencia_live', label: 'Minhas lives têm pouca audiência' },
  { value: 'interacao', label: 'Não sei interagir' },
  { value: 'produtos', label: 'Não sei escolher produtos' },
  { value: 'monetizar', label: 'Não sei monetizar' },
  { value: 'indicadores', label: 'Não sei interpretar indicadores' },
  { value: 'diretrizes', label: 'Tenho medo de violar diretrizes' },
  { value: 'estrutura', label: 'Não possuo estrutura técnica' },
  { value: 'ia', label: 'Não sei utilizar inteligência artificial' },
  { value: 'posicionamento', label: 'Tenho dificuldade de posicionamento' },
  { value: 'outro', label: 'Outro' },
];

const HOURS: Option[] = [
  { value: 'ate2', label: 'Até 2 horas' },
  { value: '3a5', label: '3 a 5 horas' },
  { value: '6a10', label: '6 a 10 horas' },
  { value: '11a20', label: '11 a 20 horas' },
  { value: 'mais20', label: 'Mais de 20 horas' },
];

export const questions: Question[] = [
  // BLOCO 1 — Identificação e contexto
  { id: 'nome', block: 1, type: 'text', label: 'Como prefere ser chamado?', optional: true, placeholder: 'Seu apelido ou primeiro nome' },
  { id: 'maior18', block: 1, type: 'single', label: 'Você possui 18 anos ou mais?', options: yn, help: 'Lives, presentes e TikTok Shop são recursos para adultos.' },
  {
    id: 'pais', block: 1, type: 'single', label: 'Em qual país você reside?', showIf: adult,
    options: [ { value: 'brasil', label: 'Brasil' }, { value: 'portugal', label: 'Portugal' }, { value: 'outro', label: 'Outro país' } ],
  },
  { id: 'tem_tiktok', block: 1, type: 'single', label: 'Você já tem perfil no TikTok?', options: yn, showIf: adult },
  { id: 'perfil_link', block: 1, type: 'text', label: 'Nome de usuário ou link do perfil (opcional)', optional: true, showIf: hasTikTok, help: 'Usamos só como referência declarada. Um link não equivale a uma auditoria da conta.', placeholder: '@seuperfil' },
  {
    id: 'outras_plataformas', block: 1, type: 'multi', label: 'Usa outras plataformas?', optional: true, showIf: adult,
    options: [ { value: 'instagram', label: 'Instagram' }, { value: 'youtube', label: 'YouTube' }, { value: 'twitch', label: 'Twitch' }, { value: 'kwai', label: 'Kwai' }, { value: 'facebook', label: 'Facebook' }, { value: 'nenhuma', label: 'Nenhuma' } ],
  },
  {
    id: 'tempo_criando', block: 1, type: 'single', label: 'Há quanto tempo você cria conteúdo?', showIf: adult,
    options: [ { value: 'nunca', label: 'Ainda não comecei' }, { value: 'menos6m', label: 'Menos de 6 meses' }, { value: '6a12m', label: '6 a 12 meses' }, { value: '1a2a', label: '1 a 2 anos' }, { value: 'mais2a', label: 'Mais de 2 anos' } ],
  },
  {
    id: 'nivel', block: 1, type: 'single', label: 'Como você se considera hoje?', showIf: adult,
    options: [ { value: 'iniciante', label: 'Iniciante' }, { value: 'intermediario', label: 'Intermediário' }, { value: 'avancado', label: 'Avançado' } ],
  },
  { id: 'expectativa', block: 1, type: 'text', label: 'Qual é sua principal expectativa com este diagnóstico?', optional: true, showIf: adult, placeholder: 'Ex.: descobrir por onde começar' },

  // BLOCO 2 — Objetivos
  { id: 'objetivos', block: 2, type: 'rank', label: 'Escolha até 3 objetivos, em ordem de prioridade', max: 3, options: OBJECTIVES, showIf: adult, help: 'Toque na ordem: o primeiro é o mais importante.' },
  { id: 'meta_30', block: 2, type: 'text', label: 'O que você quer ter conquistado em 30 dias?', optional: true, showIf: adult, help: 'Pense em processo (ex.: publicar 3 vezes por semana), não em dinheiro garantido.' },
  { id: 'meta_60', block: 2, type: 'text', label: 'E em 60 dias?', optional: true, showIf: adult },
  { id: 'meta_90', block: 2, type: 'text', label: 'E em 90 dias?', optional: true, showIf: adult },

  // BLOCO 3 — Autoconhecimento (pode responder "ainda não sei")
  { id: 'b3_interesses', block: 3, type: 'text', label: 'Quais são seus principais interesses e hobbies?', optional: true, showIf: adult, placeholder: 'Pode escrever "ainda não sei"' },
  { id: 'b3_dominio', block: 3, type: 'text', label: 'Que assuntos você domina ou gosta de estudar?', optional: true, showIf: adult },
  { id: 'b3_experiencia', block: 3, type: 'text', label: 'Que experiências profissionais ou de vida você poderia compartilhar?', optional: true, showIf: adult },
  { id: 'b3_habilidades', block: 3, type: 'text', label: 'Que habilidades ou talentos você tem, e que problemas sabe resolver?', optional: true, showIf: adult },
  { id: 'b3_diferencial', block: 3, type: 'text', label: 'Sobre o que você fala naturalmente, e o que te diferencia?', optional: true, showIf: adult },
  { id: 'b3_evitar', block: 3, type: 'text', label: 'Há assuntos que você NÃO deseja abordar?', optional: true, showIf: adult },

  // BLOCO 4 — Perfil de comunicação (autopercepção, não é teste psicológico)
  scale('esc_falar', 'Facilidade para falar em público'),
  scale('esc_camera', 'Conforto em aparecer diante da câmera'),
  scale('esc_desconhecidos', 'Capacidade de conversar com desconhecidos'),
  scale('esc_ensinar', 'Interesse em ensinar outras pessoas'),
  scale('esc_criatividade', 'Criatividade'),
  scale('esc_demonstrar', 'Capacidade de demonstrar produtos'),
  scale('esc_entretenimento', 'Interesse em entretenimento'),
  scale('esc_improvisar', 'Facilidade para improvisar'),
  scale('esc_competir', 'Interesse em competir de forma recreativa'),
  scale('esc_ouvir', 'Capacidade de ouvir as pessoas'),
  scale('esc_tecnologia', 'Interesse por tecnologia'),
  scale('esc_historias', 'Facilidade para criar histórias'),
  scale('esc_edicao', 'Disposição para aprender edição'),
  scale('esc_consistencia', 'Capacidade de manter consistência'),

  // BLOCO 5 — Estrutura e disponibilidade
  { id: 'horas', block: 5, type: 'single', label: 'Quantas horas por semana você pode dedicar?', options: HOURS, showIf: adult },
  {
    id: 'periodos', block: 5, type: 'multi', label: 'Em quais períodos você costuma ter tempo?', optional: true, showIf: adult,
    options: [ { value: 'manha', label: 'Manhã' }, { value: 'tarde', label: 'Tarde' }, { value: 'noite', label: 'Noite' }, { value: 'fds', label: 'Fins de semana' } ],
  },
  { id: 'celular', block: 5, type: 'single', label: 'Seu celular grava bem e aguenta lives?', showIf: adult, options: [ { value: 'sim', label: 'Sim' }, { value: 'parcial', label: 'Mais ou menos' }, { value: 'nao', label: 'Não' } ] },
  { id: 'computador', block: 5, type: 'single', label: 'Você tem computador?', options: yn, showIf: adult },
  {
    id: 'equipamentos', block: 5, type: 'multi', label: 'Possui algum destes equipamentos?', optional: true, showIf: adult,
    options: [ { value: 'webcam', label: 'Webcam' }, { value: 'microfone', label: 'Microfone' }, { value: 'iluminacao', label: 'Iluminação' }, { value: 'nenhum', label: 'Nenhum' } ],
  },
  { id: 'conexao', block: 5, type: 'single', label: 'Sua internet é estável?', showIf: adult, options: [ { value: 'sim', label: 'Sim' }, { value: 'instavel', label: 'Às vezes cai' }, { value: 'nao', label: 'Não' } ] },
  { id: 'ambiente', block: 5, type: 'single', label: 'Tem um ambiente para gravar com pouco barulho?', showIf: adult, options: [ { value: 'sim', label: 'Sim' }, { value: 'parcial', label: 'Às vezes' }, { value: 'nao', label: 'Não' } ] },
  { id: 'produtos', block: 5, type: 'single', label: 'Tem produtos reais que poderia demonstrar?', options: ynu, showIf: adult },
  { id: 'edicao_conhece', block: 5, type: 'single', label: 'Conhece ferramentas de edição de vídeo?', showIf: adult, options: [ { value: 'sim', label: 'Sim' }, { value: 'basico', label: 'O básico' }, { value: 'nao', label: 'Não' } ] },
  { id: 'moderador', block: 5, type: 'single', label: 'Tem alguém que poderia ajudar a moderar lives?', options: yn, showIf: adult },
  { id: 'colaboracao', block: 5, type: 'single', label: 'Prefere produzir sozinho ou em colaboração?', showIf: adult, options: [ { value: 'sozinho', label: 'Sozinho' }, { value: 'colaboracao', label: 'Em colaboração' }, { value: 'tanto_faz', label: 'Tanto faz' } ] },
  {
    id: 'exposicao', block: 5, type: 'single', label: 'Tem alguma restrição de exposição ou privacidade?', showIf: adult,
    options: [ { value: 'sem_restricao', label: 'Não, posso aparecer' }, { value: 'sem_rosto', label: 'Prefiro não mostrar o rosto' }, { value: 'nao_aparecer', label: 'Não quero aparecer de forma alguma' } ],
  },
  { id: 'sem_investimento', block: 5, type: 'single', label: 'Prefere começar sem investimento financeiro?', options: yn, showIf: adult },

  // BLOCO 6 — Situação atual no TikTok (declarado pelo usuário, não verificado)
  {
    id: 'seguidores', block: 6, type: 'single', label: 'Quantos seguidores, aproximadamente?', optional: true, showIf: hasTikTok,
    options: [ { value: '0a100', label: 'Até 100' }, { value: '100a1k', label: '100 a 1 mil' }, { value: '1ka10k', label: '1 mil a 10 mil' }, { value: '10ka50k', label: '10 mil a 50 mil' }, { value: 'mais50k', label: 'Mais de 50 mil' }, { value: 'nao_sei', label: 'Não sei', unknown: true } ],
  },
  {
    id: 'views', block: 6, type: 'single', label: 'Visualizações médias por vídeo, se souber', optional: true, showIf: hasTikTok,
    options: [ { value: 'ate200', label: 'Até 200' }, { value: '200a1k', label: '200 a 1 mil' }, { value: '1ka10k', label: '1 mil a 10 mil' }, { value: 'mais10k', label: 'Mais de 10 mil' }, { value: 'nao_sei', label: 'Não sei', unknown: true } ],
  },
  {
    id: 'frequencia', block: 6, type: 'single', label: 'Com que frequência você publica?', showIf: hasTikTok,
    options: [ { value: 'nao_publico', label: 'Ainda não publico' }, { value: 'mensal', label: 'Algumas vezes por mês' }, { value: 'semanal', label: '1 a 2 vezes por semana' }, { value: '3x', label: '3 ou mais vezes por semana' }, { value: 'diario', label: 'Todos os dias' } ],
  },
  { id: 'ja_fez_live', block: 6, type: 'single', label: 'Já fez lives?', options: yn, showIf: hasTikTok },
  { id: 'recebeu_presentes', block: 6, type: 'single', label: 'Já recebeu presentes em live?', options: yn, optional: true, showIf: { all: [hasTikTok, { q: 'ja_fez_live', op: 'eq', value: 'sim' }] } },
  { id: 'acesso_live', block: 6, type: 'single', label: 'Hoje você tem acesso ao recurso LIVE?', options: ynu, showIf: hasTikTok, help: 'Confira no app. O acesso depende de requisitos da plataforma.' },
  { id: 'acesso_shop', block: 6, type: 'single', label: 'Tem acesso ao TikTok Shop (vitrine de afiliado)?', options: ynu, showIf: hasTikTok },
  { id: 'ja_vendeu', block: 6, type: 'single', label: 'Já vendeu produtos pelo TikTok Shop?', options: yn, optional: true, showIf: { all: [hasTikTok, { q: 'acesso_shop', op: 'eq', value: 'sim' }] } },
  { id: 'usa_studio', block: 6, type: 'single', label: 'Usa o TikTok Studio para ver seus números?', options: yn, showIf: hasTikTok },
  { id: 'conhece_indicadores', block: 6, type: 'single', label: 'Entende os indicadores do seu perfil?', showIf: hasTikTok, options: [ { value: 'sim', label: 'Sim' }, { value: 'pouco', label: 'Um pouco' }, { value: 'nao', label: 'Não' } ] },
  { id: 'restricoes', block: 6, type: 'single', label: 'Já recebeu restrições ou notificações de violação?', options: ynu, showIf: hasTikTok },
  { id: 'mentoria_antes', block: 6, type: 'single', label: 'Já participou de mentorias para criadores?', options: yn, optional: true, showIf: adult },
  { id: 'fornece_capturas', block: 6, type: 'single', label: 'Toparia enviar prints dos seus indicadores numa mentoria?', options: yn, optional: true, showIf: hasTikTok },

  // BLOCO 7 — Preferências de conteúdo
  { id: 'preferencias', block: 7, type: 'multi', label: 'Quais temas você gostaria de abordar?', options: INTERESTS, showIf: adult, help: 'Pode escolher vários. Combinações são bem-vindas.' },
  { id: 'preferencias_outro', block: 7, type: 'text', label: 'Outro tema ou combinação que você imagina?', optional: true, showIf: adult, placeholder: 'Ex.: culinária fitness para quem trabalha fora' },
  {
    id: 'formato', block: 7, type: 'multi', label: 'Em quais formatos você se imagina?', showIf: adult,
    options: [ { value: 'ao_vivo', label: 'Ao vivo' }, { value: 'videos_editados', label: 'Vídeos editados' }, { value: 'tutoriais_tela', label: 'Tutoriais de tela' }, { value: 'narracao', label: 'Narração sem aparecer' }, { value: 'demonstracao', label: 'Demonstração de produtos' }, { value: 'convidados', label: 'Com convidados' } ],
  },

  // BLOCO 8 — Dificuldades
  { id: 'desafios', block: 8, type: 'rank', label: 'Quais são seus 3 maiores desafios hoje?', max: 3, options: CHALLENGES, showIf: adult },
  { id: 'desafios_outro', block: 8, type: 'text', label: 'Quer detalhar algum desafio?', optional: true, showIf: { all: [adult, { q: 'desafios', op: 'includes', value: 'outro' }] } },

  // BLOCO 9 — Aprofundamentos adaptativos
  {
    id: 'desc_tempo_livre', block: 9, type: 'multi', followUp: true, label: 'Quando tem tempo livre, o que você mais faz?',
    showIf: { all: [adult, { any: [ { q: 'objetivos', op: 'includes', value: 'nao_sei' }, { not: { q: 'b3_interesses', op: 'answered' } } ] }] },
    options: [ { value: 'jogos', label: 'Jogo' }, { value: 'conversar', label: 'Converso com amigos' }, { value: 'estudar', label: 'Estudo algo novo' }, { value: 'cozinhar', label: 'Cozinho' }, { value: 'compras', label: 'Pesquiso produtos e compras' }, { value: 'series', label: 'Vejo séries e filmes' }, { value: 'tecnologia', label: 'Mexo com tecnologia' }, { value: 'exercicio', label: 'Faço exercícios' } ],
  },
  {
    id: 'jog_plataforma', block: 9, type: 'multi', followUp: true, label: 'Que tipo de jogo você joga?',
    showIf: { all: [adult, { any: [ { q: 'objetivos', op: 'includes', value: 'jogos' }, { q: 'preferencias', op: 'includes', value: 'games' } ] }] },
    options: [ { value: 'mobile', label: 'Mobile' }, { value: 'pc', label: 'PC' }, { value: 'console', label: 'Console' } ],
  },
  {
    id: 'jog_estilo', block: 9, type: 'single', followUp: true, label: 'Como você gostaria de jogar com público?',
    showIf: { all: [adult, { any: [ { q: 'objetivos', op: 'includes', value: 'jogos' }, { q: 'preferencias', op: 'includes', value: 'games' } ] }] },
    options: [ { value: 'competitivo', label: 'Competitivo' }, { value: 'casual', label: 'Casual, conversando' }, { value: 'narrado', label: 'Gameplay narrado/editado' } ],
  },
  {
    id: 'jog_equip', block: 9, type: 'single', followUp: true, label: 'Seu equipamento roda o jogo e transmite ao mesmo tempo?',
    showIf: { all: [adult, { any: [ { q: 'objetivos', op: 'includes', value: 'jogos' }, { q: 'preferencias', op: 'includes', value: 'games' } ] }] },
    options: [ { value: 'sim', label: 'Sim' }, { value: 'parcial', label: 'Com limitações' }, { value: 'nao', label: 'Não' } ],
  },
  {
    id: 'shop_experiencia', block: 9, type: 'single', followUp: true, label: 'Qual sua experiência com vendas ou atendimento?',
    showIf: { all: [adult, { any: [ { q: 'objetivos', op: 'includes', value: ['demonstrar', 'afiliado'] }, { q: 'preferencias', op: 'includes', value: 'produtos' } ] }] },
    options: [ { value: 'nenhuma', label: 'Nenhuma' }, { value: 'alguma', label: 'Alguma' }, { value: 'muita', label: 'Bastante' } ],
  },
  {
    id: 'shop_categoria', block: 9, type: 'text', followUp: true, optional: true, label: 'Que tipo de produto você demonstraria com honestidade?',
    showIf: { all: [adult, { any: [ { q: 'objetivos', op: 'includes', value: ['demonstrar', 'afiliado'] }, { q: 'preferencias', op: 'includes', value: 'produtos' } ] }] },
  },
  {
    id: 'jan_conduzir', block: 9, type: 'scale', followUp: true, label: 'Conseguiria conduzir uma conversa com convidados por 30 minutos?',
    help: '0 = nada · 4 = totalmente',
    showIf: { all: [adult, { any: [ { q: 'objetivos', op: 'includes', value: ['fazer_lives', 'conhecer_pessoas'] }, { q: 'formato', op: 'includes', value: 'convidados' } ] }] },
  },
  {
    id: 'jan_temas', block: 9, type: 'text', followUp: true, optional: true, label: 'Que temas você puxaria numa live com convidados?',
    showIf: { all: [adult, { any: [ { q: 'objetivos', op: 'includes', value: ['fazer_lives', 'conhecer_pessoas'] }, { q: 'formato', op: 'includes', value: 'convidados' } ] }] },
  },
  {
    id: 'bat_experiencia', block: 9, type: 'single', followUp: true, label: 'Já participou de batalhas de LIVE?',
    showIf: { all: [adult, { q: 'objetivos', op: 'includes', value: 'batalhas' }] },
    options: [ { value: 'nunca', label: 'Nunca' }, { value: 'algumas', label: 'Algumas vezes' }, { value: 'frequente', label: 'Com frequência' } ],
  },
  {
    id: 'bat_respeito', block: 9, type: 'scale', followUp: true, label: 'Consegue manter um ambiente respeitoso mesmo competindo?',
    help: '0 = nada · 4 = totalmente',
    showIf: { all: [adult, { q: 'objetivos', op: 'includes', value: 'batalhas' }] },
  },
  {
    id: 'edu_tema', block: 9, type: 'text', followUp: true, optional: true, label: 'O que você poderia ensinar com segurança?',
    showIf: { all: [adult, { any: [ { q: 'objetivos', op: 'includes', value: 'educacional' }, { q: 'esc_ensinar', op: 'gte', value: 3 } ] }] },
  },
  {
    id: 'edu_formato', block: 9, type: 'multi', followUp: true, optional: true, label: 'Como você ensinaria?',
    showIf: { all: [adult, { any: [ { q: 'objetivos', op: 'includes', value: 'educacional' }, { q: 'esc_ensinar', op: 'gte', value: 3 } ] }] },
    options: [ { value: 'tela', label: 'Mostrando a tela' }, { value: 'falando', label: 'Explicando para a câmera' }, { value: 'demonstrando', label: 'Demonstrando na prática' }, { value: 'conversa', label: 'Respondendo dúvidas ao vivo' } ],
  },
  {
    id: 'low_freq', block: 9, type: 'single', followUp: true, label: 'Com pouco tempo, qual frequência parece sustentável?',
    showIf: { all: [adult, { q: 'horas', op: 'eq', value: 'ate2' }] },
    options: [ { value: '1', label: '1 publicação por semana' }, { value: '2', label: '2 por semana' }, { value: '3', label: '3 por semana' } ],
  },
  {
    id: 'na_formatos', block: 9, type: 'multi', followUp: true, label: 'Sem aparecer, quais formatos você toparia?',
    showIf: { all: [adult, { q: 'exposicao', op: 'in', value: ['sem_rosto', 'nao_aparecer'] }] },
    options: [ { value: 'narracao', label: 'Narração em off' }, { value: 'tela', label: 'Gravação de tela' }, { value: 'maos', label: 'Mãos e produto' }, { value: 'texto', label: 'Vídeos com texto e imagens' } ],
  },
];

// ---------- Matriz de sinais por rota ----------
const S = (q: string, w = 1, invert = false): Signal => ({ kind: 'scale', q, w, invert });
const obj = (map: Record<string, number>): Signal => ({ kind: 'rank', q: 'objetivos', w: 1, map, positions: [1, 0.85, 0.7] });
const pref = (map: Record<string, number>): Signal => ({ kind: 'multi', q: 'preferencias', w: 1, map });
const fmt = (map: Record<string, number>): Signal => ({ kind: 'multi', q: 'formato', w: 1, map });
const hoursSig = (w = 1): Signal => ({ kind: 'choice', q: 'horas', w, map: { ate2: 20, '3a5': 45, '6a10': 70, '11a20': 90, mais20: 100 } });
const tempo = (w = 1): Signal => ({ kind: 'choice', q: 'tempo_criando', w, map: { nunca: 10, menos6m: 35, '6a12m': 55, '1a2a': 75, mais2a: 90 } });
const nivel = (w = 1): Signal => ({ kind: 'choice', q: 'nivel', w, map: { iniciante: 30, intermediario: 65, avancado: 95 } });
const tri = (q: string, w = 1) => ({ kind: 'choice', q, w, map: { sim: 100, parcial: 55, instavel: 45, basico: 55, pouco: 50, nao: 10 } }) as Signal;

export const methodologyV1: Methodology = {
  version: '1.0.0',
  publishedAt: '2026-12-25',
  weights: { objetivos: 25, interesses: 20, comunicacao: 20, estrutura: 15, experiencia: 10, formato: 10 },
  bands: [
    { min: 80, label: 'Alta aderência', key: 'alta' },
    { min: 60, label: 'Aderência promissora', key: 'promissora' },
    { min: 40, label: 'Potencial de desenvolvimento', key: 'desenvolvimento' },
    { min: 0, label: 'Baixa aderência no momento', key: 'baixa' },
  ],
  questions,
  routes: [
    {
      id: 'LIVE', name: 'Rota LIVE', short: 'Interação, transmissão, relacionamento e comunidade.', focusMetric: 'Permanência e retorno do público', complexity: 3,
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }],
      dimensions: {
        objetivos: [obj({ fazer_lives: 1, batalhas: 1, conhecer_pessoas: 0.85, comunidade: 0.8, entretenimento: 0.7, jogos: 0.75, monetizar: 0.5, profissional: 0.5 })],
        interesses: [pref({ conversas: 1, entretenimento: 0.85, games: 0.8, musica: 0.7, humor: 0.6, esportes: 0.6, educacao: 0.5 })],
        comunicacao: [S('esc_falar'), S('esc_camera'), S('esc_desconhecidos'), S('esc_improvisar'), S('esc_ouvir', 0.8), S('esc_entretenimento', 0.6), S('esc_consistencia', 0.5)],
        estrutura: [hoursSig(1.2), tri('conexao'), tri('ambiente', 0.8), tri('celular', 0.8), { kind: 'choice', q: 'moderador', w: 0.6, map: { sim: 100, nao: 30 } }],
        experiencia: [{ kind: 'choice', q: 'ja_fez_live', w: 1.2, map: { sim: 90, nao: 20 } }, { kind: 'choice', q: 'recebeu_presentes', w: 0.5, map: { sim: 90, nao: 40 } }, tempo(0.6), nivel(0.6)],
        formato: [fmt({ ao_vivo: 1, convidados: 0.9, demonstracao: 0.4 }), { kind: 'choice', q: 'exposicao', w: 1, map: { sem_restricao: 100, sem_rosto: 25, nao_aparecer: 0 } }],
      },
    },
    {
      id: 'CONTENT', name: 'Rota CONTENT', short: 'Produção de conteúdo, comunicação e entretenimento.', focusMetric: 'Retenção e compartilhamentos', complexity: 1,
      dimensions: {
        objetivos: [obj({ entretenimento: 0.9, educacional: 0.9, nicho: 0.7, crescer: 0.65, comunidade: 0.6, marca_pessoal: 0.6, jogos: 0.6, profissional: 0.6 })],
        interesses: [pref({ humor: 0.9, historias: 0.9, entretenimento: 0.85, culinaria: 0.8, educacao: 0.8, estilo_vida: 0.8, noticias: 0.7, esportes: 0.7, musica: 0.7, beleza: 0.6, moda: 0.6, games: 0.6 })],
        comunicacao: [S('esc_criatividade'), S('esc_historias'), S('esc_edicao'), S('esc_consistencia', 0.8), S('esc_ensinar', 0.5), S('esc_camera', 0.4)],
        estrutura: [hoursSig(), tri('celular'), tri('edicao_conhece', 0.8), tri('ambiente', 0.5)],
        experiencia: [tempo(), nivel(), { kind: 'choice', q: 'frequencia', w: 0.8, map: { nao_publico: 10, mensal: 35, semanal: 60, '3x': 85, diario: 95 } }],
        formato: [fmt({ videos_editados: 1, tutoriais_tela: 0.8, narracao: 0.8, demonstracao: 0.5, ao_vivo: 0.3 })],
      },
    },
    {
      id: 'GROWTH', name: 'Rota GROWTH', short: 'Experimentos, indicadores e desenvolvimento de audiência.', focusMetric: 'Conversão em seguidores relevantes', complexity: 2,
      dimensions: {
        objetivos: [obj({ crescer: 1, profissional: 0.8, nicho: 0.6, comunidade: 0.5, monetizar: 0.4 })],
        interesses: [pref({ tecnologia: 0.6, empreendedorismo: 0.6, carreira: 0.5, educacao: 0.4 }), S('esc_tecnologia', 0.6)],
        comunicacao: [S('esc_consistencia'), S('esc_criatividade', 0.5), S('esc_tecnologia', 0.4)],
        estrutura: [hoursSig(0.8), tri('celular', 0.5), { kind: 'choice', q: 'computador', w: 0.4, map: { sim: 100, nao: 40 } }],
        experiencia: [{ kind: 'choice', q: 'usa_studio', w: 1, map: { sim: 90, nao: 20 } }, tri('conhece_indicadores'), tempo(0.6), { kind: 'choice', q: 'frequencia', w: 0.6, map: { nao_publico: 10, mensal: 35, semanal: 60, '3x': 85, diario: 95 } }],
        formato: [fmt({ videos_editados: 0.8, tutoriais_tela: 0.6, ao_vivo: 0.5, narracao: 0.5 })],
      },
    },
    {
      id: 'SHOP', name: 'Rota SHOP', short: 'Demonstração de produtos, comércio e afiliados.', focusMetric: 'Cliques, pedidos e qualidade da experiência', complexity: 4,
      requires: [{ q: 'acesso_shop', okValues: ['sim'], label: 'acesso ao TikTok Shop' }],
      dimensions: {
        objetivos: [obj({ demonstrar: 1, afiliado: 1, monetizar: 0.7, divulgar_negocio: 0.5 })],
        interesses: [pref({ produtos: 1, beleza: 0.8, moda: 0.8, culinaria: 0.5, estilo_vida: 0.5, tecnologia: 0.4 })],
        comunicacao: [S('esc_demonstrar'), S('esc_camera', 0.6), S('esc_falar', 0.6), S('esc_ouvir', 0.5), S('esc_consistencia', 0.5)],
        estrutura: [{ kind: 'choice', q: 'produtos', w: 1.2, map: { sim: 100, nao: 15 } }, tri('celular'), tri('conexao', 0.6), hoursSig(0.6)],
        experiencia: [{ kind: 'choice', q: 'ja_vendeu', w: 1, map: { sim: 95, nao: 30 } }, { kind: 'choice', q: 'shop_experiencia', w: 1, map: { nenhuma: 20, alguma: 60, muita: 95 } }, tempo(0.4)],
        formato: [fmt({ demonstracao: 1, ao_vivo: 0.6, videos_editados: 0.5 })],
      },
    },
    {
      id: 'IA', name: 'Rota IA', short: 'Tecnologia, ferramentas digitais, automação e inteligência artificial.', focusMetric: 'Tempo poupado com qualidade e verificação', complexity: 2,
      dimensions: {
        objetivos: [obj({ aprender_ia: 1, profissional: 0.5, educacional: 0.4, divulgar_negocio: 0.4 })],
        interesses: [pref({ ia: 1, tecnologia: 0.9, empreendedorismo: 0.4, carreira: 0.4, educacao: 0.3 }), S('esc_tecnologia')],
        comunicacao: [S('esc_tecnologia'), S('esc_ensinar', 0.5), S('esc_edicao', 0.4), S('esc_criatividade', 0.4)],
        estrutura: [{ kind: 'choice', q: 'computador', w: 1, map: { sim: 100, nao: 30 } }, tri('conexao', 0.6), hoursSig(0.6)],
        experiencia: [tempo(0.5), nivel(0.5), tri('edicao_conhece', 0.5)],
        formato: [fmt({ tutoriais_tela: 1, narracao: 0.7, videos_editados: 0.6 })],
      },
    },
    {
      id: 'BUSINESS', name: 'Rota BUSINESS', short: 'Autoridade, serviços, produtos digitais e negócios.', focusMetric: 'Oportunidades qualificadas e margem', complexity: 4,
      dimensions: {
        objetivos: [obj({ divulgar_negocio: 1, marca_pessoal: 0.9, profissional: 0.7, monetizar: 0.7, educacional: 0.5 })],
        interesses: [pref({ empreendedorismo: 1, carreira: 0.8, educacao: 0.6, tecnologia: 0.3 })],
        comunicacao: [S('esc_ensinar'), S('esc_ouvir', 0.8), S('esc_consistencia', 0.7), S('esc_falar', 0.6), S('esc_historias', 0.4)],
        estrutura: [hoursSig(), { kind: 'choice', q: 'computador', w: 0.6, map: { sim: 100, nao: 40 } }],
        experiencia: [tempo(0.6), nivel(), { kind: 'choice', q: 'mentoria_antes', w: 0.3, map: { sim: 70, nao: 40 } }],
        formato: [fmt({ convidados: 0.7, tutoriais_tela: 0.6, videos_editados: 0.6, ao_vivo: 0.6 })],
      },
    },
  ],
  modalities: [
    { id: 'janela', name: 'LIVE de janela', isLive: true, needsCamera: true, complexity: 3,
      signals: [S('esc_desconhecidos'), S('esc_ouvir'), { kind: 'scale', q: 'jan_conduzir', w: 1.2 }, obj({ conhecer_pessoas: 1, fazer_lives: 0.8, comunidade: 0.7 }), fmt({ convidados: 1, ao_vivo: 0.7 })],
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }],
      howTo: 'Você conduz a conversa e convida participantes para a tela, com tema e tempo combinados.',
      preparation: ['Defina um tema por live e 5 perguntas-guia', 'Combine regras com convidados antes de começar', 'Tenha alguém moderando o chat'] },
    { id: 'conversa', name: 'LIVE de conversa', isLive: true, needsCamera: true, complexity: 2,
      signals: [S('esc_falar'), S('esc_ouvir'), S('esc_improvisar'), pref({ conversas: 1, entretenimento: 0.6 }), fmt({ ao_vivo: 1 }), obj({ fazer_lives: 0.8, comunidade: 0.8, conhecer_pessoas: 0.6 })],
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }],
      howTo: 'Bate-papo com o público sobre um tema do seu nicho, respondendo comentários.',
      preparation: ['Tenha uma pergunta de abertura', 'Recontextualize o tema a cada 10–15 minutos', 'Encerre anunciando a próxima live'] },
    { id: 'educacional', name: 'LIVE educacional', isLive: true, needsCamera: true, complexity: 2,
      signals: [S('esc_ensinar', 1.2), S('esc_falar', 0.6), obj({ educacional: 1, marca_pessoal: 0.5 }), pref({ educacao: 1, carreira: 0.6, tecnologia: 0.5, ia: 0.5 })],
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }],
      howTo: 'Aula ao vivo curta com um resultado claro, seguida de tira-dúvidas.',
      preparation: ['Escolha um único resultado por aula', 'Prepare exemplos na tela', 'Anote dúvidas para virar vídeos'] },
    { id: 'crescimento_autentico', name: 'LIVE de crescimento por conteúdo e interação autêntica', isLive: true, needsCamera: true, complexity: 3,
      signals: [S('esc_consistencia'), S('esc_ouvir'), obj({ crescer: 1, comunidade: 0.8 }), fmt({ ao_vivo: 0.8, convidados: 0.6 })],
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }],
      howTo: 'Lives com conteúdo útil e networking real entre criadores, sem troca artificial de seguidores ou curtidas.',
      preparation: ['Cada participante traz um aprendizado', 'Nada de “sigo de volta”', 'Mensure permanência e retorno'] },
    { id: 'entretenimento', name: 'LIVE de entretenimento', isLive: true, needsCamera: true, complexity: 3,
      signals: [S('esc_entretenimento', 1.2), S('esc_improvisar'), S('esc_criatividade', 0.6), pref({ humor: 1, entretenimento: 1, musica: 0.8 }), obj({ entretenimento: 1 })],
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }],
      howTo: 'Quadros, desafios e interação leve, com roteiro de blocos.',
      preparation: ['Crie 2 quadros fixos', 'Teste áudio e luz', 'Defina limites de conduta'] },
    { id: 'jogos', name: 'LIVE de jogos', isLive: true, needsCamera: false, complexity: 3,
      signals: [obj({ jogos: 1 }), pref({ games: 1 }), { kind: 'choice', q: 'jog_equip', w: 1.2, map: { sim: 100, parcial: 50, nao: 10 } }, S('esc_falar', 0.5), hoursSig(0.8)],
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }],
      howTo: 'Transmissão de gameplay com narração e conversa com o chat.',
      preparation: ['Teste desempenho do jogo + transmissão', 'Escolha um jogo principal', 'Combine regras de chat'] },
    { id: 'demonstracao', name: 'LIVE de demonstração', isLive: true, needsCamera: true, complexity: 3,
      signals: [S('esc_demonstrar', 1.2), { kind: 'choice', q: 'produtos', w: 1, map: { sim: 100, nao: 10 } }, obj({ demonstrar: 1 }), fmt({ demonstracao: 1 })],
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }],
      howTo: 'Mostrar produtos reais funcionando, com honestidade sobre prós e contras.',
      preparation: ['Use apenas produtos que conhece', 'Liste prós, contras e para quem não serve', 'Evite promessas de resultado'] },
    { id: 'commerce', name: 'LIVE commerce', isLive: true, needsCamera: true, complexity: 4,
      signals: [S('esc_demonstrar'), S('esc_falar', 0.6), obj({ afiliado: 1, demonstrar: 0.8, monetizar: 0.6 }), { kind: 'choice', q: 'produtos', w: 0.8, map: { sim: 100, nao: 10 } }, { kind: 'choice', q: 'shop_experiencia', w: 0.6, map: { nenhuma: 20, alguma: 60, muita: 95 } }],
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }, { q: 'acesso_shop', okValues: ['sim'], label: 'acesso ao TikTok Shop' }],
      howTo: 'Venda ao vivo pela vitrine, com produto fixado e respostas a objeções.',
      preparation: ['Confirme elegibilidade no app', 'Revise a política de conteúdo do Shop', 'Prepare demonstração e objeções'] },
    { id: 'batalhas', name: 'Batalhas', isLive: true, needsCamera: true, complexity: 4,
      signals: [S('esc_competir', 1.2), { kind: 'scale', q: 'bat_respeito', w: 1.2 }, S('esc_improvisar', 0.6), obj({ batalhas: 1 }), { kind: 'choice', q: 'bat_experiencia', w: 0.6, map: { nunca: 30, algumas: 65, frequente: 90 } }],
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }],
      howTo: 'Competição recreativa entre lives, com respeito e sem pressão financeira sobre o público.',
      preparation: ['Defina regras de convivência', 'Nunca pressione por presentes', 'Avalie se a dinâmica combina com seu público'] },
    { id: 'entrevistas', name: 'Entrevistas', isLive: false, needsCamera: true, complexity: 3,
      signals: [S('esc_ouvir', 1.2), S('esc_desconhecidos'), obj({ marca_pessoal: 0.7, conhecer_pessoas: 0.7, educacional: 0.5 }), fmt({ convidados: 1 })],
      howTo: 'Conversas estruturadas com convidados que agregam conhecimento ao seu público.',
      preparation: ['Pesquise o convidado', 'Prepare 6 perguntas', 'Corte trechos para vídeos curtos'] },
    { id: 'talks', name: 'Talks e podcasts', isLive: false, needsCamera: true, complexity: 3,
      signals: [S('esc_falar'), S('esc_historias'), S('esc_ouvir', 0.6), pref({ conversas: 0.8, carreira: 0.6, empreendedorismo: 0.6 }), fmt({ convidados: 0.8, ao_vivo: 0.5 })],
      howTo: 'Episódios temáticos com opinião e histórias, gravados ou ao vivo.',
      preparation: ['Defina pauta fixa', 'Grave com bom áudio', 'Publique cortes semanais'] },
    { id: 'tutoriais', name: 'Tutoriais', isLive: false, needsCamera: false, complexity: 1,
      signals: [S('esc_ensinar'), S('esc_tecnologia', 0.6), obj({ educacional: 1, aprender_ia: 0.6 }), fmt({ tutoriais_tela: 1, narracao: 0.6 })],
      howTo: 'Passo a passo curto que resolve um problema específico.',
      preparation: ['Um problema por vídeo', 'Mostre o resultado no início', 'Legenda com a dúvida que o público busca'] },
    { id: 'sem_live', name: 'Produção de conteúdo sem LIVE', isLive: false, needsCamera: false, complexity: 1,
      signals: [S('esc_criatividade'), S('esc_edicao'), S('esc_consistencia', 0.8), fmt({ videos_editados: 1, narracao: 0.8, tutoriais_tela: 0.7 })],
      howTo: 'Vídeos curtos editados, com séries e ganchos claros.',
      preparation: ['Escolha 3 pilares de conteúdo', 'Grave em lote', 'Analise retenção semanalmente'] },
    { id: 'hibrido', name: 'Formato híbrido', isLive: true, needsCamera: true, complexity: 3,
      signals: [S('esc_consistencia'), S('esc_criatividade', 0.6), S('esc_falar', 0.6), fmt({ ao_vivo: 0.8, videos_editados: 0.8 }), hoursSig(0.8)],
      requires: [{ q: 'acesso_live', okValues: ['sim'], label: 'acesso ao recurso LIVE' }],
      howTo: 'Vídeos durante a semana que levam para uma live temática fixa.',
      preparation: ['Defina o dia da live', 'Cada vídeo termina convidando para o tema', 'Corte a live em vídeos'] },
  ],
};
