import type { Answers } from '../types';

// Perfis FICTÍCIOS para testes e prévia de versões. Não representam pessoas reais.

const allEbook = (v: number): Answers => Object.fromEntries(['a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'c1', 'c2', 'c3', 'd1', 'd2', 'd3', 'e1', 'e2', 'e3', 'f1', 'f2', 'f3'].map((k) => [`eb_${k}`, v]));

const baseAdult: Answers = {
  maior18: 'sim', momento: 'comecando', tempo_criando: 'menos6m', expectativa_meses: 'rotina', exposicao: 'sem_restricao', esc_camera: 2,
  esc_improvisar: 2, roteiro: 'misto', jogos: 'nao', comunidades: 'nao', horas: '3a5', celular: 'sim', computador: 'nao', conexao: 'sim',
  ambiente: 'sim', edicao_conhece: 'basico', moderador: 'nao', sem_investimento: 'sim', tem_tiktok: 'sim', frequencia: 'semanal',
  ja_fez_live: 'nao', acesso_live: 'nao_sei', acesso_shop: 'nao_sei', usa_studio: 'nao', conhece_indicadores: 'pouco', restricoes: 'nao',
  interesse_monetizar: 'futuro', shop_experiencia: 'nenhuma', produtos_proprios: 'nao', afiliados: 'talvez',
  desafios: ['nicho'], apoio: 'sozinho', aprendizado: ['video'], acompanhamento: 'talvez', ...allEbook(2),
};

export const PROFILES_V2: Record<string, Answers> = {
  iniciante_sem_nicho: {
    ...baseAdult, momento: 'explorando', tempo_criando: 'nunca', tem_tiktok: 'nao', objetivos: ['nao_sei'], preferencias: [], modo_valor: ['nao_sei'],
    formato: ['nao_sei'], desc_tempo_livre: ['cozinhar', 'series'], expectativa_meses: 'nao_sei',
  },
  comunicativa_lives: {
    ...baseAdult, objetivos: ['fazer_lives', 'comunidade', 'conhecer_pessoas'], preferencias: ['conversas', 'estilo_vida'], modo_valor: ['conversar', 'entreter'],
    formato: ['live_janela', 'conversacao', 'entretenimento'], esc_camera: 4, esc_improvisar: 4, acesso_live: 'sim', ja_fez_live: 'sim', moderador: 'sim',
    eb_a1: 4, eb_a2: 4, eb_a3: 3, jan_conduzir: 4, horas: '6a10', comunidades: 'sim',
  },
  reservada_sem_aparecer: {
    ...baseAdult, objetivos: ['educacional', 'nicho'], preferencias: ['tecnologia', 'educacao'], modo_valor: ['ensinar'], exposicao: 'nao_aparecer',
    formato: ['tutoriais', 'sem_rosto', 'educativo'], na_formatos: ['tela', 'narracao'], eb_a1: 1, eb_a2: 0, eb_b1: 3, eb_b3: 4, eb_e1: 4, computador: 'sim',
  },
  vendedora_sem_shop: {
    ...baseAdult, objetivos: ['afiliado', 'demonstrar', 'monetizar'], preferencias: ['beleza', 'produtos'], modo_valor: ['demonstrar'],
    formato: ['demonstracao', 'shop', 'reviews'], acesso_shop: 'nao', interesse_monetizar: 'agora', shop_experiencia: 'informal', afiliados: 'sim',
    eb_d1: 4, eb_d2: 4, eb_d3: 3,
  },
  vendedora_com_shop: {
    ...baseAdult, objetivos: ['afiliado', 'demonstrar'], preferencias: ['beleza', 'produtos'], modo_valor: ['demonstrar'], formato: ['demonstracao', 'shop', 'reviews'],
    acesso_shop: 'sim', interesse_monetizar: 'agora', shop_experiencia: 'profissional', afiliados: 'sim', eb_d1: 4, eb_d2: 4, eb_d3: 4, horas: '6a10',
  },
  especialista_ia: {
    ...baseAdult, objetivos: ['aprender_ia', 'educacional', 'profissional'], preferencias: ['ia', 'tecnologia'], modo_valor: ['ensinar'],
    formato: ['tecnologia', 'tutoriais'], computador: 'sim', edicao_conhece: 'sim', eb_e1: 4, eb_e2: 4, eb_e3: 4, b2_dominio: 'automação com IA para pequenos negócios',
  },
  jogador: {
    ...baseAdult, objetivos: ['jogos', 'entretenimento'], preferencias: ['games'], modo_valor: ['entreter'], formato: ['jogos'], jogos: 'sim', jog_equip: 'sim',
    jog_estilo: 'conversa', acesso_live: 'sim', computador: 'sim', horas: '11a20', eb_a1: 3, eb_a2: 3,
  },
  batalhas: {
    ...baseAdult, objetivos: ['batalhas', 'fazer_lives'], preferencias: ['entretenimento'], modo_valor: ['entreter'], formato: ['entretenimento', 'conversacao'],
    acesso_live: 'sim', bat_respeito: 4, esc_improvisar: 4, eb_a1: 4, eb_a2: 4, eb_a3: 4, moderador: 'sim', horas: '6a10',
  },
  pouco_tempo: { ...baseAdult, objetivos: ['nicho', 'crescer'], preferencias: ['culinaria'], modo_valor: ['ensinar'], formato: ['educativo'], horas: 'ate2', low_freq: '2' },
  contraditorio: {
    maior18: 'sim', objetivos: ['fazer_lives', 'profissional', 'divulgar_negocio'], exposicao: 'nao_aparecer', horas: 'ate2', produtos_proprios: 'nao',
    formato: ['shop'], afiliados: 'nao',
  },
  sem_interesse_comercial: { ...baseAdult, objetivos: ['educacional'], preferencias: ['historias'], modo_valor: ['inspirar'], formato: ['educativo'], interesse_monetizar: 'nao_prioridade', acompanhamento: 'nao', afiliados: 'nao' },
  menor: { maior18: 'nao' },
};
