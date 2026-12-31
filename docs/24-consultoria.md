# Consultoria: análise de perfil, e-book no Pix, mentorias e ROTA IA

## Análise de perfil (`/analise-perfil`)
- 31 perguntas em 7 etapas: a etapa 6 (crescimento pago: compra de seguidores, Promover/Ads, trocas e apps, alcance depois) foi pedida pela Sabrina; as demais são fiéis ao formulário original "Bússola do Criador — PAPO TECH" (quem é você, comunicação, objetivos e monetização, recursos, ponto de partida, preferências e limites), mais nome/apelido, e-mail, WhatsApp e @ opcionais, mensagem e consentimento.
- Diferença para a Bússola: a Bússola é automática e gratuita; a análise é avaliada pessoalmente por Sabrina e Erick.
- Ao enviar, a pessoa vê uma leitura automática (nichos, formato de LIVE, monetização, rota de partida e alertas) calculada por regras fixas (`src/lib/analise/questions.ts`).
- Painel → **Análises de perfil**: contagem por status, lista, ficha com todas as respostas por etapa, contatos, link do perfil, notas, responsável, status (nova, em análise, respondida, virou cliente, arquivada), exclusão LGPD.
- **Rascunho da ROTA IA**: botão na ficha. A IA recebe só as respostas e o resumo (nunca nome, e-mail, WhatsApp ou @) e devolve resumo, nicho, formato de LIVE, rota, pontos fortes e de atenção, próximos passos, mensagem sugerida e mentoria indicada. Os mentores revisam antes de enviar.
- Cada envio também entra em **Participantes** com interesse "análise de perfil".

## E-book R$ 9,90 no Pix (`/ebook`)
- Página de venda com o conteúdo do kit comercial e o sumário do e-book.
- A pessoa informa nome e e-mail → o site gera um **Pix copia-e-cola e QR Code estático** (BR Code do Banco Central) com o valor e o código do pedido (`ROTAxxxxxx`).
- Não é cobrança automática: os administradores conferem o recebimento no banco e, em **Pedidos e Pix**, marcam "Pagamento confirmado" e depois "E-book enviado" (envio do PDF por e-mail).
- **Pendente:** cadastrar a chave Pix, o nome do recebedor e a cidade em Pedidos e Pix. Sem isso, a página registra o pedido e orienta a chamar no chat do TikTok (@sabrinamarques / @papotechsolucoes).
- O PDF não é publicado no site (evita distribuição sem pagamento).

## Mentorias (painel → Mentorias)
| Nível | Formato | Dificuldade | Horas | Valor-hora de referência | Preço médio de referência |
|---|---|---|---|---|---|
| 1 | Análise de Perfil | Básica | 2 | R$ 122 (Sebrae SP, Padrão remota) | R$ 244 |
| 2 | Sessão Estratégica | Básica | 4 | R$ 122 | R$ 488 |
| 3 | Mentoria Essencial (4 semanas) | Intermediária | 6 | R$ 122 | R$ 732 |
| 4 | Mentoria Acelera (8 semanas) | Avançada | 10 | R$ 260 (Sebrae SP, Avançada remota) | R$ 2.600 |
| 5 | Mentoria Business 360° (12 semanas) | Especialista | 18 | R$ 260 | R$ 4.680 |

Fonte do valor-hora: tabela de valores de consultoria do Sebrae SP, conforme compilado no estudo "Valor-hora praticado por consultorias no Brasil (2024–2025)" (link no painel). Não existe tabela oficial de preço de mentoria de criadores: o preço final é decisão dos administradores e fica só no painel. No site, os formatos aparecem em `/servicos` como "sob consulta".

## ROTA IA (assistente do site)
- Botão flutuante em todas as páginas públicas (fora do diagnóstico e do painel). Responde sobre o método, os produtos e por onde começar, e indica o próximo passo com um botão (Bússola, análise, e-book, mentorias, Semana da Vitrine, Academy).
- Regras no prompt: respostas curtas, sem promessas de resultado, sem inventar requisitos do TikTok, sem preço de mentoria, sem coletar dados pessoais; menores orientados com segurança.
- A conversa não é gravada; e-mails, telefones e CPFs digitados são removidos antes do envio à OpenAI. Uso e latência vão para `api_usage` (fonte `assistente`). Limites: 25 mensagens/hora por IP e `ASSISTANT_DAILY_LIMIT` (padrão 400/dia).

## Carteira de possíveis clientes (v5)
- Painel → **Possíveis clientes** (`/admin?tab=carteira`). Tabela `prospects` (migração 0006, só aditiva, RLS só para administradores).
- Guarda só o @, nome de exibição, origem, etapa, temperatura, responsável, interesse, datas de contato e notas. Nenhum conteúdo de conversa.
- "Importar lista": um perfil por linha (`@usuario`, `@usuario | Nome` ou link). Repetidos são ignorados.
- "Falei hoje": registra o contato e agenda o próximo para daqui a 3 dias.
- Painel reorganizado em grupos (Dia a dia, Negócio, Dados, Conteúdo) com barra lateral no computador e seletor de seções no tablet e celular. A aba **Início** mostra o que precisa de ação hoje.

## Central de Diretrizes (v6)
- Painel → **Central de Diretrizes** (`/admin?tab=radar`) e página pública **/diretrizes**.
- Leitura de 25 páginas oficiais de hora em hora pela Vercel Cron (plano Pro, minuto 7). O GitHub Actions (`.github/workflows/central-diretrizes.yml`) consulta `?modo=status` no minuto 25 e avisa.
- Guarda o texto da última leitura (`radar_sources.last_text`, migração 0007) e mostra o que entrou e o que saiu. Mudanças só de datas e números são ignoradas.
- Com a OpenAI configurada, a IA escreve um rascunho marcado "[Rascunho da IA — revisar]". Só publica no site depois que um admin revisa e remove a marcação.
- Aviso: quando há mudança, o workflow abre uma issue no GitHub (e-mail para quem acompanha o repositório). Requer o segredo `CRON_SECRET` no repositório.

## Celular e tablet (v7, 31/12/2026)
- Auditoria automática em 9 aparelhos (iPhone SE, iPhone 15, iPhone Pro Max, Galaxy S, iPad mini, iPad Air, iPad Pro 12.9, iPad Air e iPad Pro deitados) × 29 páginas: 0 rolagem lateral, 0 erros, 0 textos < 12 px, 0 campos < 16 px.
- Ponto de quebra md em 44rem (704 px): o iPad mini em pé usa o layout de tablet.
- Alvos de toque de 44 px em botões, filtros, rodapé e FAQ; campos com 16 px no toque (sem zoom do iPhone); viewport-fit=cover e áreas seguras do iPhone; dvh no lugar de vh.
- ROTA IA vira ícone no celular, acima da barra "Descobrir"; rodapé em 2 colunas no celular, com espaço para a barra fixa.
- Formulários levam ao topo do formulário a cada etapa (não ao topo da página).
