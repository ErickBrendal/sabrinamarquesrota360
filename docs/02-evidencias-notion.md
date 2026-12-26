# Evidências da pesquisa no Notion

Pesquisa feita no workspace conectado do usuário em dezembro de 2026, buscando os projetos citados no briefing.

| Citado no briefing | Encontrado? | O que foi aproveitado |
|---|---|---|
| "Projeto Cérebro" | Não com esse nome. O mais próximo é o **Segundo Cérebro do EBL OS** | Padrões: Next.js App Router, Supabase com RLS, `OPENAI_API_KEY` só no servidor, `src/lib/env.ts`, separação `lib/data` e `lib/actions`, cifra AES-256-GCM com `TOKEN_ENCRYPTION_KEY`, `CRON_SECRET` para jobs |
| "Polo Louco" | Sim, como **Pollo Loko** | Padrões: chamadas de IA no servidor, histórico em Postgres, sugestão de Redis (Upstash) para rate limit distribuído, endpoint protegido por chave em cabeçalho |
| "Rota do Criador 360°" no Notion | Não encontrado | Usado o briefing, o e-book (PDF) e o kit comercial anexados |

## Limitações registradas
- O código-fonte desses projetos não estava disponível; foi seguida uma **arquitetura de referência** com os padrões acima.
- A página do Pollo Loko contém fragmentos de credenciais. **Nada foi copiado**; nenhuma credencial aparece neste repositório.
- Nenhum dado de cliente desses projetos foi reutilizado.
