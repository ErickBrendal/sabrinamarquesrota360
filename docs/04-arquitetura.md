# Arquitetura

```mermaid
flowchart LR
  U[Visitante] -->|HTTPS| N[Next.js App Router]
  N -->|cookie httpOnly id.token| API[/Rotas /api/diagnostico/]
  API --> M[Motor determinístico v2<br/>afinidade · prontidão · elegibilidade<br/>src/lib/rota/v2]
  API --> A[ROTA Intelligence v2<br/>src/lib/ai/v2 · só servidor]
  A -->|Responses API · JSON Schema strict| O[(OpenAI)]
  A -->|falha/validação| F[Fallback do motor]
  API --> R[(Supabase Postgres + RLS)]
  E[Equipe] -->|Supabase Auth + staff| P[/admin]
  P --> R
  C[Vercel Cron] -->|Bearer CRON_SECRET| RD[Radar<br/>src/lib/radar]
  RD -->|GET páginas oficiais| T[(tiktok.com / support / newsroom / seller-br)]
  RD --> R
  U -. opcional .-> LK[TikTok Login Kit] --> DA[(Display API)]
```

## Princípios
- **Números vêm do motor.** A IA recebe scores prontos e só redige; o validador recusa qualquer divergência.
- **Servidor como fronteira.** Chave OpenAI, service role do Supabase e segredos do TikTok existem só no servidor (`import 'server-only'`).
- **Repositório trocável.** `getRepo()` usa Supabase quando configurado; em desenvolvimento, memória.
- **Metodologia como dado versionado.** v1 embarcada no código; versões novas ficam em `methodology_versions` e são validadas por Zod.
- **Componentes compartilhados.** O mesmo `Wizard` e `Result` rodam no site (API) e na demonstração (motor local) via a interface `DiagnosticApi`.

## Sequência do diagnóstico
1. `POST /start` com consentimento → cria sessão (token aleatório; banco guarda só o hash) e cookie.
2. `PUT /answers` a cada resposta → saneamento, poda de respostas inválidas, progresso.
3. `POST /finish` → `runEngine` → (menor: fluxo protegido) → `diagnose` (IA ou fallback) → grava resultado, uso de tokens e auditoria sem respostas.
4. `GET /result` → só com o cookie certo.
5. `POST /contato` (opcional) e `DELETE /result` (exclusão).

## Variáveis
Ver `.env.example`. Nenhum valor real é versionado.


## Módulos (v2)
| Módulo | Onde | Estado |
|---|---|---|
| Bússola do Criador 360° | `src/lib/rota/v2`, `/diagnostico` | ativo |
| ROTA Intelligence | `src/lib/ai/v2` | ativo (com chave) ou fallback |
| Rota Viva | `/minha-rota`, `/api/rota-viva` | flag `ROTA_VIVA` |
| ROTA Academy | `src/lib/academy`, `/academy` | ativo (conteúdo completo no e-book) |
| Semana da Vitrine | `src/lib/vitrine`, `/semana-da-vitrine` | ativo (progresso no navegador) |
| Radar 360° | `src/lib/radar`, painel | ativo |
| ROTA CRM | painel `crm`, `/admin/leads/[id]` | ativo |
| ROTA Analytics | `src/lib/analytics`, painel `analytics` | ativo |

Todos compartilham a metodologia versionada (`methodology_versions`); cada resultado guarda a versão de metodologia e de agente com que foi calculado.
