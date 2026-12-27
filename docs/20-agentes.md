# ROTA Intelligence · documentação do agente (v2)

| Item | Valor |
|---|---|
| Versão | `rota-intelligence-2.0.0` (hash do prompt gravado em `agent_versions`) |
| Modelo | `OPENAI_MODEL` (padrão gpt-6.1-terra) via Responses API |
| Saída | Structured Outputs com JSON Schema estrito (`docs/schemas/interpretacao.v2.schema.json`) |
| Onde roda | Somente no servidor (`src/lib/ai/v2/diagnose.ts`, `server-only`) |

## Fluxo
Questionário → validação (Zod) → motor determinístico → verificação de elegibilidade → recuperação da base aprovada (itens válidos, por rota) → OpenAI → validação estruturada e de regras → resultado. Qualquer falha cai no **fallback determinístico** (`fallback.ts`), com o mesmo formato.

## O que a IA recebe
Respostas minimizadas (sem nome, link do perfil, e-mail, telefone, @ e documentos), o resultado do motor e a base de conhecimento recuperada. Dados de contato nunca.

## O que o validador garante
- Rota de maior afinidade, rota para começar, competência complementar, afinidade, prontidão, elegibilidade e id da missão **idênticos ao motor**.
- Modalidades só entre as do motor; referências só da base fornecida.
- Sem promessas de resultado, compra/troca de engajamento, contorno de restrições, dados pessoais ou elegibilidade "confirmada".
- Plano com 7 dias em ordem.

## Resiliência e custo
| Controle | Como |
|---|---|
| Timeout | `OPENAI_TIMEOUT_MS` (padrão 25 s), 1 retentativa |
| Limite de tokens | `OPENAI_MAX_OUTPUT_TOKENS` (padrão 3500) |
| Limites de uso | `AI_DAILY_LIMIT`, `AI_MONTHLY_LIMIT` → fallback `limite_custo` |
| Idempotência | resultado único por sessão; chamadas simultâneas reaproveitam a mesma execução |
| Rate limiting | 6 conclusões por hora por IP |
| Observabilidade | `api_usage`: modelo, tokens, latência, motivo de fallback, versão do prompt, custo |
| Custo | calculado só com `OPENAI_PRICE_INPUT_PER_1M` e `OPENAI_PRICE_OUTPUT_PER_1M` informados a partir da tabela oficial vigente |

Motivos de fallback: `sem_chave`, `timeout`, `erro_api`, `validacao`, `recusa`, `limite_custo`.

## Agente v1
Preservado (`src/lib/ai/*.ts`, `bussola-agent-1.0.0`) para sessões iniciadas na metodologia 1.0.0.

## Modelo em produção
- 27/12/2026: `gpt-5-mini` foi desligado pela OpenAI em 11/12/2026 (página oficial de deprecações). Substituto oficial: `gpt-6.1-terra`, agora padrão do código. Pode ser trocado sem novo deploy de código pela variável `OPENAI_MODEL` na Vercel (exige redeploy).
- Esforço de raciocínio `low` para modelos gpt-5/gpt-6/o*: o motor já calcula tudo; a IA só interpreta.
- Falhas da OpenAI aparecem nos Runtime Logs da Vercel como `[rota-intelligence] falha na OpenAI`, com status e código (sem chave nem dados pessoais).
