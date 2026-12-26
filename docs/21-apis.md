# APIs e server actions

Todas as rotas públicas aplicam rate limiting por IP e validação Zod. O visitante é identificado pelo cookie httpOnly `rota_s` (id + token; o banco guarda só o hash).

## Rotas públicas (`src/app/api`)
| Método e rota | Uso | Entrada | Saída / regras |
|---|---|---|---|
| GET `/api/diagnostico/methodology` | Perguntas da versão ativa | — | `{ version, questions }` (sem pesos) |
| POST `/api/diagnostico/start` | Iniciar ou retomar | `{ consentAi: true, consentVersion, restart? }` | Cookie da sessão; 400 sem consentimento; 10/h |
| PUT `/api/diagnostico/answers` | Salvar progresso | `{ answers }` | Saneia, poda respostas inválidas, devolve progresso |
| POST `/api/diagnostico/finish` | Calcular | — | Idempotente; 422 se faltar obrigatória; 6/h |
| GET `/api/diagnostico/result` | Ver o próprio resultado | — | 404 para quem não é dono |
| DELETE `/api/diagnostico/result` | Excluir tudo (LGPD) | — | Remove respostas, resultado, contato, missões, check-ins |
| POST `/api/diagnostico/contato` | Sessão Zero | `{ firstName, preferredChannel, email\|whatsapp, need?, consentContact: true, shareDiagnosis?, promoConsent?, origin? }` | 409 sem resultado; 5/h; honeypot |
| POST `/api/events` | Analytics | `{ name, journeyId, source?, block?, route?, methodologyVersion?, durationMs?, props? }` | Só eventos do cliente; propriedades filtradas; 240/min |
| GET/POST `/api/rota-viva` | Missões e check-ins | `{ kind: 'mission', missionId, status }` ou `{ kind: 'checkin', executed, …, quadro }` | Flag `ROTA_VIVA`; 30/h |
| GET `/api/cron/radar` | Radar diário | `Authorization: Bearer CRON_SECRET` | Relatório da verificação |
| GET `/api/tiktok/login`, `/callback` | Login Kit | — | Flag; state + PKCE |
| GET `/api/admin/export` | CSV de oportunidades | — | Só admin; auditado; anti-injeção de fórmula |

## Server actions do painel (`src/lib/actions/admin.ts`)
Cada ação confere o papel no servidor (`requireStaff`) e registra auditoria.

| Ação | Papel | Efeito |
|---|---|---|
| `patchLead` | mentor | Etapa, responsável, próximo passo, motivo de perda (obrigatório em "não convertido"); gera eventos comerciais |
| `addActivity` | mentor | Nota, contato ou tarefa com prazo |
| `patchRadar` | mentor (admin para aprovar/publicar/aplicar) | Fluxo editorial; resumo obrigatório para aprovar |
| `restoreKbVersion` | admin | Rollback de item da base (gera nova versão) |
| `upsertKbItem` | admin | Regra oficial exige URL oficial do TikTok |
| `saveMethodologyDraft` / `publishMethodology` | admin | Valida v1 ou v2, prévia com perfis fictícios, versões publicadas imutáveis |
| `saveOffers` | admin | Catálogo; preço nulo = sob consulta |
| `runRadarNow`, `reviewRadarEvent`, `updateLeadStatus`, `devLogin` | — | Ver código |
