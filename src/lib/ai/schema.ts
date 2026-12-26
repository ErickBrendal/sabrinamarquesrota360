import { z } from 'zod';
import { ROUTES } from '../rota/types';

// Contrato de resposta do agente Bússola do Criador 360° (Structured Outputs, strict).
// Os scores vêm do backend e são conferidos campo a campo antes de exibir.

const rota = z.enum(ROUTES);
const confianca = z.enum(['alta', 'media', 'baixa']);
const preparo = z.enum(['inicial', 'em_desenvolvimento', 'pronto_para_testar', 'avancado']);
const eleg = z.enum(['disponivel', 'depende_de_acesso', 'nao_recomendado_agora', 'desconhecida']);

export const DiagnosticoSchema = z.object({
  resumo_perfil: z.string().min(40).max(900),
  rota_principal: z.object({ rota, score: z.number().int().min(0).max(100), justificativa: z.string().min(20).max(600) }),
  rota_complementar: z.object({ rota, score: z.number().int().min(0).max(100), como_fortalece: z.string().min(20).max(500) }),
  scores_rotas: z.array(z.object({ rota, score: z.number().int().min(0).max(100) })).length(6),
  nichos_recomendados: z.array(z.object({ nome: z.string().max(120), justificativa: z.string().max(400), publico_inicial: z.string().max(240) })).min(1).max(3),
  publico_inicial: z.string().max(400),
  modalidades_recomendadas: z.array(z.object({ modalidade: z.string().max(120), motivo: z.string().max(400), elegibilidade: eleg })).min(1).max(3),
  melhor_live: z.object({
    live_adequada_agora: z.boolean(),
    modalidade: z.string().max(120),
    motivo: z.string().max(500),
    formato: z.string().max(300),
    dinamica: z.string().max(500),
    preparacao: z.array(z.string().max(200)).min(1).max(5),
    alternativa: z.string().max(400),
  }),
  evidencias_respostas: z.array(z.object({ pergunta: z.string().max(200), resposta: z.string().max(300), sustenta: z.string().max(200) })).max(10),
  pontos_fortes: z.array(z.string().max(200)).max(6),
  pontos_desenvolvimento: z.array(z.string().max(200)).max(6),
  nivel_preparacao: preparo,
  grau_confianca: confianca,
  restricoes_elegibilidade: z.array(z.string().max(300)).max(6),
  plano_sete_dias: z.array(z.object({ dia: z.number().int().min(1).max(7), titulo: z.string().max(80), acao: z.string().max(300) })).length(7),
  perguntas_pendentes: z.array(z.string().max(200)).max(5),
  fontes_consultadas: z.array(z.object({ id: z.string().max(40), titulo: z.string().max(200), url: z.string().max(400) })).max(8),
  aviso_diagnostico_preliminar: z.string().min(20).max(500),
});
export type Diagnostico = z.infer<typeof DiagnosticoSchema>;

// JSON Schema equivalente para a OpenAI (strict: todas as propriedades obrigatórias, sem extras).
const str = (maxLength?: number) => ({ type: 'string', ...(maxLength ? { maxLength } : {}) });
const obj = (properties: Record<string, unknown>) => ({ type: 'object', additionalProperties: false, required: Object.keys(properties), properties });
const arr = (items: unknown, minItems?: number, maxItems?: number) => ({ type: 'array', items, ...(minItems !== undefined ? { minItems } : {}), ...(maxItems !== undefined ? { maxItems } : {}) });
const rotaJ = { type: 'string', enum: [...ROUTES] };
const intJ = { type: 'integer', minimum: 0, maximum: 100 };

export const diagnosticoJsonSchema = obj({
  resumo_perfil: str(900),
  rota_principal: obj({ rota: rotaJ, score: intJ, justificativa: str(600) }),
  rota_complementar: obj({ rota: rotaJ, score: intJ, como_fortalece: str(500) }),
  scores_rotas: arr(obj({ rota: rotaJ, score: intJ }), 6, 6),
  nichos_recomendados: arr(obj({ nome: str(120), justificativa: str(400), publico_inicial: str(240) }), 1, 3),
  publico_inicial: str(400),
  modalidades_recomendadas: arr(obj({ modalidade: str(120), motivo: str(400), elegibilidade: { type: 'string', enum: ['disponivel', 'depende_de_acesso', 'nao_recomendado_agora', 'desconhecida'] } }), 1, 3),
  melhor_live: obj({ live_adequada_agora: { type: 'boolean' }, modalidade: str(120), motivo: str(500), formato: str(300), dinamica: str(500), preparacao: arr(str(200), 1, 5), alternativa: str(400) }),
  evidencias_respostas: arr(obj({ pergunta: str(200), resposta: str(300), sustenta: str(200) }), 0, 10),
  pontos_fortes: arr(str(200), 0, 6),
  pontos_desenvolvimento: arr(str(200), 0, 6),
  nivel_preparacao: { type: 'string', enum: ['inicial', 'em_desenvolvimento', 'pronto_para_testar', 'avancado'] },
  grau_confianca: { type: 'string', enum: ['alta', 'media', 'baixa'] },
  restricoes_elegibilidade: arr(str(300), 0, 6),
  plano_sete_dias: arr(obj({ dia: { type: 'integer', minimum: 1, maximum: 7 }, titulo: str(80), acao: str(300) }), 7, 7),
  perguntas_pendentes: arr(str(200), 0, 5),
  fontes_consultadas: arr(obj({ id: str(40), titulo: str(200), url: str(400) }), 0, 8),
  aviso_diagnostico_preliminar: str(500),
});
