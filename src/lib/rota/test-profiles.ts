import type { Answers } from './types';

// Perfis de teste (dados fictícios, identificados como tal). Usados por testes e pela demonstração.
const scales = (v: Partial<Record<string, number>>, base = 2): Answers => {
  const keys = ['esc_falar', 'esc_camera', 'esc_desconhecidos', 'esc_ensinar', 'esc_criatividade', 'esc_demonstrar', 'esc_entretenimento', 'esc_improvisar', 'esc_competir', 'esc_ouvir', 'esc_tecnologia', 'esc_historias', 'esc_edicao', 'esc_consistencia'];
  const out: Answers = {};
  for (const k of keys) out[k] = v[k] ?? base;
  return out;
};

const baseAdult: Answers = {
  maior18: 'sim', pais: 'brasil', tem_tiktok: 'sim', tempo_criando: 'menos6m', nivel: 'iniciante',
  horas: '6a10', celular: 'sim', computador: 'sim', conexao: 'sim', ambiente: 'sim', produtos: 'nao',
  edicao_conhece: 'basico', moderador: 'nao', colaboracao: 'tanto_faz', exposicao: 'sem_restricao', sem_investimento: 'sim',
  frequencia: 'semanal', ja_fez_live: 'nao', acesso_live: 'sim', acesso_shop: 'nao', usa_studio: 'nao', conhece_indicadores: 'pouco', restricoes: 'nao',
};

export const PROFILES: Record<string, Answers> = {
  iniciante_sem_nicho: {
    ...baseAdult, tem_tiktok: 'nao', tempo_criando: 'nunca', objetivos: ['nao_sei'], preferencias: [], formato: ['videos_editados'],
    desafios: ['nicho', 'vergonha', 'frequencia'], desc_tempo_livre: ['cozinhar', 'series'], ...scales({}, 2),
  },
  comunicativa_janelas: {
    ...baseAdult, objetivos: ['conhecer_pessoas', 'fazer_lives', 'comunidade'], preferencias: ['conversas', 'entretenimento'],
    formato: ['ao_vivo', 'convidados'], moderador: 'sim', ja_fez_live: 'sim', jan_conduzir: 4, desafios: ['audiencia_live', 'monetizar', 'indicadores'],
    ...scales({ esc_falar: 4, esc_camera: 4, esc_desconhecidos: 4, esc_improvisar: 4, esc_ouvir: 4, esc_edicao: 1 }),
  },
  jogador_pc: {
    ...baseAdult, horas: 'mais20', objetivos: ['jogos', 'fazer_lives', 'comunidade'], preferencias: ['games'], formato: ['ao_vivo'],
    jog_plataforma: ['pc'], jog_estilo: 'casual', jog_equip: 'sim', desafios: ['audiencia_live', 'interacao', 'frequencia'],
    ...scales({ esc_falar: 3, esc_entretenimento: 4, esc_tecnologia: 4, esc_improvisar: 3 }),
  },
  shop_com_acesso: {
    ...baseAdult, acesso_shop: 'sim', ja_vendeu: 'nao', produtos: 'sim', objetivos: ['afiliado', 'demonstrar', 'monetizar'],
    preferencias: ['produtos', 'beleza'], formato: ['demonstracao', 'videos_editados'], shop_experiencia: 'alguma', desafios: ['produtos', 'diretrizes', 'monetizar'],
    ...scales({ esc_demonstrar: 4, esc_camera: 3, esc_falar: 3 }),
  },
  shop_sem_acesso: {
    ...baseAdult, acesso_shop: 'nao', produtos: 'sim', objetivos: ['afiliado', 'demonstrar'], preferencias: ['produtos', 'moda'],
    formato: ['demonstracao'], shop_experiencia: 'nenhuma', desafios: ['produtos', 'monetizar', 'nicho'], ...scales({ esc_demonstrar: 4, esc_camera: 3 }),
  },
  especialista_ia: {
    ...baseAdult, tempo_criando: '1a2a', nivel: 'intermediario', objetivos: ['aprender_ia', 'educacional', 'marca_pessoal'], preferencias: ['ia', 'tecnologia'],
    formato: ['tutoriais_tela', 'videos_editados'], edu_tema: 'automação com IA para pequenos negócios', desafios: ['frequencia', 'posicionamento', 'indicadores'],
    ...scales({ esc_tecnologia: 4, esc_ensinar: 4, esc_edicao: 3, esc_camera: 1, esc_desconhecidos: 1 }),
  },
  timida_sem_aparecer: {
    ...baseAdult, exposicao: 'nao_aparecer', objetivos: ['nicho', 'crescer'], preferencias: ['culinaria', 'estilo_vida'], formato: ['narracao', 'videos_editados'],
    na_formatos: ['maos', 'narracao'], desafios: ['vergonha', 'edicao', 'nicho'], ...scales({ esc_camera: 0, esc_falar: 0, esc_desconhecidos: 1, esc_criatividade: 3 }),
  },
  pouca_disponibilidade: {
    ...baseAdult, horas: 'ate2', low_freq: '2', objetivos: ['crescer', 'nicho'], preferencias: ['humor', 'historias'], formato: ['videos_editados'],
    desafios: ['frequencia', 'edicao', 'nicho'], ...scales({ esc_criatividade: 3, esc_historias: 3 }),
  },
  batalhas: {
    ...baseAdult, ja_fez_live: 'sim', objetivos: ['batalhas', 'fazer_lives', 'entretenimento'], preferencias: ['entretenimento', 'humor'], formato: ['ao_vivo', 'convidados'],
    bat_experiencia: 'algumas', bat_respeito: 4, desafios: ['audiencia_live', 'interacao', 'monetizar'],
    ...scales({ esc_competir: 4, esc_entretenimento: 4, esc_improvisar: 4, esc_falar: 4, esc_camera: 4 }),
  },
  incompleto_contraditorio: {
    maior18: 'sim', tem_tiktok: 'nao', tempo_criando: 'nunca', nivel: 'avancado', objetivos: ['fazer_lives', 'demonstrar', 'monetizar'],
    exposicao: 'nao_aparecer', horas: 'ate2', produtos: 'nao', formato: ['ao_vivo'],
  },
  menor: { maior18: 'nao' },
};
