# Relatório de segurança, privacidade e qualidade

## Controles implementados
| Risco | Controle | Onde |
|---|---|---|
| Vazamento da chave OpenAI | Uso só em rotas de servidor; módulo `server-only`; sem `NEXT_PUBLIC_` | `src/lib/ai/diagnose.ts` |
| Custo descontrolado de IA | Rate limit no `finish` (6/h por IP), `max_output_tokens` 3000, timeout 25 s, 1 retentativa, registro de tokens em `api_usage` | `finish/route.ts`, painel |
| Resposta da IA inventando números ou promessas | JSON Schema strict + Zod + regras (scores idênticos, fontes só da base, termos proibidos, LIVE vetada quando restrita) → fallback | `validate.ts`, testes 11 e 12 |
| Prompt injection pelas respostas | Respostas entram como dado; scores são do motor; validador recusa alterações | teste 12 |
| Dados pessoais na IA | Nome, link do perfil, e-mails, telefones, @ e CPF removidos antes do envio; contato nunca é enviado | `minimize.ts` |
| Acesso ao resultado de outra pessoa | id + token de 256 bits; banco guarda SHA-256; comparação em tempo constante; cookie httpOnly/SameSite | `token.ts`, teste 13 |
| Acesso direto ao banco | RLS em todas as tabelas, nenhuma política para `anon`; equipe via `is_staff()` | migração |
| Painel | Supabase Auth + tabela `staff`; ações do painel como server actions com checagem de papel; token de dev só fora de produção | `supabase/server.ts`, `actions/admin.ts` |
| Abuso de formulários | Rate limit por rota, honeypot no contato, validação Zod | rotas `/api` |
| XSS / clickjacking | CSP restritiva (fontes servidas pelo próprio site), `X-Frame-Options: DENY`, React escapa conteúdo | `next.config.mjs` |
| Tokens do TikTok | OAuth com `state` + PKCE, AES-256-GCM | `tiktok/` |
| Logs com dados pessoais | Auditoria grava só ids e contagens | `audit()` |
| Menores | Fluxo protegido sem rotas, sem IA, sem monetização | teste 15 |
| LGPD | Consentimentos versionados, exclusão pelo titular, retenção 180 dias, rascunho de política | `/privacidade` |

## Controles adicionados na v2
| Risco | Controle |
|---|---|
| IA alterando resultado ou apresentando elegibilidade como confirmada | Validador v2 campo a campo; rejeição de "elegibilidade confirmada" |
| Custo de IA | Limites diário/mensal, idempotência por sessão, custo calculado com preço oficial |
| Dados pessoais em analytics | Lista de propriedades permitidas; valores com @, números longos ou texto livre descartados |
| Mentor vendo diagnóstico sem autorização | `share_diagnosis` obrigatório; teste US07 |
| Pressão comercial | Sessão Zero só após resultado completo; sem preço, urgência ou vagas limitadas; aviso no painel contra uso de vulnerabilidades |
| Notícia não validada mudando regras | Radar: aprovar/publicar/aplicar só por admin, com resumo obrigatório; rollback da base |
| Injeção de fórmula no CSV | Neutralização de células iniciadas por = + − @ |
| Textos livres em check-ins | Remoção de e-mails, telefones, links e documentos antes de gravar |

## Riscos residuais e recomendações
- Rate limit em memória vale por instância: em produção com várias instâncias, trocar por Upstash Redis.
- Expurgo automático após 180 dias: criar job (`delete ... where expires_at < now()`), ainda não agendado.
- `script-src 'unsafe-inline'` é exigido pelo Next sem nonce; avaliar CSP com nonce no middleware.
- Política de privacidade e termos são rascunhos: revisão jurídica obrigatória antes de publicar.
- Fotos dos mentores: confirmar autorização de uso de imagem por escrito.

## Qualidade
- `npm test`: 46 testes passando (motor 20, IA 12, app/segurança/radar 14).
- `npm run typecheck` e `npm run build`: sem erros.
- Teste ponta a ponta local (`scripts/e2e-local.mjs`): consentimento obrigatório (400), conclusão, acesso de terceiro (404), contato com e sem consentimento, exclusão (404 depois), fluxo de menor.
- Acessibilidade: navegação por teclado, `role=radiogroup`, barra de progresso com `aria-valuenow`, link "pular para o conteúdo", contraste claro sobre roxo profundo.
