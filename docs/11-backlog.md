# Backlog e roadmap

## Roadmap 30 / 60 / 90 dias
| Janela | Objetivo | Entregas | Critério de sucesso |
|---|---|---|---|
| 0–30 dias | Publicar com segurança e medir | Supabase + migrações 0001/0002 + seed; Vercel (Preview → Produção); revisão jurídica; preços ou "sob consulta"; teste no navegador interno do TikTok (Android e iOS); primeira semana de eventos reais | Funil com ≥ 20 inícios; zero erro crítico; fallback < 10% com chave |
| 31–60 dias | Calibrar e converter | Calibrar pesos da v2 com dados reais (nova versão 2.1.0 pelo painel); encurtar blocos com mais abandono; experimentos 1 (cartão) e 5 (Sessão Zero) com linha de base; notificação de novo contato para a equipe | Linha de base definida; metas definidas a partir dela |
| 61–90 dias | Recorrência | Login (magic link) para a Rota Viva em vários aparelhos; acesso pago à Academy conforme a plataforma escolhida; experimento 2 (check-ins) e 4 (simulador); Login Kit do TikTok se aprovado | Retorno semanal medido; missões concluídas por resultado |

## Backlog priorizado
| Prioridade | Item |
|---|---|
| P0 | Credenciais e deploy (Supabase, OpenAI, Vercel); backup antes da migração 0002 |
| P0 | Revisão jurídica: privacidade (finalidades, transferência internacional), termos, encarregado |
| P0 | Teste manual em Android, iOS e navegador interno do TikTok; auditoria WCAG 2.2 AA |
| P0 | Configurar acesso: usuários do Erick e da Sabrina no Supabase Auth + `ADMIN_EMAILS` (docs/23) |
| P1 | Aviso à equipe a cada novo cadastro de participante |
| P2 | Área do aluno (login do participante) |
| P1 | Rate limit distribuído (Upstash Redis) |
| P1 | Job de expurgo após 180 dias |
| P1 | Notificação de novo contato para a equipe (e-mail transacional) |
| P1 | URLs oficiais da ANPD e da OpenAI no Radar, aprovadas pela equipe |
| P2 | Login para a Rota Viva (vários aparelhos) e histórico de diagnósticos por pessoa |
| P2 | Editor visual da metodologia (em vez de JSON) |
| P2 | Pipeline de CI com testes E2E (Playwright) |
| P3 | Recalcular com prints do TikTok Studio enviados pela pessoa |
