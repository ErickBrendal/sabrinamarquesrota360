# PRD · Rota do Criador 360° e Bússola do Criador 360°

## Problema
Criadores iniciantes ou em evolução não sabem por onde começar: lives, vídeos, TikTok Shop, IA ou serviços. Tentam tudo ao mesmo tempo, sem indicadores, e se expõem a práticas de risco.

## Objetivo
Oferecer um diagnóstico gratuito, rápido e honesto que aponta a rota principal e complementar, nichos, modalidades de live e um plano de 7 dias, e que conduz de forma transparente à consultoria e mentoria ROTA.

## Público
Adultos (18+) no Brasil que criam ou querem criar conteúdo no TikTok. Menores recebem fluxo de proteção.

## Métricas de sucesso
- Taxa de conclusão do diagnóstico ≥ 60%.
- Pedidos de contato ÷ diagnósticos concluídos ≥ 8% (sem contato obrigatório).
- Taxa de fallback da IA < 10% com chave configurada.
- Zero recomendações de LIVE/monetização para menores ou para quem não quer aparecer (testes automáticos).

## Evolução v0.2.0 (metodologia 2.0.0)
Ver `18-status-das-funcionalidades.md` para o status item a item do prompt mestre de evolução.

## Escopo entregue (v0.1)
| Área | Entregue |
|---|---|
| Site | Home, Metodologia, Mentores, Serviços, Produtos (catálogo parametrizável, preço sob consulta), Privacidade e Termos (rascunhos) |
| Diagnóstico | 8 blocos + aprofundamentos condicionais, uma pergunta por etapa, voltar/revisar, salvar progresso, consentimento de IA obrigatório |
| Motor | Pesos 25/20/20/15/10/10, faixas 80/60/40, 6 rotas, 14 modalidades, elegibilidade separada da afinidade, desconhecido ≠ zero, confiança e inconsistências |
| Agente | OpenAI Responses API, JSON Schema strict, validação Zod + regras, minimização de dados, timeout, limite de tokens, fallback |
| Resultado | Mapa radar, barras das 6 rotas, nichos, modalidades, melhor live, plano de 7 dias, evidências, fontes, CTA transparente, contato opcional, exclusão |
| Painel | Visão geral, diagnósticos, oportunidades (status, CSV), radar, base de conhecimento, metodologia versionada (rascunho → prévia → publicação), comercial |
| Radar | 25 fontes oficiais monitoradas por hash, revisão humana antes de mudar a base |
| TikTok | Login Kit + Display API prontos atrás de feature flag (dependem de aprovação do app) |
| Segurança | Supabase com RLS, tokens com hash, cookies httpOnly, rate limiting, CSP, auditoria sem dados pessoais |

## Fora do escopo agora
Pagamentos, deploy público, envio de e-mail/WhatsApp automático, área do aluno. Ver `11-backlog.md`.

## Decisões pendentes do responsável
Credenciais (OpenAI, Supabase, TikTok), domínio e deploy, preços e checkout, texto jurídico, canal do encarregado LGPD, direitos de imagem das fotos.
