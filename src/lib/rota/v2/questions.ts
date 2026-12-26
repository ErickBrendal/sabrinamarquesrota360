import type { Condition, Option, Question } from '../types';
import { CHALLENGES, INTERESTS, OBJECTIVES } from '../methodology.v1';

// Bússola do Criador 360° — questionário v2 (8 blocos do briefing + aprofundamentos).
// Inclui os 18 itens da Bússola do e-book (A1–F3, escala 0–4), com o mesmo texto e a mesma escala,
// para que a nota 0–12 por rota seja exatamente a do e-book (sem conversão arbitrária).
// Mudanças em relação à v1: blocos reorganizados, metas 30/60/90 e dados numéricos declarados removidos
// (pouco confiáveis), novo bloco de potencial comercial e de direcionamento. Respostas do bloco 8 não pontuam.

const yn: Option[] = [{ value: 'sim', label: 'Sim' }, { value: 'nao', label: 'Não' }];
const access: Option[] = [
  { value: 'sim', label: 'Sim, tenho acesso' },
  { value: 'nao', label: 'Ainda não tenho' },
  { value: 'nao_sei', label: 'Ainda não sei', unknown: true },
];
export const adult: Condition = { q: 'maior18', op: 'eq', value: 'sim' };
export const hasTikTok: Condition = { all: [adult, { q: 'tem_tiktok', op: 'eq', value: 'sim' }] };
const canAppear: Condition = { all: [adult, { q: 'exposicao', op: 'neq', value: 'nao_aparecer' }] };

const EBOOK_HELP = '0 = não tenho interesse ou condição · 1 = pouco · 2 = em desenvolvimento · 3 = consigo · 4 = totalmente. Seja realista, não aspiracional.';
const eb = (id: string, block: number, label: string, extra: Partial<Question> = {}): Question => ({
  id, block, type: 'scale', label, help: EBOOK_HELP, showIf: adult, ...extra,
});

export const EBOOK_ITEMS: Record<string, string> = {
  eb_a1: 'A1', eb_a2: 'A2', eb_a3: 'A3', eb_b1: 'B1', eb_b2: 'B2', eb_b3: 'B3',
  eb_c1: 'C1', eb_c2: 'C2', eb_c3: 'C3', eb_d1: 'D1', eb_d2: 'D2', eb_d3: 'D3',
  eb_e1: 'E1', eb_e2: 'E2', eb_e3: 'E3', eb_f1: 'F1', eb_f2: 'F2', eb_f3: 'F3',
};

export const FORMATS: Option[] = [
  { value: 'educativo', label: 'Conteúdo educativo' },
  { value: 'entretenimento', label: 'Entretenimento' },
  { value: 'reviews', label: 'Reviews' },
  { value: 'tutoriais', label: 'Tutoriais' },
  { value: 'conversacao', label: 'Conversação' },
  { value: 'live_janela', label: 'LIVE de janela (com convidados)' },
  { value: 'entrevistas', label: 'Entrevistas' },
  { value: 'jogos', label: 'Jogos' },
  { value: 'demonstracao', label: 'Demonstração de produtos' },
  { value: 'shop', label: 'TikTok Shop' },
  { value: 'sem_rosto', label: 'Produção sem mostrar o rosto' },
  { value: 'tecnologia', label: 'Conteúdo de tecnologia' },
  { value: 'comunidades', label: 'Comunidades' },
  { value: 'nao_sei', label: 'Ainda não sei', unknown: true },
];

const HOURS: Option[] = [
  { value: 'ate2', label: 'Até 2 horas por semana' },
  { value: '3a5', label: '3 a 5 horas' },
  { value: '6a10', label: '6 a 10 horas' },
  { value: '11a20', label: '11 a 20 horas' },
  { value: 'mais20', label: 'Mais de 20 horas' },
];

export const questionsV2: Question[] = [
  // BLOCO 1 — Contexto e objetivo
  { id: 'nome', block: 1, type: 'text', label: 'Como prefere ser chamado?', optional: true, placeholder: 'Apelido ou primeiro nome', help: 'Só aparece no seu resultado. Não é enviado à IA.' },
  { id: 'maior18', block: 1, type: 'single', label: 'Você tem 18 anos ou mais?', options: yn, help: 'Lives, presentes e TikTok Shop são recursos para adultos. Nesta fase, a Bússola é para maiores de 18 anos.' },
  {
    id: 'momento', block: 1, type: 'single', label: 'Qual frase descreve melhor o seu momento?', showIf: adult,
    options: [
      { value: 'explorando', label: 'Estou explorando, ainda sem rumo' },
      { value: 'comecando', label: 'Quero começar a publicar com constância' },
      { value: 'organizando', label: 'Já publico e quero organizar minha estratégia' },
      { value: 'profissionalizando', label: 'Quero profissionalizar e gerar oportunidades' },
    ],
  },
  {
    id: 'tempo_criando', block: 1, type: 'single', label: 'Há quanto tempo você cria conteúdo?', showIf: adult,
    options: [ { value: 'nunca', label: 'Ainda não comecei' }, { value: 'menos6m', label: 'Menos de 6 meses' }, { value: '6a12m', label: '6 a 12 meses' }, { value: '1a2a', label: '1 a 2 anos' }, { value: 'mais2a', label: 'Mais de 2 anos' } ],
  },
  { id: 'objetivos', block: 1, type: 'rank', label: 'Escolha até 3 objetivos, em ordem de prioridade', max: 3, options: OBJECTIVES, showIf: adult, help: 'Toque na ordem: o primeiro é o mais importante.' },
  {
    id: 'expectativa_meses', block: 1, type: 'single', label: 'O que seria um bom resultado nos próximos 3 meses?', showIf: adult,
    help: 'Pense em processo, não em números garantidos.',
    options: [
      { value: 'clareza', label: 'Ter clareza de nicho e formato' },
      { value: 'rotina', label: 'Manter uma rotina de publicação' },
      { value: 'comunidade', label: 'Ter uma comunidade que interage' },
      { value: 'primeiras_vendas', label: 'Testar as primeiras vendas ou parcerias' },
      { value: 'nao_sei', label: 'Ainda não sei', unknown: true },
    ],
  },

  // BLOCO 2 — Identidade e repertório
  { id: 'preferencias', block: 2, type: 'multi', label: 'Sobre quais temas você gostaria de falar?', options: INTERESTS, showIf: adult, help: 'Pode escolher vários. Combinações são bem-vindas.' },
  { id: 'preferencias_outro', block: 2, type: 'text', label: 'Outro tema ou combinação que você imagina?', optional: true, showIf: adult, placeholder: 'Ex.: culinária fitness para quem trabalha fora' },
  { id: 'b2_dominio', block: 2, type: 'text', label: 'Que assuntos você domina ou poderia explicar para alguém?', optional: true, showIf: adult, placeholder: 'Pode escrever "ainda não sei"' },
  { id: 'b2_problemas', block: 2, type: 'text', label: 'Que problema você sabe resolver para outras pessoas?', optional: true, showIf: adult },
  {
    id: 'modo_valor', block: 2, type: 'multi', label: 'Como você gosta de gerar valor para as pessoas?', showIf: adult,
    options: [ { value: 'ensinar', label: 'Ensinando' }, { value: 'entreter', label: 'Entretendo' }, { value: 'demonstrar', label: 'Demonstrando e comparando' }, { value: 'conversar', label: 'Conversando e acolhendo' }, { value: 'inspirar', label: 'Inspirando com a minha história' }, { value: 'nao_sei', label: 'Ainda não sei', unknown: true } ],
  },
  { id: 'aprender', block: 2, type: 'text', label: 'Que assunto você gostaria de aprender junto com o público?', optional: true, showIf: adult },

  // BLOCO 3 — Comunicação e exposição
  {
    id: 'exposicao', block: 3, type: 'single', label: 'Como você se sente em relação a aparecer?', showIf: adult,
    options: [ { value: 'sem_restricao', label: 'Posso aparecer normalmente' }, { value: 'sem_rosto', label: 'Prefiro não mostrar o rosto' }, { value: 'nao_aparecer', label: 'Não quero aparecer de forma alguma' } ],
  },
  { id: 'esc_camera', block: 3, type: 'scale', label: 'Conforto em falar olhando para a câmera', showIf: { all: [adult, { q: 'exposicao', op: 'eq', value: 'sem_restricao' }] } },
  eb('eb_a1', 3, 'A1. Consigo conduzir uma conversa por 30 minutos.'),
  eb('eb_a2', 3, 'A2. Gosto de responder perguntas ao vivo.'),
  { id: 'esc_improvisar', block: 3, type: 'scale', label: 'Facilidade para improvisar', showIf: adult },
  {
    id: 'roteiro', block: 3, type: 'single', label: 'Você prefere seguir um roteiro ou improvisar?', showIf: adult,
    options: [ { value: 'roteiro', label: 'Prefiro roteiro' }, { value: 'misto', label: 'Um pouco de cada' }, { value: 'improviso', label: 'Prefiro improvisar' } ],
  },
  { id: 'jogos', block: 3, type: 'single', label: 'Você joga videogame ou jogos de celular com frequência?', showIf: adult, options: [ { value: 'sim', label: 'Sim, com frequência' }, { value: 'as_vezes', label: 'Às vezes' }, { value: 'nao', label: 'Não' } ] },
  { id: 'comunidades', block: 3, type: 'single', label: 'Já organizou ou moderou grupos e comunidades?', showIf: adult, options: [ { value: 'sim', label: 'Sim' }, { value: 'nao', label: 'Não' } ] },
  eb('eb_d2', 3, 'D2. Gosto de comparar características e responder dúvidas.'),

  // BLOCO 4 — Recursos e disponibilidade
  { id: 'horas', block: 4, type: 'single', label: 'Quanto tempo por semana você pode dedicar?', options: HOURS, showIf: adult },
  {
    id: 'periodos', block: 4, type: 'multi', label: 'Em quais períodos você costuma ter tempo?', optional: true, showIf: adult,
    options: [ { value: 'manha', label: 'Manhã' }, { value: 'tarde', label: 'Tarde' }, { value: 'noite', label: 'Noite' }, { value: 'fds', label: 'Fins de semana' } ],
  },
  { id: 'celular', block: 4, type: 'single', label: 'Seu celular grava com qualidade razoável?', showIf: adult, options: [ { value: 'sim', label: 'Sim' }, { value: 'parcial', label: 'Mais ou menos' }, { value: 'nao', label: 'Não' } ], help: 'Não é preciso comprar nada para começar.' },
  { id: 'computador', block: 4, type: 'single', label: 'Você tem computador?', options: yn, showIf: adult },
  { id: 'conexao', block: 4, type: 'single', label: 'Sua internet é estável?', showIf: adult, options: [ { value: 'sim', label: 'Sim' }, { value: 'instavel', label: 'Às vezes cai' }, { value: 'nao', label: 'Não' } ] },
  { id: 'ambiente', block: 4, type: 'single', label: 'Tem um lugar para gravar com pouco barulho?', showIf: adult, options: [ { value: 'sim', label: 'Sim' }, { value: 'parcial', label: 'Às vezes' }, { value: 'nao', label: 'Não' } ] },
  { id: 'edicao_conhece', block: 4, type: 'single', label: 'Como está sua familiaridade com edição de vídeo?', showIf: adult, options: [ { value: 'sim', label: 'Edito bem' }, { value: 'basico', label: 'Sei o básico' }, { value: 'nao', label: 'Não sei editar' } ] },
  { id: 'moderador', block: 4, type: 'single', label: 'Tem alguém que poderia ajudar a moderar uma live?', options: yn, showIf: canAppear },
  { id: 'sem_investimento', block: 4, type: 'single', label: 'Prefere começar sem investir dinheiro?', options: yn, showIf: adult },
  eb('eb_a3', 4, 'A3. Posso manter uma rotina de transmissões e moderar interações.', { showIf: canAppear }),
  eb('eb_b2', 4, 'B2. Consigo gravar e editar regularmente.'),

  // BLOCO 5 — Maturidade digital
  { id: 'tem_tiktok', block: 5, type: 'single', label: 'Você já tem perfil no TikTok?', options: yn, showIf: adult },
  { id: 'perfil_link', block: 5, type: 'text', label: 'Nome de usuário (opcional)', optional: true, showIf: hasTikTok, help: 'Referência declarada. Não acessamos sua conta e um link não equivale a uma auditoria.', placeholder: '@seuperfil' },
  {
    id: 'frequencia', block: 5, type: 'single', label: 'Com que frequência você publica?', showIf: hasTikTok,
    options: [ { value: 'nao_publica', label: 'Quase não publico' }, { value: 'semanal', label: '1 a 2 vezes por semana' }, { value: '3a5', label: '3 a 5 vezes por semana' }, { value: 'diaria', label: 'Todo dia' } ],
  },
  { id: 'ja_fez_live', block: 5, type: 'single', label: 'Já fez lives?', options: yn, showIf: hasTikTok },
  { id: 'acesso_live', block: 5, type: 'single', label: 'Hoje você tem acesso ao recurso LIVE?', options: access, showIf: hasTikTok, help: 'Confira no app. O acesso depende de requisitos da plataforma que podem mudar.' },
  { id: 'acesso_shop', block: 5, type: 'single', label: 'Tem acesso ao TikTok Shop como criador afiliado?', options: access, showIf: hasTikTok },
  { id: 'usa_studio', block: 5, type: 'single', label: 'Usa o TikTok Studio para ver seus números?', options: yn, showIf: hasTikTok },
  { id: 'conhece_indicadores', block: 5, type: 'single', label: 'Você entende indicadores como retenção e alcance?', showIf: adult, options: [ { value: 'sim', label: 'Sim' }, { value: 'pouco', label: 'Um pouco' }, { value: 'nao', label: 'Não' } ] },
  { id: 'restricoes', block: 5, type: 'single', label: 'Recebeu alguma restrição ou aviso de violação recentemente?', options: [...yn, { value: 'nao_sei', label: 'Não sei', unknown: true }], showIf: hasTikTok },
  eb('eb_c2', 5, 'C2. Consigo acompanhar indicadores uma vez por semana.'),
  eb('eb_c3', 5, 'C3. Tenho disciplina para registrar resultados e mudar de hipótese.'),

  // BLOCO 6 — Afinidade com formatos
  { id: 'formato', block: 6, type: 'multi', label: 'Em quais formatos você se imagina?', options: FORMATS, showIf: adult, help: 'Escolha quantos quiser.' },
  eb('eb_b1', 6, 'B1. Gosto de criar histórias, tutoriais ou entretenimento.'),
  eb('eb_b3', 6, 'B3. Quero transformar dúvidas e experiências em séries.'),
  eb('eb_c1', 6, 'C1. Tenho interesse em testar temas e ganchos.'),
  eb('eb_e1', 6, 'E1. Gosto de aprender e testar ferramentas digitais.'),
  eb('eb_e2', 6, 'E2. Consigo verificar fatos e corrigir saídas de IA.'),
  eb('eb_e3', 6, 'E3. Posso usar automação sem enganar o público nem violar privacidade.'),

  // BLOCO 7 — Potencial comercial
  {
    id: 'interesse_monetizar', block: 7, type: 'single', label: 'Monetizar faz parte dos seus planos?', showIf: adult,
    options: [ { value: 'agora', label: 'Sim, quero começar a testar' }, { value: 'futuro', label: 'Sim, mais para frente' }, { value: 'nao_prioridade', label: 'Não é prioridade' } ],
  },
  {
    id: 'shop_experiencia', block: 7, type: 'single', label: 'Qual sua experiência com vendas ou atendimento?', showIf: adult,
    options: [ { value: 'nenhuma', label: 'Nenhuma' }, { value: 'informal', label: 'Já vendi de forma informal' }, { value: 'profissional', label: 'Trabalhei com vendas ou atendimento' } ],
  },
  {
    id: 'produtos_proprios', block: 7, type: 'single', label: 'Você tem produtos ou serviços próprios?', showIf: adult,
    options: [ { value: 'produtos', label: 'Produtos' }, { value: 'servicos', label: 'Serviços' }, { value: 'ambos', label: 'Ambos' }, { value: 'nao', label: 'Não' } ],
  },
  { id: 'afiliados', block: 7, type: 'single', label: 'Tem interesse em indicar produtos de outras marcas como afiliado?', showIf: adult, options: [ { value: 'sim', label: 'Sim' }, { value: 'talvez', label: 'Talvez' }, { value: 'nao', label: 'Não' } ] },
  eb('eb_d1', 7, 'D1. Posso demonstrar produtos honestamente.'),
  eb('eb_d3', 7, 'D3. Consigo acompanhar qualidade, regras e pedidos sem prometer resultados.'),
  eb('eb_f1', 7, 'F1. Sei identificar necessidades de um público.'),
  eb('eb_f2', 7, 'F2. Tenho interesse em oferta, posicionamento e atendimento.'),
  eb('eb_f3', 7, 'F3. Consigo controlar custos, receitas e obrigações.'),

  // BLOCO 8 — Direcionamento (não pontua: orienta o plano e o atendimento)
  { id: 'desafios', block: 8, type: 'rank', label: 'Quais são seus maiores desafios hoje?', max: 3, options: CHALLENGES, showIf: adult, help: 'Até 3, em ordem.' },
  { id: 'desafios_outro', block: 8, type: 'text', label: 'Quer detalhar algum desafio?', optional: true, showIf: adult },
  {
    id: 'apoio', block: 8, type: 'single', label: 'Que tipo de apoio faria mais diferença agora?', showIf: adult,
    options: [ { value: 'sozinho', label: 'Um plano claro para seguir sozinho' }, { value: 'conteudo', label: 'Materiais e aulas' }, { value: 'acompanhamento', label: 'Acompanhamento de perto' }, { value: 'nao_sei', label: 'Ainda não sei', unknown: true } ],
  },
  {
    id: 'aprendizado', block: 8, type: 'multi', label: 'Como você prefere aprender?', showIf: adult,
    options: [ { value: 'video', label: 'Vídeos curtos' }, { value: 'leitura', label: 'Leitura' }, { value: 'ao_vivo', label: 'Aulas e lives' }, { value: 'pratica', label: 'Praticando com desafios' } ],
  },
  {
    id: 'acompanhamento', block: 8, type: 'single', label: 'Gostaria de receber acompanhamento da equipe ROTA no futuro?', showIf: adult,
    help: 'Sua resposta não altera o resultado. O diagnóstico é entregue por completo de qualquer forma.',
    options: [ { value: 'sim', label: 'Sim' }, { value: 'talvez', label: 'Talvez' }, { value: 'nao', label: 'Não, obrigado' } ],
  },

  // BLOCO 9 — Aprofundamentos condicionais (podem ser pulados)
  {
    id: 'desc_tempo_livre', block: 9, type: 'multi', followUp: true, label: 'Quando tem tempo livre, o que você mais faz?',
    showIf: { all: [adult, { any: [{ not: { q: 'preferencias', op: 'answered' } }, { q: 'objetivos', op: 'includes', value: 'nao_sei' }] }] },
    options: [ { value: 'jogos', label: 'Jogo' }, { value: 'conversar', label: 'Converso com amigos' }, { value: 'estudar', label: 'Estudo' }, { value: 'cozinhar', label: 'Cozinho' }, { value: 'compras', label: 'Pesquiso produtos' }, { value: 'series', label: 'Vejo séries e filmes' }, { value: 'tecnologia', label: 'Mexo com tecnologia' }, { value: 'exercicio', label: 'Faço exercício' } ],
  },
  {
    id: 'jog_estilo', block: 9, type: 'single', followUp: true, label: 'Como você gostaria de jogar com público?',
    showIf: { all: [adult, { any: [{ q: 'jogos', op: 'in', value: ['sim', 'as_vezes'] }, { q: 'objetivos', op: 'includes', value: 'jogos' }] }] },
    options: [ { value: 'conversa', label: 'Jogar conversando com o chat' }, { value: 'dicas', label: 'Dar dicas e tutoriais' }, { value: 'competitivo', label: 'Partidas competitivas' }, { value: 'comunidade', label: 'Jogar com seguidores' } ],
  },
  {
    id: 'jog_equip', block: 9, type: 'single', followUp: true, label: 'Seu equipamento roda o jogo e transmite ao mesmo tempo?',
    showIf: { all: [adult, { q: 'jogos', op: 'in', value: ['sim', 'as_vezes'] }] },
    options: [ { value: 'sim', label: 'Sim' }, { value: 'parcial', label: 'Com dificuldade' }, { value: 'nao', label: 'Não' }, { value: 'nao_sei', label: 'Não sei', unknown: true } ],
  },
  {
    id: 'jan_conduzir', block: 9, type: 'scale', followUp: true, label: 'Conseguiria conduzir uma conversa com convidados por 30 minutos?',
    showIf: { all: [canAppear, { any: [{ q: 'objetivos', op: 'includes', value: ['fazer_lives', 'conhecer_pessoas'] }, { q: 'formato', op: 'includes', value: ['live_janela', 'entrevistas'] }] }] },
  },
  {
    id: 'bat_respeito', block: 9, type: 'scale', followUp: true, label: 'Consegue manter um ambiente respeitoso mesmo competindo?',
    showIf: { all: [canAppear, { q: 'objetivos', op: 'includes', value: 'batalhas' }] },
  },
  {
    id: 'edu_formato', block: 9, type: 'multi', followUp: true, optional: true, label: 'Como você ensinaria?',
    showIf: { all: [adult, { any: [{ q: 'modo_valor', op: 'includes', value: 'ensinar' }, { q: 'formato', op: 'includes', value: ['educativo', 'tutoriais'] }] }] },
    options: [ { value: 'passo', label: 'Passo a passo' }, { value: 'perguntas', label: 'Respondendo perguntas' }, { value: 'erros', label: 'Mostrando erros comuns' }, { value: 'casos', label: 'Contando casos reais' } ],
  },
  { id: 'shop_categoria', block: 9, type: 'text', followUp: true, optional: true, label: 'Que tipo de produto você demonstraria com honestidade?', showIf: { all: [adult, { any: [{ q: 'objetivos', op: 'includes', value: ['demonstrar', 'afiliado'] }, { q: 'formato', op: 'includes', value: ['demonstracao', 'shop'] }] }] } },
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
