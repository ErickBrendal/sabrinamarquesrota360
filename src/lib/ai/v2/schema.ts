import { z } from 'zod';
import { ROUTES } from '../../rota/types';

// Saída estruturada do agente ROTA Intelligence v2. A parte determinística (números, rotas, estados) vem do motor
// e é conferida campo a campo; a IA só escreve a interpretação.

const RouteEnum = z.enum(ROUTES);
const Elig = z.enum(['sem_requisito', 'acesso_declarado', 'em_preparacao', 'nao_confirmado', 'requer_verificacao', 'indisponivel']);
const str = (max = 600) => z.string().min(1).max(max);

export const InterpretacaoSchema = z.object({
  metodologia: z.object({ id: z.literal('rota-bussola'), versao: str(20) }),
  direcionamento: str(220),
  resumo_perfil: str(900),
  rota_maior_afinidade: z.object({ rota: RouteEnum, justificativa: str() }),
  rota_para_comecar: z.object({ rota: RouteEnum, justificativa: str() }),
  competencia_complementar: z.object({ rota: RouteEnum.nullable(), como_ajuda: str() }),
  avaliacoes: z.array(z.object({ rota: RouteEnum, afinidade: z.number().int().nullable(), prontidao: z.number().int().nullable(), elegibilidade: Elig })).length(6),
  nichos_candidatos: z.array(z.object({ nome: str(120), publico: str(200), problema: str(240), formato: str(160), viabilidade: str(160), status: z.literal('hipotese') })).min(1).max(3),
  posicionamento: str(300),
  modalidades: z.array(z.object({ id: str(40), motivo: str(400) })).max(4),
  primeira_missao: z.object({ id: str(40), titulo: str(200), por_que: str(300), passos: z.array(str(240)).min(2).max(6), concluida_quando: str(240) }),
  plano_sete_dias: z.array(z.object({ dia: z.number().int().min(1).max(7), titulo: str(80), acao: str(320) })).length(7),
  ideias_videos: z.array(str(160)).min(3).max(5),
  indicadores: z.array(str(160)).min(1).max(6),
  restricoes: z.array(str(400)).max(8),
  fatos_x_hipoteses: z.object({ fatos: z.array(str(240)).max(8), hipoteses: z.array(str(240)).max(8) }),
  quando_ajuda_humana: str(400),
  referencias: z.array(z.object({ id: str(60), titulo: str(200), url: z.string().max(300) })).max(8),
  aviso: str(500),
});
export type Interpretacao = z.infer<typeof InterpretacaoSchema>;

// JSON Schema estrito (Structured Outputs): todos os campos obrigatórios, sem propriedades extras.
const S = (description?: string) => ({ type: 'string', ...(description ? { description } : {}) });
const obj = (properties: Record<string, unknown>) => ({ type: 'object', additionalProperties: false, required: Object.keys(properties), properties });
const route = { type: 'string', enum: [...ROUTES] };
export const interpretacaoJsonSchema = obj({
  metodologia: obj({ id: { type: 'string', enum: ['rota-bussola'] }, versao: S() }),
  direcionamento: S('Uma frase curta e personalizada que abre o resultado.'),
  resumo_perfil: S(),
  rota_maior_afinidade: obj({ rota: route, justificativa: S() }),
  rota_para_comecar: obj({ rota: route, justificativa: S() }),
  competencia_complementar: obj({ rota: { type: ['string', 'null'], enum: [...ROUTES, null] }, como_ajuda: S() }),
  avaliacoes: { type: 'array', items: obj({ rota: route, afinidade: { type: ['integer', 'null'] }, prontidao: { type: ['integer', 'null'] }, elegibilidade: { type: 'string', enum: ['sem_requisito', 'acesso_declarado', 'em_preparacao', 'nao_confirmado', 'requer_verificacao', 'indisponivel'] } }) },
  nichos_candidatos: { type: 'array', items: obj({ nome: S(), publico: S(), problema: S(), formato: S(), viabilidade: S(), status: { type: 'string', enum: ['hipotese'] } }) },
  posicionamento: S(),
  modalidades: { type: 'array', items: obj({ id: S(), motivo: S() }) },
  primeira_missao: obj({ id: S(), titulo: S(), por_que: S(), passos: { type: 'array', items: S() }, concluida_quando: S() }),
  plano_sete_dias: { type: 'array', items: obj({ dia: { type: 'integer' }, titulo: S(), acao: S() }) },
  ideias_videos: { type: 'array', items: S() },
  indicadores: { type: 'array', items: S() },
  restricoes: { type: 'array', items: S() },
  fatos_x_hipoteses: obj({ fatos: { type: 'array', items: S() }, hipoteses: { type: 'array', items: S() } }),
  quando_ajuda_humana: S(),
  referencias: { type: 'array', items: obj({ id: S(), titulo: S(), url: S() }) },
  aviso: S(),
});
