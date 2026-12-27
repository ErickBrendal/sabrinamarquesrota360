# Relatório de testes · v0.2.0 (26/12/2026)

## Executados neste ambiente
| Tipo | Ferramenta | Resultado |
|---|---|---|
| Type checking | `npx tsc --noEmit` | sem erros |
| Lint | `npx eslint src demo` | sem erros |
| Unitários e integração | `npx vitest run` | **127/127** (motor v1 20, IA v1 12, app v1 14, motor v2 24, agente v2 + app v2 23, participantes e acesso 17, consultoria 17) |
| Build de produção | `npx next build` | ok, 31 rotas |
| Ponta a ponta (API) | `scripts/e2e-local.mjs` contra `next start` | consentimento obrigatório (400), conclusão (200), terceiro (404), contato com/sem consentimento (200/400), rate limit (429), missão e check-in (200), evento (200), exclusão (200 → 404), menor protegido |
| Ponta a ponta (navegador) | Playwright + Chrome, 390×844 e 1366×900 | diagnóstico completo pela interface (69 passos no perfil testado), resultado, mapa completo, Rota Viva, Semana da Vitrine, Academy, painel (CRM, oportunidade, Analytics); zero erro de console |
| Responsividade | capturas em `docs/evidencias/` | celular e desktop conferidos |

## Cobertura das histórias de usuário
| US | Teste |
|---|---|
| US01 iniciante | engine-v2 "US01" (rota inicial, nichos, missão; empate técnico) |
| US02 comunicadora | engine-v2 "US02" |
| US03 reservada | engine-v2 "US03" |
| US04 vendedora sem Shop | engine-v2 "US04" |
| US05 sem interesse comercial | engine-v2 "US05" (acompanhamento não muda pontuação) + e2e (resultado sem contato) |
| US06 recorrente | v2-agent-and-app "US06" (check-ins, missões, isolamento, exclusão) |
| US07 mentor | v2-agent-and-app "US07" (sem autorização, sem diagnóstico) |
| US08 administrador | validação de versões v2; versões publicadas imutáveis |
| US09 falha da OpenAI | sem chave, timeout, limite de custo, validação, idempotência |
| US10 segurança | isolamento por token (v1 e v2), e2e terceiro → 404 |
| US11 privacidade | exclusão completa; minimização; política com finalidades separadas |
| US12 analytics | funil com deduplicação e denominadores; demo separado |

Também testados: empates, dados ausentes ("não sei" ≠ zero), respostas contraditórias, determinismo, menor de idade, missão nunca depende de recurso indisponível, migração somente aditiva, propriedades de eventos sem dado pessoal.

## Não executados (e por quê)
| Teste | Motivo |
|---|---|
| Navegador interno do TikTok, Safari iOS real, Android real | Exige aparelhos; detecção de navegador interno já implementada |
| Leitor de tela (NVDA/VoiceOver) e auditoria WCAG 2.2 AA formal | Exige ferramenta e revisão humana; há rótulos ARIA, foco visível e alvos ≥ 44 px nos controles principais |
| Supabase real (RLS em banco) | Sem projeto configurado; RLS revisado no SQL |
| Chamada real à OpenAI | Sem chave neste ambiente; respostas simuladas nos testes |
| Radar contra sites do TikTok | Rede deste ambiente bloqueia; testado com páginas simuladas |
