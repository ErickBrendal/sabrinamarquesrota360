# Modelo de dados (Supabase / Postgres)

Fonte: `supabase/migrations/0001_rota360_init.sql`. RLS habilitado em **todas** as tabelas; não existe política para `anon`.
O visitante nunca acessa tabelas diretamente: o servidor usa a service role e verifica o token do visitante pelo hash.

```mermaid
erDiagram
  methodology_versions ||--o{ diagnostic_sessions : "versão usada"
  diagnostic_sessions ||--o| diagnostic_results : gera
  diagnostic_results ||--|{ route_scores : "6 linhas"
  diagnostic_sessions ||--o{ consents : registra
  diagnostic_sessions ||--o{ leads : "contato opcional"
  diagnostic_sessions ||--o| tiktok_connections : "opcional"
  kb_items ||--o{ kb_item_versions : histórico
  radar_sources ||--o{ radar_events : detecta
  kb_items ||--o{ radar_sources : "fonte da regra"
```

| Tabela | Conteúdo | Observações |
|---|---|---|
| staff | equipe (admin, mentor) | ligada a `auth.users` |
| audit_events | quem fez o quê | sem respostas pessoais |
| methodology_versions | conteúdo JSON da metodologia | uma ativa; publicada é imutável (trigger) |
| agent_versions | versão do prompt + hash | rastreabilidade do agente |
| diagnostic_sessions | respostas, progresso, consentimento de IA | `token_hash`, expira em 180 dias |
| diagnostic_results | motor + diagnóstico JSON + origem (ia/fallback/protegido) | guarda versões da metodologia e do agente |
| route_scores | 6 scores por resultado | relatórios |
| consents | IA e contato, com versão do texto | prova de consentimento |
| leads | primeiro nome, canal, interesse, status | só com consentimento; nunca enviado à IA |
| tiktok_connections | tokens cifrados AES-256-GCM, estatísticas | só via Login Kit |
| kb_items / kb_item_versions | base de conhecimento com data de verificação e status | regras oficiais exigem URL oficial |
| radar_sources / radar_events | hash das páginas e eventos de mudança | revisão humana |
| api_usage | modelo, tokens, latência, fallback | custo e qualidade |
| commercial_config | catálogo, preços, links | preço nulo = sob consulta |


## Migração 0002 (evolução v2, somente aditiva)
| Tabela / coluna | Conteúdo | Observações |
|---|---|---|
| leads.need, origin, route_interest, maturity | Qualificação da Sessão Zero | Sem dados sensíveis |
| leads.owner, next_step, next_step_at, lost_reason | Gestão do pipeline | Motivo de perda obrigatório em "não convertido" |
| leads.share_diagnosis, promo_consent | Consentimentos separados | Diagnóstico só visível com autorização |
| leads.status | +8 etapas do pipeline v2 | Valores v1 continuam aceitos e são exibidos pelo equivalente |
| lead_activities | Notas, contatos, tarefas e mudanças de status | Cascata ao excluir o lead |
| events | Eventos de analytics | journey_id aleatório, is_demo, props filtradas; leitura só admin |
| api_usage.agent_version, cost_usd | Observabilidade e custo da IA | Custo só com preço oficial configurado |
| route_scores.readiness, ebook_score, methodology_schema | Avaliações v2 por rota | score = afinidade na v2 |
| diagnostic_results.start_route | Rota para começar agora | — |
| mission_progress | Missões iniciadas e concluídas | Por sessão |
| checkins | Check-ins semanais e Quadro ROTA | Textos passam por remoção de contatos |
| radar_events.workflow, region, summary, change_detected, routes_impacted, products_impacted, owner, published_at, effective_at, version | Fluxo editorial do Radar 360° | Aprovação só por admin |

Todas as tabelas novas têm RLS habilitado, sem política para `anon`.


## Migração 0003 (participantes, somente aditiva)
| Tabela | Conteúdo | Observações |
|---|---|---|
| participants | Cadastro (nome, e-mail único, WhatsApp, @ TikTok, momento, objetivo, interesse, origem), consentimentos, status do CRM, responsável, próximo passo, plano, turma, início/término, quem ativou, motivo | RLS; só administradores. Sem CPF, endereço, documentos ou senha |
| participant_activities | Histórico: cadastro, status, ativação, contatos e notas | Cascata ao excluir o participante |
