# Matriz de perguntas e pontuação · metodologia 2.0.0

Gerado de `src/lib/rota/v2/` por `npm run docs:gen`. Não editar à mão. A v1 (1.0.0) continua preservada para diagnósticos antigos (ver fim do documento).

## Três avaliações independentes por rota

| Avaliação | Pergunta que responde | Como é calculada |
|---|---|---|
| Afinidade (0–100) | Combina com você? | Bússola do e-book 45% + objetivos 30% + temas/formatos 25%. Componente sem resposta sai da conta (não vira zero). |
| Prontidão (0–100) | Dá para executar agora? | Média ponderada de recursos, tempo e experiência da rota. |
| Elegibilidade (estado) | O recurso existe para a conta? | Estados explícitos a partir do acesso declarado, do limite de exposição, da conta e de restrições. Nunca "confirmado". |

**Rota de maior afinidade:** maior afinidade. Empate técnico (diferença ≤ 5): objetivos → Bússola do e-book → menor custo de execução (regra do e-book, p. 9).

**Rota para começar agora:** só entre rotas com elegibilidade "sem requisito" ou "acesso declarado"; nota = afinidade × 60% + prontidão × 40%.

**Competência complementar:** maior afinidade entre GROWTH, IA e BUSINESS (fora a principal e a inicial). Abaixo de 35, usa GROWTH como base transversal.

## Faixas

| Afinidade a partir de | Classificação |
|---|---|
| 75 | Afinidade forte |
| 55 | Afinidade promissora |
| 35 | Pode ser desenvolvida |
| 0 | Baixa afinidade agora |

| Bússola do e-book (soma 0–12) a partir de | Classificação (e-book p. 9) |
|---|---|
| 9 | Forte afinidade |
| 5 | Rota de desenvolvimento |
| 0 | Baixa aderência |

## Matriz de equivalência com o e-book

O e-book traz **dois instrumentos diferentes**, que a plataforma mantém separados:

| Instrumento | Onde | Mede | Na plataforma |
|---|---|---|---|
| Bússola do Criador (A1–F3, 0–4, soma 0–12 por rota) | e-book p. 8–9 | Autopercepção de afinidade | Os 18 itens estão no questionário com o mesmo texto e escala. A nota 0–12 é calculada exatamente como no livro e exibida ao lado da afinidade. |
| Quadro de avaliação ROTA (100 pontos) | e-book p. 10 | Maturidade da execução | Usado nos check-ins da Rota Viva (evolução ao longo do tempo). |
| Afinidade 0–100 da plataforma | código v2 | Afinidade composta | Usa a nota do e-book como um dos três componentes (45%). Não há conversão matemática entre 0–12 e 0–100: as duas notas são mostradas, cada uma com sua faixa. |
| Score 0–100 da v1 (pesos 25/20/20/15/10/10) | código v1 | Mistura de afinidade e estrutura | Preservado para diagnósticos emitidos antes da v2. Não é recalculado. |

| Item do e-book | Pergunta (id) | Rota |
|---|---|---|
| A1 | eb_a1 | LIVE |
| A2 | eb_a2 | LIVE |
| A3 | eb_a3 | LIVE |
| B1 | eb_b1 | CONTENT |
| B2 | eb_b2 | CONTENT |
| B3 | eb_b3 | CONTENT |
| C1 | eb_c1 | GROWTH |
| C2 | eb_c2 | GROWTH |
| C3 | eb_c3 | GROWTH |
| D1 | eb_d1 | SHOP |
| D2 | eb_d2 | SHOP |
| D3 | eb_d3 | SHOP |
| E1 | eb_e1 | IA |
| E2 | eb_e2 | IA |
| E3 | eb_e3 | IA |
| F1 | eb_f1 | BUSINESS |
| F2 | eb_f2 | BUSINESS |
| F3 | eb_f3 | BUSINESS |

## Rota LIVE

Interação, transmissão, relacionamento e comunidade. Indicador-foco: Permanência e retorno do público. Complexidade 3. Acesso: `acesso_live`; limite pessoal: `exposicao` ∈ {nao_aparecer}.

| Componente | Sinais |
|---|---|
| Bússola do e-book | A1 (eb_a1), A2 (eb_a2), A3 (eb_a3) |
| Objetivos | objetivos [fazer_lives=1, comunidade=0.8, conhecer_pessoas=0.8, batalhas=0.9, entretenimento=0.6, jogos=0.6]×1 |
| Temas e formatos | formato [live_janela=1, conversacao=0.9, entrevistas=0.9, comunidades=0.8, jogos=0.7, entretenimento=0.5]×1.2<br>modo_valor [conversar=1, entreter=0.8]×0.8 |
| Prontidão | horas [ate2=25, 3a5=50, 6a10=75, 11a20=90, mais20=100]×1<br>celular [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×1<br>conexao [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×1.2<br>ambiente [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×1<br>moderador [sim=100, nao=45]×0.6<br>ja_fez_live [sim=100, nao=35]×1<br>esc_camera (0–4)×1 |

## Rota CONTENT

Produção de conteúdo, comunicação e entretenimento. Indicador-foco: Retenção e compartilhamentos. Complexidade 1. Sem requisito de acesso.

| Componente | Sinais |
|---|---|
| Bússola do e-book | B1 (eb_b1), B2 (eb_b2), B3 (eb_b3) |
| Objetivos | objetivos [educacional=0.9, entretenimento=0.9, marca_pessoal=0.8, nicho=0.7, crescer=0.7, profissional=0.7]×1 |
| Temas e formatos | formato [educativo=1, entretenimento=1, tutoriais=0.9, reviews=0.7, sem_rosto=0.8, tecnologia=0.6]×1.2<br>modo_valor [ensinar=0.9, entreter=1, inspirar=0.8]×0.8 |
| Prontidão | horas [ate2=25, 3a5=50, 6a10=75, 11a20=90, mais20=100]×1<br>celular [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×1<br>edicao_conhece [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×1<br>ambiente [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×0.6<br>frequencia [nao_publica=15, semanal=50, 3a5=80, diaria=100]×1<br>tempo_criando [nunca=10, menos6m=35, 6a12m=55, 1a2a=75, mais2a=90]×0.8 |

## Rota GROWTH

Experimentos, indicadores e desenvolvimento de audiência. Indicador-foco: Conversão em seguidores relevantes. Complexidade 2. Também funciona como competência complementar. Sem requisito de acesso.

| Componente | Sinais |
|---|---|
| Bússola do e-book | C1 (eb_c1), C2 (eb_c2), C3 (eb_c3) |
| Objetivos | objetivos [crescer=1, profissional=0.9, nicho=0.6, monetizar=0.5]×1 |
| Temas e formatos | preferencias [carreira=0.6, empreendedorismo=0.6, tecnologia=0.5]×0.6<br>modo_valor [ensinar=0.4, demonstrar=0.4]×0.4 |
| Prontidão | usa_studio [sim=100, nao=25]×1<br>conhece_indicadores [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×1<br>frequencia [nao_publica=15, semanal=50, 3a5=80, diaria=100]×1<br>horas [ate2=25, 3a5=50, 6a10=75, 11a20=90, mais20=100]×0.6<br>tempo_criando [nunca=10, menos6m=35, 6a12m=55, 1a2a=75, mais2a=90]×0.6 |

## Rota SHOP

Demonstração de produtos, comércio e afiliados. Indicador-foco: Cliques, pedidos e qualidade da experiência. Complexidade 3. Acesso: `acesso_shop`.

| Componente | Sinais |
|---|---|
| Bússola do e-book | D1 (eb_d1), D2 (eb_d2), D3 (eb_d3) |
| Objetivos | objetivos [demonstrar=1, afiliado=1, monetizar=0.8, divulgar_negocio=0.6]×1 |
| Temas e formatos | formato [demonstracao=1, shop=1, reviews=0.8]×1.2<br>preferencias [produtos=1, beleza=0.7, moda=0.7, tecnologia=0.5, culinaria=0.5]×0.6<br>afiliados [sim=100, talvez=60, nao=10]×1 |
| Prontidão | shop_experiencia [profissional=100, informal=70, nenhuma=30]×1<br>horas [ate2=25, 3a5=50, 6a10=75, 11a20=90, mais20=100]×1<br>celular [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×1<br>ambiente [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×0.6<br>conexao [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×0.6 |

## Rota IA

Tecnologia, ferramentas digitais, automação e inteligência artificial. Indicador-foco: Tempo poupado com qualidade e verificação. Complexidade 2. Também funciona como competência complementar. Sem requisito de acesso.

| Componente | Sinais |
|---|---|
| Bússola do e-book | E1 (eb_e1), E2 (eb_e2), E3 (eb_e3) |
| Objetivos | objetivos [aprender_ia=1, profissional=0.5, divulgar_negocio=0.4]×1 |
| Temas e formatos | formato [tecnologia=1, tutoriais=0.6, sem_rosto=0.4]×1.2<br>preferencias [ia=1, tecnologia=0.9]×1 |
| Prontidão | computador [sim=100, nao=35]×1<br>conexao [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×1<br>edicao_conhece [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×0.6<br>horas [ate2=25, 3a5=50, 6a10=75, 11a20=90, mais20=100]×0.6 |

## Rota BUSINESS

Autoridade, serviços, produtos digitais e negócios. Indicador-foco: Oportunidades qualificadas e margem. Complexidade 3. Também funciona como competência complementar. Sem requisito de acesso.

| Componente | Sinais |
|---|---|
| Bússola do e-book | F1 (eb_f1), F2 (eb_f2), F3 (eb_f3) |
| Objetivos | objetivos [divulgar_negocio=1, marca_pessoal=0.8, profissional=0.8, monetizar=0.7]×1 |
| Temas e formatos | preferencias [empreendedorismo=1, carreira=0.8]×1<br>produtos_proprios [produtos=100, servicos=100, ambos=100, nao=20]×1 |
| Prontidão | produtos_proprios [produtos=90, servicos=90, ambos=100, nao=25]×1<br>shop_experiencia [profissional=100, informal=65, nenhuma=30]×1<br>conhece_indicadores [sim=100, parcial=55, instavel=45, basico=60, pouco=50, nao=15]×0.6<br>horas [ate2=25, 3a5=50, 6a10=75, 11a20=90, mais20=100]×0.6 |

## Modalidades (17)

| Modalidade | Família | Rota | Câmera | Sinais |
|---|---|---|---|---|
| LIVE de entretenimento | live | LIVE | sim | objetivos [entretenimento=1, fazer_lives=0.7]×1.2<br>formato [entretenimento=1]×1.2<br>modo_valor [entreter=1]×1<br>esc_improvisar (0–4)×1<br>eb_a2 (0–4)×1 |
| LIVE educativa | live | LIVE | sim | objetivos [educacional=1, fazer_lives=0.6]×1.2<br>formato [educativo=1, tutoriais=0.8]×1.2<br>modo_valor [ensinar=1]×1<br>eb_a1 (0–4)×1<br>eb_a2 (0–4)×1 |
| LIVE de janela (convidados) | live | LIVE | sim | objetivos [conhecer_pessoas=1, comunidade=0.8, fazer_lives=0.7]×1.2<br>formato [live_janela=1, conversacao=0.8]×1.2<br>modo_valor [conversar=1]×1<br>eb_a1 (0–4)×1<br>jan_conduzir (0–4)×1 |
| LIVE de entrevistas | live | LIVE | sim | objetivos [conhecer_pessoas=0.8, marca_pessoal=0.6, profissional=0.6]×1.2<br>formato [entrevistas=1, conversacao=0.7]×1.2<br>jan_conduzir (0–4)×1<br>eb_a1 (0–4)×1<br>roteiro [roteiro=90, misto=80, improviso=60]×0.6 |
| LIVE de jogos | live | LIVE | não | objetivos [jogos=1, entretenimento=0.5]×1.4<br>formato [jogos=1]×1.2<br>jogos [sim=100, as_vezes=60, nao=0]×1<br>jog_equip [sim=100, parcial=50, nao=10]×0.8 |
| LIVE de atualidades | live | LIVE | sim | preferencias [noticias=1, esportes=0.8, tecnologia=0.5]×1.3<br>formato [conversacao=0.8, educativo=0.6]×1.2<br>eb_a1 (0–4)×1<br>eb_e2 (0–4)×0.8 |
| LIVE de demonstração | live | LIVE | sim | objetivos [demonstrar=1, afiliado=0.6]×1.2<br>formato [demonstracao=1, reviews=0.8]×1.2<br>modo_valor [demonstrar=1]×1<br>eb_d1 (0–4)×1<br>eb_d2 (0–4)×1 |
| LIVE de tecnologia | live | LIVE | não | objetivos [aprender_ia=1, educacional=0.5]×1.2<br>formato [tecnologia=1, tutoriais=0.7]×1.2<br>preferencias [tecnologia=1, ia=1]×1<br>eb_e1 (0–4)×1<br>computador [sim=100, nao=30]×0.6 |
| LIVE de comunidade | live | LIVE | sim | objetivos [comunidade=1, conhecer_pessoas=0.8]×1.2<br>formato [comunidades=1, conversacao=0.8]×1.2<br>modo_valor [conversar=1]×1<br>comunidades [sim=100, nao=40]×0.8<br>eb_a3 (0–4)×1 |
| LIVE de batalhas | live | LIVE | sim | objetivos [batalhas=1]×1.6<br>bat_respeito (0–4)×1.2<br>esc_improvisar (0–4)×1<br>eb_a3 (0–4)×1 |
| LIVE commerce | live | SHOP | sim | objetivos [afiliado=1, demonstrar=0.8, monetizar=0.6]×1.4<br>formato [shop=1, demonstracao=0.8]×1.2<br>eb_d1 (0–4)×1<br>eb_d3 (0–4)×1<br>shop_experiencia [profissional=100, informal=70, nenhuma=30]×0.8 |
| LIVE de crescimento com conteúdo | live | LIVE | sim | objetivos [crescer=1, profissional=0.7]×1.2<br>eb_c1 (0–4)×1<br>eb_c2 (0–4)×1<br>eb_a2 (0–4)×1 |
| Vídeos educativos | conteudo | CONTENT | sim | objetivos [educacional=1, nicho=0.6, marca_pessoal=0.6]×1.2<br>formato [educativo=1]×1.2<br>modo_valor [ensinar=1]×1<br>eb_b3 (0–4)×1 |
| Entretenimento em vídeo | conteudo | CONTENT | sim | objetivos [entretenimento=1]×1.2<br>formato [entretenimento=1]×1.2<br>modo_valor [entreter=1]×1<br>eb_b1 (0–4)×1<br>preferencias [humor=1, historias=0.8, entretenimento=1]×1 |
| Tutoriais por gravação de tela | conteudo | CONTENT | não | formato [tutoriais=1, sem_rosto=1, tecnologia=0.8]×1.2<br>na_formatos [tela=1, narracao=0.8, texto=0.7]×1.2<br>exposicao [sem_restricao=40, sem_rosto=90, nao_aparecer=100]×1<br>eb_e1 (0–4)×1 |
| Reviews e demonstrações | conteudo | SHOP | não | formato [reviews=1, demonstracao=1]×1.2<br>modo_valor [demonstrar=1]×1<br>eb_d1 (0–4)×1<br>eb_d2 (0–4)×1<br>preferencias [produtos=1, beleza=0.7, moda=0.7, tecnologia=0.6]×1 |
| Vídeos narrados sem aparecer | conteudo | CONTENT | não | na_formatos [narracao=1, texto=0.9, maos=0.8]×1.4<br>exposicao [sem_restricao=20, sem_rosto=90, nao_aparecer=100]×1.2<br>formato [sem_rosto=1, educativo=0.6]×1.2<br>eb_b1 (0–4)×1 |

Regras: modalidade com câmera some para quem não quer aparecer e perde 40% para quem prefere não mostrar o rosto; LIVE perde 20% com até 2 h/semana; batalhas exigem respeito declarado ≥ 3; LIVE commerce herda o pior estado entre LIVE e SHOP. Lista final: até 3 LIVE com nota ≥ 50 e até 2 de conteúdo com nota ≥ 35 (sempre pelo menos 1 de conteúdo).

## Perguntas (73)

| id | bloco | tipo | pergunta | condição |
|---|---|---|---|---|
| nome | 1 | text (opcional) | Como prefere ser chamado? | — |
| maior18 | 1 | single | Você tem 18 anos ou mais? | — |
| momento | 1 | single | Qual frase descreve melhor o seu momento? | `{"q":"maior18","op":"eq","value":"sim"}` |
| tempo_criando | 1 | single | Há quanto tempo você cria conteúdo? | `{"q":"maior18","op":"eq","value":"sim"}` |
| objetivos | 1 | rank | Escolha até 3 objetivos, em ordem de prioridade | `{"q":"maior18","op":"eq","value":"sim"}` |
| expectativa_meses | 1 | single | O que seria um bom resultado nos próximos 3 meses? | `{"q":"maior18","op":"eq","value":"sim"}` |
| preferencias | 2 | multi | Sobre quais temas você gostaria de falar? | `{"q":"maior18","op":"eq","value":"sim"}` |
| preferencias_outro | 2 | text (opcional) | Outro tema ou combinação que você imagina? | `{"q":"maior18","op":"eq","value":"sim"}` |
| b2_dominio | 2 | text (opcional) | Que assuntos você domina ou poderia explicar para alguém? | `{"q":"maior18","op":"eq","value":"sim"}` |
| b2_problemas | 2 | text (opcional) | Que problema você sabe resolver para outras pessoas? | `{"q":"maior18","op":"eq","value":"sim"}` |
| modo_valor | 2 | multi | Como você gosta de gerar valor para as pessoas? | `{"q":"maior18","op":"eq","value":"sim"}` |
| aprender | 2 | text (opcional) | Que assunto você gostaria de aprender junto com o público? | `{"q":"maior18","op":"eq","value":"sim"}` |
| exposicao | 3 | single | Como você se sente em relação a aparecer? | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_camera | 3 | scale | Conforto em falar olhando para a câmera | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"exposicao","op":"eq","value":"sem_restricao"}]}` |
| eb_a1 | 3 | scale | A1. Consigo conduzir uma conversa por 30 minutos. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_a2 | 3 | scale | A2. Gosto de responder perguntas ao vivo. | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_improvisar | 3 | scale | Facilidade para improvisar | `{"q":"maior18","op":"eq","value":"sim"}` |
| roteiro | 3 | single | Você prefere seguir um roteiro ou improvisar? | `{"q":"maior18","op":"eq","value":"sim"}` |
| jogos | 3 | single | Você joga videogame ou jogos de celular com frequência? | `{"q":"maior18","op":"eq","value":"sim"}` |
| comunidades | 3 | single | Já organizou ou moderou grupos e comunidades? | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_d2 | 3 | scale | D2. Gosto de comparar características e responder dúvidas. | `{"q":"maior18","op":"eq","value":"sim"}` |
| horas | 4 | single | Quanto tempo por semana você pode dedicar? | `{"q":"maior18","op":"eq","value":"sim"}` |
| periodos | 4 | multi (opcional) | Em quais períodos você costuma ter tempo? | `{"q":"maior18","op":"eq","value":"sim"}` |
| celular | 4 | single | Seu celular grava com qualidade razoável? | `{"q":"maior18","op":"eq","value":"sim"}` |
| computador | 4 | single | Você tem computador? | `{"q":"maior18","op":"eq","value":"sim"}` |
| conexao | 4 | single | Sua internet é estável? | `{"q":"maior18","op":"eq","value":"sim"}` |
| ambiente | 4 | single | Tem um lugar para gravar com pouco barulho? | `{"q":"maior18","op":"eq","value":"sim"}` |
| edicao_conhece | 4 | single | Como está sua familiaridade com edição de vídeo? | `{"q":"maior18","op":"eq","value":"sim"}` |
| moderador | 4 | single | Tem alguém que poderia ajudar a moderar uma live? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"exposicao","op":"neq","value":"nao_aparecer"}]}` |
| sem_investimento | 4 | single | Prefere começar sem investir dinheiro? | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_a3 | 4 | scale | A3. Posso manter uma rotina de transmissões e moderar interações. | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"exposicao","op":"neq","value":"nao_aparecer"}]}` |
| eb_b2 | 4 | scale | B2. Consigo gravar e editar regularmente. | `{"q":"maior18","op":"eq","value":"sim"}` |
| tem_tiktok | 5 | single | Você já tem perfil no TikTok? | `{"q":"maior18","op":"eq","value":"sim"}` |
| perfil_link | 5 | text (opcional) | Nome de usuário (opcional) | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| frequencia | 5 | single | Com que frequência você publica? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| ja_fez_live | 5 | single | Já fez lives? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| acesso_live | 5 | single | Hoje você tem acesso ao recurso LIVE? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| acesso_shop | 5 | single | Tem acesso ao TikTok Shop como criador afiliado? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| usa_studio | 5 | single | Usa o TikTok Studio para ver seus números? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| conhece_indicadores | 5 | single | Você entende indicadores como retenção e alcance? | `{"q":"maior18","op":"eq","value":"sim"}` |
| restricoes | 5 | single | Recebeu alguma restrição ou aviso de violação recentemente? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| eb_c2 | 5 | scale | C2. Consigo acompanhar indicadores uma vez por semana. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_c3 | 5 | scale | C3. Tenho disciplina para registrar resultados e mudar de hipótese. | `{"q":"maior18","op":"eq","value":"sim"}` |
| formato | 6 | multi | Em quais formatos você se imagina? | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_b1 | 6 | scale | B1. Gosto de criar histórias, tutoriais ou entretenimento. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_b3 | 6 | scale | B3. Quero transformar dúvidas e experiências em séries. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_c1 | 6 | scale | C1. Tenho interesse em testar temas e ganchos. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_e1 | 6 | scale | E1. Gosto de aprender e testar ferramentas digitais. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_e2 | 6 | scale | E2. Consigo verificar fatos e corrigir saídas de IA. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_e3 | 6 | scale | E3. Posso usar automação sem enganar o público nem violar privacidade. | `{"q":"maior18","op":"eq","value":"sim"}` |
| interesse_monetizar | 7 | single | Monetizar faz parte dos seus planos? | `{"q":"maior18","op":"eq","value":"sim"}` |
| shop_experiencia | 7 | single | Qual sua experiência com vendas ou atendimento? | `{"q":"maior18","op":"eq","value":"sim"}` |
| produtos_proprios | 7 | single | Você tem produtos ou serviços próprios? | `{"q":"maior18","op":"eq","value":"sim"}` |
| afiliados | 7 | single | Tem interesse em indicar produtos de outras marcas como afiliado? | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_d1 | 7 | scale | D1. Posso demonstrar produtos honestamente. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_d3 | 7 | scale | D3. Consigo acompanhar qualidade, regras e pedidos sem prometer resultados. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_f1 | 7 | scale | F1. Sei identificar necessidades de um público. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_f2 | 7 | scale | F2. Tenho interesse em oferta, posicionamento e atendimento. | `{"q":"maior18","op":"eq","value":"sim"}` |
| eb_f3 | 7 | scale | F3. Consigo controlar custos, receitas e obrigações. | `{"q":"maior18","op":"eq","value":"sim"}` |
| desafios | 8 | rank | Quais são seus maiores desafios hoje? | `{"q":"maior18","op":"eq","value":"sim"}` |
| desafios_outro | 8 | text (opcional) | Quer detalhar algum desafio? | `{"q":"maior18","op":"eq","value":"sim"}` |
| apoio | 8 | single | Que tipo de apoio faria mais diferença agora? | `{"q":"maior18","op":"eq","value":"sim"}` |
| aprendizado | 8 | multi | Como você prefere aprender? | `{"q":"maior18","op":"eq","value":"sim"}` |
| acompanhamento | 8 | single | Gostaria de receber acompanhamento da equipe ROTA no futuro? | `{"q":"maior18","op":"eq","value":"sim"}` |
| desc_tempo_livre | 9 | multi (aprofundamento) | Quando tem tempo livre, o que você mais faz? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"not":{"q":"preferencias","op":"answered"}},{"q":"objetivos","op":"includes","value":"nao_sei"}]}]}` |
| jog_estilo | 9 | single (aprofundamento) | Como você gostaria de jogar com público? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"jogos","op":"in","value":["sim","as_vezes"]},{"q":"objetivos","op":"includes","value":"jogos"}]}]}` |
| jog_equip | 9 | single (aprofundamento) | Seu equipamento roda o jogo e transmite ao mesmo tempo? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"jogos","op":"in","value":["sim","as_vezes"]}]}` |
| jan_conduzir | 9 | scale (aprofundamento) | Conseguiria conduzir uma conversa com convidados por 30 minutos? | `{"all":[{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"exposicao","op":"neq","value":"nao_aparecer"}]},{"any":[{"q":"objetivos","op":"includes","value":["fazer_lives","conhecer_pessoas"]},{"q":"formato","op":"includes","value":["live_janela","entrevistas"]}]}]}` |
| bat_respeito | 9 | scale (aprofundamento) | Consegue manter um ambiente respeitoso mesmo competindo? | `{"all":[{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"exposicao","op":"neq","value":"nao_aparecer"}]},{"q":"objetivos","op":"includes","value":"batalhas"}]}` |
| edu_formato | 9 | multi (opcional) (aprofundamento) | Como você ensinaria? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"modo_valor","op":"includes","value":"ensinar"},{"q":"formato","op":"includes","value":["educativo","tutoriais"]}]}]}` |
| shop_categoria | 9 | text (opcional) (aprofundamento) | Que tipo de produto você demonstraria com honestidade? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":["demonstrar","afiliado"]},{"q":"formato","op":"includes","value":["demonstracao","shop"]}]}]}` |
| low_freq | 9 | single (aprofundamento) | Com pouco tempo, qual frequência parece sustentável? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"horas","op":"eq","value":"ate2"}]}` |
| na_formatos | 9 | multi (aprofundamento) | Sem aparecer, quais formatos você toparia? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"exposicao","op":"in","value":["sem_rosto","nao_aparecer"]}]}` |

## v1 preservada

Pesos objetivos 25, interesses 20, comunicacao 20, estrutura 15, experiencia 10, formato 10; faixas 80/60/40/0. Código em `src/lib/rota/methodology.v1.ts` e `engine.ts`.
