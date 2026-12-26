import type { Signal } from '../types';
import { modalitiesV2 } from './modalities';
import { questionsV2 } from './questions';
import type { MethodologyV2 } from './types';

// Metodologia ROTA — versão 2.0.0 (dez/2026)
// AFINIDADE = Bússola do e-book (itens A1–F3) + objetivos + temas/formatos.
// PRONTIDÃO = recursos, disponibilidade e experiência para executar a rota.
// ELEGIBILIDADE = estado explícito de acesso aos recursos (LIVE, Shop); nunca confirmado pela plataforma.
// Pesos são HIPÓTESES METODOLÓGICAS autorais, a calibrar com dados reais. Não são probabilidades de sucesso.

const obj = (map: Record<string, number>): Signal => ({ kind: 'rank', q: 'objetivos', w: 1, map, positions: [1, 0.85, 0.7] });
const pref = (map: Record<string, number>, w = 1): Signal => ({ kind: 'multi', q: 'preferencias', w, map });
const fmt = (map: Record<string, number>, w = 1.2): Signal => ({ kind: 'multi', q: 'formato', w, map });
const val = (map: Record<string, number>, w = 0.8): Signal => ({ kind: 'multi', q: 'modo_valor', w, map });
const ch = (q: string, map: Record<string, number>, w = 1): Signal => ({ kind: 'choice', q, w, map });
const S = (q: string, w = 1): Signal => ({ kind: 'scale', q, w });

const HOURS = { ate2: 25, '3a5': 50, '6a10': 75, '11a20': 90, mais20: 100 };
const TRI = { sim: 100, parcial: 55, instavel: 45, basico: 60, pouco: 50, nao: 15 };
const FREQ = { nao_publica: 15, semanal: 50, '3a5': 80, diaria: 100 };
const TEMPO = { nunca: 10, menos6m: 35, '6a12m': 55, '1a2a': 75, mais2a: 90 };

export const methodologyV2: MethodologyV2 = {
  schema: 2,
  id: 'rota-bussola',
  version: '2.0.0',
  publishedAt: '2026-12-26',
  affinityWeights: { ebook: 45, objetivos: 30, interesses: 25 },
  startBlend: { affinity: 60, readiness: 40 },
  nearTie: 5,
  bands: [
    { min: 75, label: 'Afinidade forte', key: 'alta' },
    { min: 55, label: 'Afinidade promissora', key: 'promissora' },
    { min: 35, label: 'Pode ser desenvolvida', key: 'desenvolvimento' },
    { min: 0, label: 'Baixa afinidade agora', key: 'baixa' },
  ],
  ebookBands: [
    { min: 9, label: 'Forte afinidade' },
    { min: 5, label: 'Rota de desenvolvimento' },
    { min: 0, label: 'Baixa aderência' },
  ],
  questions: questionsV2,
  routes: [
    {
      id: 'LIVE', name: 'Rota LIVE', short: 'Interação, transmissão, relacionamento e comunidade.', focusMetric: 'Permanência e retorno do público', complexity: 3, competency: false,
      ebookItems: ['eb_a1', 'eb_a2', 'eb_a3'],
      affinity: {
        objetivos: [obj({ fazer_lives: 1, comunidade: 0.8, conhecer_pessoas: 0.8, batalhas: 0.9, entretenimento: 0.6, jogos: 0.6 })],
        interesses: [fmt({ live_janela: 1, conversacao: 0.9, entrevistas: 0.9, comunidades: 0.8, jogos: 0.7, entretenimento: 0.5 }), val({ conversar: 1, entreter: 0.8 })],
      },
      readiness: [ch('horas', HOURS), ch('celular', TRI), ch('conexao', TRI, 1.2), ch('ambiente', TRI), ch('moderador', { sim: 100, nao: 45 }, 0.6), ch('ja_fez_live', { sim: 100, nao: 35 }), S('esc_camera')],
      access: { q: 'acesso_live', label: 'acesso ao recurso LIVE', personalLimit: { q: 'exposicao', values: ['nao_aparecer'], reason: 'Você prefere não aparecer, então LIVE não é recomendada agora.' } },
    },
    {
      id: 'CONTENT', name: 'Rota CONTENT', short: 'Produção de conteúdo, comunicação e entretenimento.', focusMetric: 'Retenção e compartilhamentos', complexity: 1, competency: false,
      ebookItems: ['eb_b1', 'eb_b2', 'eb_b3'],
      affinity: {
        objetivos: [obj({ educacional: 0.9, entretenimento: 0.9, marca_pessoal: 0.8, nicho: 0.7, crescer: 0.7, profissional: 0.7 })],
        interesses: [fmt({ educativo: 1, entretenimento: 1, tutoriais: 0.9, reviews: 0.7, sem_rosto: 0.8, tecnologia: 0.6 }), val({ ensinar: 0.9, entreter: 1, inspirar: 0.8 })],
      },
      readiness: [ch('horas', HOURS), ch('celular', TRI), ch('edicao_conhece', TRI), ch('ambiente', TRI, 0.6), ch('frequencia', FREQ), ch('tempo_criando', TEMPO, 0.8)],
    },
    {
      id: 'GROWTH', name: 'Rota GROWTH', short: 'Experimentos, indicadores e desenvolvimento de audiência.', focusMetric: 'Conversão em seguidores relevantes', complexity: 2, competency: true,
      ebookItems: ['eb_c1', 'eb_c2', 'eb_c3'],
      affinity: {
        objetivos: [obj({ crescer: 1, profissional: 0.9, nicho: 0.6, monetizar: 0.5 })],
        interesses: [pref({ carreira: 0.6, empreendedorismo: 0.6, tecnologia: 0.5 }, 0.6), val({ ensinar: 0.4, demonstrar: 0.4 }, 0.4)],
      },
      readiness: [ch('usa_studio', { sim: 100, nao: 25 }), ch('conhece_indicadores', TRI), ch('frequencia', FREQ), ch('horas', HOURS, 0.6), ch('tempo_criando', TEMPO, 0.6)],
    },
    {
      id: 'SHOP', name: 'Rota SHOP', short: 'Demonstração de produtos, comércio e afiliados.', focusMetric: 'Cliques, pedidos e qualidade da experiência', complexity: 3, competency: false,
      ebookItems: ['eb_d1', 'eb_d2', 'eb_d3'],
      affinity: {
        objetivos: [obj({ demonstrar: 1, afiliado: 1, monetizar: 0.8, divulgar_negocio: 0.6 })],
        interesses: [fmt({ demonstracao: 1, shop: 1, reviews: 0.8 }), pref({ produtos: 1, beleza: 0.7, moda: 0.7, tecnologia: 0.5, culinaria: 0.5 }, 0.6), ch('afiliados', { sim: 100, talvez: 60, nao: 10 })],
      },
      readiness: [ch('shop_experiencia', { profissional: 100, informal: 70, nenhuma: 30 }), ch('horas', HOURS), ch('celular', TRI), ch('ambiente', TRI, 0.6), ch('conexao', TRI, 0.6)],
      access: { q: 'acesso_shop', label: 'acesso ao TikTok Shop como afiliado' },
    },
    {
      id: 'IA', name: 'Rota IA', short: 'Tecnologia, ferramentas digitais, automação e inteligência artificial.', focusMetric: 'Tempo poupado com qualidade e verificação', complexity: 2, competency: true,
      ebookItems: ['eb_e1', 'eb_e2', 'eb_e3'],
      affinity: {
        objetivos: [obj({ aprender_ia: 1, profissional: 0.5, divulgar_negocio: 0.4 })],
        interesses: [fmt({ tecnologia: 1, tutoriais: 0.6, sem_rosto: 0.4 }), pref({ ia: 1, tecnologia: 0.9 })],
      },
      readiness: [ch('computador', { sim: 100, nao: 35 }), ch('conexao', TRI), ch('edicao_conhece', TRI, 0.6), ch('horas', HOURS, 0.6)],
    },
    {
      id: 'BUSINESS', name: 'Rota BUSINESS', short: 'Autoridade, serviços, produtos digitais e negócios.', focusMetric: 'Oportunidades qualificadas e margem', complexity: 3, competency: true,
      ebookItems: ['eb_f1', 'eb_f2', 'eb_f3'],
      affinity: {
        objetivos: [obj({ divulgar_negocio: 1, marca_pessoal: 0.8, profissional: 0.8, monetizar: 0.7 })],
        interesses: [pref({ empreendedorismo: 1, carreira: 0.8 }), ch('produtos_proprios', { produtos: 100, servicos: 100, ambos: 100, nao: 20 })],
      },
      readiness: [ch('produtos_proprios', { produtos: 90, servicos: 90, ambos: 100, nao: 25 }), ch('shop_experiencia', { profissional: 100, informal: 65, nenhuma: 30 }), ch('conhece_indicadores', TRI, 0.6), ch('horas', HOURS, 0.6)],
    },
  ],
  modalities: modalitiesV2,
};
