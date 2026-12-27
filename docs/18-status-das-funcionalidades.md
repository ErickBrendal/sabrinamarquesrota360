# Melhorias implementadas e status de cada funcionalidade · v0.2.0

Legenda: ✅ Implementado e testado · 🟡 Implementado parcialmente · ⛔ Não implementado · 🔒 Bloqueado por dependência · 👤 Requer validação humana

| # | Funcionalidade (seção do briefing) | Status | Evidência |
|---|---|---|---|
| 1 | Discovery e preservação do projeto (§3) | ✅ | docs/17; v1 preservada, migração só aditiva (teste) |
| 2 | Landing com nova primeira dobra, benefícios, prévia, IA, privacidade (§5) | ✅ | evidências visuais; textos exatos do briefing |
| 3 | Bússola v2: 8 blocos, condicionais, "ainda não sei", sem contato obrigatório (§6) | ✅ | engine-v2.test, e2e |
| 4 | Estimativa de duração só após medição (§6) | ✅ | copy removida; métrica no painel |
| 5 | Correção da escala e-book × plataforma (§7) | ✅ | docs/06 (equivalência), teste "Bússola do e-book" |
| 6 | Afinidade, prontidão e elegibilidade independentes (§7) | ✅ | engine-v2.test |
| 7 | Rota de maior afinidade × rota para começar × competência complementar; empates explicados (§7) | ✅ | engine-v2.test (US01–US04) |
| 8 | 12 modalidades de LIVE com 10 informações cada (§8) | ✅ | teste de integridade; manual no resultado |
| 9 | ROTA Intelligence v2: Structured Outputs, validação, proibições (§9) | ✅ | v2-agent-and-app.test |
| 10 | Resiliência: timeout, limites, idempotência, deduplicação, custo, fallback (§9, §23) | ✅ | testes de limite, timeout, idempotência |
| 11 | Resultado "momento uau" progressivo + primeira missão (§10) | ✅ | evidências visuais |
| 12 | Cartão "Minha Rota" 1080×1920 / 1350 / 1080 (§11) | ✅ | gerado no navegador; sem dados privados |
| 13 | Atribuição de visitas do cartão (`?ref=cartao`) (§11) | 🟡 | origem registrada nos eventos; qualidade dos diagnósticos originados exige volume real |
| 14 | Rota Viva: missões, check-in semanal, Quadro 100 pontos, histórico e comparação (§12) | 🟡 | funciona por sessão no navegador (flag ROTA_VIVA). Falta login para usar em vários aparelhos |
| 15 | ROTA Academy: 7 trilhas a partir do e-book, recomendação pelo diagnóstico (§13) | ✅ | página /academy; teste de recomendação |
| 16 | Controle de acesso pago à Academy (§13) | 🔒 | depende da plataforma de pagamento escolhida |
| 17 | Semana da Vitrine interativa: calendário, missão, checklist, trilhas essencial/intensiva, sem Shop (§14) | ✅ | página /semana-da-vitrine; teste de estrutura |
| 18 | Presença em lives (§14) | ⛔ | não há dado confiável; por decisão, não é registrada |
| 19 | Sessão Zero personalizada, consentimentos separados (§15) | ✅ | e2e; teste US07 |
| 20 | ROTA CRM: pipeline de 8 etapas, responsável, próximo passo, atividades, motivo de perda (§16) | ✅ | evidência visual; eventos comerciais |
| 21 | ROTA Analytics: 16 eventos, funil, abandono, custo, filtros (§17) | ✅ | teste do funil; evidência visual |
| 22 | Radar 360° editorial com 6 etapas, rotas impactadas, aprovação de admin, rollback da base (§18) | ✅ | ação `patchRadar` e `restoreKbVersion` |
| 23 | Fontes ANPD e documentação OpenAI no Radar (§18) | 👤 | incluir URLs oficiais aprovadas pela equipe (não adicionadas sem conferência) |
| 24 | Simulador da primeira LIVE (§19, experimento 4) | ✅ | roteiro do e-book p. 19 + cronômetro; teste |
| 25 | Experimentos com feature flags e métricas (§19) | 🟡 | flags e eventos prontos; metas só após linha de base real |
| 26 | Design system e mobile-first (§20) | 🟡 | primitivos e tokens; auditoria WCAG 2.2 AA formal e teste no navegador interno do TikTok pendentes |
| 27 | Segurança: RLS, autorização no servidor, rate limiting, CSP, CSV seguro (§21) | ✅ | docs/09; testes de isolamento |
| 28 | Backups e estratégia de rollback em produção (§21) | 👤 | instruções em docs/00; execução depende do projeto Supabase |
| 29 | LGPD: finalidades separadas, transferência internacional, retenção (§22) | 👤 | rascunho em /privacidade; revisão jurídica obrigatória |
| 30 | Expurgo automático após 180 dias (§22) | ⛔ | SQL pronto em comentário da migração 0002; agendar após aprovação |
| 31 | Login Kit do TikTok (dados verificados) | 🔒 | aprovação do app no TikTok for Developers |
| 32 | Testes E2E automatizados no CI com navegador | 🟡 | roteiro Playwright usado localmente; falta pipeline de CI |
| 33 | Deploy em produção | 🔒 | por decisão do responsável (publicação manual) |


## Adicionado em 27/12/2026 · participantes e acesso restrito
| Item | Status | Evidência |
|---|---|---|
| Cadastro público de participantes (`/cadastro`) | Implementado e testado | tests/participants.test.ts; e2e (200, 400 sem consentimento, 429 no limite); captura no celular |
| Sessão Zero alimenta a lista de participantes | Implementado | api/diagnostico/contato |
| CRM de participantes com 7 status, ativação como cliente, responsável, próximo passo, histórico, busca, filtros, CSV, exclusão | Implementado e testado | tests/participants.test.ts; Playwright no painel |
| Acesso só para Erick e Sabrina (`ADMIN_EMAILS` + Supabase Auth; fechado em produção sem a lista) | Implementado e testado | testes de acesso; e2e: export 401, detalhe redireciona sem login |
| Migração 0003 com RLS | Implementado; **requer aplicação no Supabase** | teste estático da migração |
| Configurar usuários e `ADMIN_EMAILS` | **Requer ação humana** | docs/23 |
| Login do participante (área do aluno) | Não implementado | backlog |
