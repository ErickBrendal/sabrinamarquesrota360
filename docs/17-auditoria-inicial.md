# Relatório de auditoria inicial (linha de base) · 26/12/2026

Escopo: repositório `rota-do-criador-360` na tag v0.1.0, antes da evolução v2.

## Linha de base executada
| Verificação | Resultado |
|---|---|
| `npx tsc --noEmit` | sem erros |
| `npx eslint src demo` | sem erros |
| `npx vitest run` | 46/46 testes |
| `npx next build` | ok (Next.js 15.5, React 19, Tailwind v4) |
| Teste ponta a ponta local | consentimento, conclusão, isolamento, contato, exclusão, menor |

## O que já existia
| Área | Situação |
|---|---|
| Site, Bússola v1, resultado, painel, radar, Login Kit (flag), Supabase com RLS | Concluídos e testados |
| Agente OpenAI v1 com schema strict, validação e fallback | Concluído |
| Analytics, CRM com pipeline, Rota Viva, Academy, cartão compartilhável | Não existiam |

## Achados
| # | Achado | Gravidade | Tratamento na v2 |
|---|---|---|---|
| A1 | **Escalas divergentes:** o e-book usa a Bússola 0–12 por rota (18 itens 0–4) e um Quadro de 100 pontos; a plataforma usava um score composto 0–100 (25/20/20/15/10/10) que mistura afinidade com estrutura. São instrumentos diferentes. | Alta | Os 18 itens do e-book entram no questionário com o mesmo texto; nota 0–12 calculada como no livro; afinidade, prontidão e elegibilidade separadas; Quadro de 100 pontos usado na Rota Viva. Sem conversão arbitrária. v1 preservada. |
| A2 | Elegibilidade com 4 estados genéricos (disponível, depende de acesso, não recomendado, desconhecida). | Média | 6 estados explícitos; "confirmado" não existe. |
| A3 | Resultado longo e técnico logo no início; sem "momento uau" nem primeira missão. | Média | Resultado progressivo, missão executável, cartão compartilhável. |
| A4 | Sem instrumentação de funil; impossível saber abandono ou conversão. | Alta | Catálogo de eventos, funil com denominadores, dados de demonstração separados. |
| A5 | Painel de oportunidades sem pipeline, responsável, próximo passo ou motivo de perda. | Média | ROTA CRM com 8 etapas, atividades e eventos comerciais. |
| A6 | Radar só com "pendente/revisado/ignorado". | Média | Fluxo editorial de 6 etapas com aprovação de admin, rotas impactadas e rollback da base. |
| A7 | Sem limite diário/mensal nem custo da IA. | Média | Limites, idempotência, custo com preço oficial informado pela equipe. |
| A8 | Copy afirmava "cerca de 10 minutos" sem medição. | Baixa | Removido; tempo medido pelo evento diagnostic_completed. |
| A9 | Questionário v1 com metas 30/60/90 e números declarados (seguidores, views) pouco confiáveis. | Baixa | Substituídos por uma pergunta de expectativa e pelos itens do e-book. |
| A10 | CSP sem `unsafe-eval` quebrava o modo `next dev` (sem efeito em produção). | Baixa | `unsafe-eval` só em desenvolvimento. |
| A11 | Exportação CSV sem proteção contra injeção de fórmula. | Média | Células iniciadas por = + − @ são neutralizadas. |

## Notion
Pesquisa repetida: "Projeto Cérebro" e "Polo Louco" correspondem a "Segundo Cérebro (EBL OS)" e "Pollo Loko". Padrões reaproveitados: estrutura de pastas do EBL OS, server actions, Supabase com RLS, segredos só no servidor, Git `feature/* → develop → main`. Não existem no Notion documentos da Rota do Criador 360°, da Metodologia ROTA nem da Semana da Vitrine: foram usados o e-book, o kit comercial, o vídeo e os stories. Nenhuma credencial foi copiada.
