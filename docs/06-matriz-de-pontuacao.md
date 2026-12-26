# Matriz de pontuação · metodologia 1.0.0

Gerado de `src/lib/rota/methodology.v1.ts` por `scripts/gen-docs.ts`. Não editar à mão.

## Pesos das dimensões

| Dimensão | Peso |
|---|---|
| objetivos | 25% |
| interesses | 20% |
| comunicacao | 20% |
| estrutura | 15% |
| experiencia | 10% |
| formato | 10% |

## Faixas

| A partir de | Classificação |
|---|---|
| 80 | Alta aderência |
| 60 | Aderência promissora |
| 40 | Potencial de desenvolvimento |
| 0 | Baixa aderência no momento |

## Cálculo

1. Cada sinal vira um valor de 0 a 100 (escala 0–4 → ×25; escolha → valor do mapa; múltipla → maior valor marcado × 100; ranking → valor × peso da posição × 100).
2. A nota da dimensão é a média ponderada dos sinais **respondidos**. Resposta ausente ou "não sei" é ignorada, nunca vira zero.
3. Score da rota = soma(peso da dimensão × nota) ÷ soma dos pesos com dado conhecido. Cobertura = parcela do peso com dado.
4. Elegibilidade é separada da afinidade: LIVE e SHOP dependem de acesso; LIVE fica "não recomendado agora" para quem não quer aparecer; menor de idade entra no fluxo protegido.
5. Desempate: objetivos → estrutura → menor complexidade.
6. Confiança = cobertura média das rotas − 0,07 por inconsistência detectada (alta ≥ 0,80; média ≥ 0,55).

## Rota LIVE

Interação, transmissão, relacionamento e comunidade. Indicador-foco: Permanência e retorno do público. Complexidade 3. Depende de: acesso ao recurso LIVE.

| Dimensão | Sinais |
|---|---|
| objetivos | objetivos [fazer_lives=1, batalhas=1, conhecer_pessoas=0.85, comunidade=0.8, entretenimento=0.7, jogos=0.75, monetizar=0.5, profissional=0.5] ×1 |
| interesses | preferencias [conversas=1, entretenimento=0.85, games=0.8, musica=0.7, humor=0.6, esportes=0.6, educacao=0.5] ×1 |
| comunicacao | esc_falar (escala) ×1<br>esc_camera (escala) ×1<br>esc_desconhecidos (escala) ×1<br>esc_improvisar (escala) ×1<br>esc_ouvir (escala) ×0.8<br>esc_entretenimento (escala) ×0.6<br>esc_consistencia (escala) ×0.5 |
| estrutura | horas [ate2=20, 3a5=45, 6a10=70, 11a20=90, mais20=100] ×1.2<br>conexao [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×1<br>ambiente [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×0.8<br>celular [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×0.8<br>moderador [sim=100, nao=30] ×0.6 |
| experiencia | ja_fez_live [sim=90, nao=20] ×1.2<br>recebeu_presentes [sim=90, nao=40] ×0.5<br>tempo_criando [nunca=10, menos6m=35, 6a12m=55, 1a2a=75, mais2a=90] ×0.6<br>nivel [iniciante=30, intermediario=65, avancado=95] ×0.6 |
| formato | formato [ao_vivo=1, convidados=0.9, demonstracao=0.4] ×1<br>exposicao [sem_restricao=100, sem_rosto=25, nao_aparecer=0] ×1 |

## Rota CONTENT

Produção de conteúdo, comunicação e entretenimento. Indicador-foco: Retenção e compartilhamentos. Complexidade 1.

| Dimensão | Sinais |
|---|---|
| objetivos | objetivos [entretenimento=0.9, educacional=0.9, nicho=0.7, crescer=0.65, comunidade=0.6, marca_pessoal=0.6, jogos=0.6, profissional=0.6] ×1 |
| interesses | preferencias [humor=0.9, historias=0.9, entretenimento=0.85, culinaria=0.8, educacao=0.8, estilo_vida=0.8, noticias=0.7, esportes=0.7, musica=0.7, beleza=0.6, moda=0.6, games=0.6] ×1 |
| comunicacao | esc_criatividade (escala) ×1<br>esc_historias (escala) ×1<br>esc_edicao (escala) ×1<br>esc_consistencia (escala) ×0.8<br>esc_ensinar (escala) ×0.5<br>esc_camera (escala) ×0.4 |
| estrutura | horas [ate2=20, 3a5=45, 6a10=70, 11a20=90, mais20=100] ×1<br>celular [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×1<br>edicao_conhece [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×0.8<br>ambiente [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×0.5 |
| experiencia | tempo_criando [nunca=10, menos6m=35, 6a12m=55, 1a2a=75, mais2a=90] ×1<br>nivel [iniciante=30, intermediario=65, avancado=95] ×1<br>frequencia [nao_publico=10, mensal=35, semanal=60, 3x=85, diario=95] ×0.8 |
| formato | formato [videos_editados=1, tutoriais_tela=0.8, narracao=0.8, demonstracao=0.5, ao_vivo=0.3] ×1 |

## Rota GROWTH

Experimentos, indicadores e desenvolvimento de audiência. Indicador-foco: Conversão em seguidores relevantes. Complexidade 2.

| Dimensão | Sinais |
|---|---|
| objetivos | objetivos [crescer=1, profissional=0.8, nicho=0.6, comunidade=0.5, monetizar=0.4] ×1 |
| interesses | preferencias [tecnologia=0.6, empreendedorismo=0.6, carreira=0.5, educacao=0.4] ×1<br>esc_tecnologia (escala) ×0.6 |
| comunicacao | esc_consistencia (escala) ×1<br>esc_criatividade (escala) ×0.5<br>esc_tecnologia (escala) ×0.4 |
| estrutura | horas [ate2=20, 3a5=45, 6a10=70, 11a20=90, mais20=100] ×0.8<br>celular [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×0.5<br>computador [sim=100, nao=40] ×0.4 |
| experiencia | usa_studio [sim=90, nao=20] ×1<br>conhece_indicadores [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×1<br>tempo_criando [nunca=10, menos6m=35, 6a12m=55, 1a2a=75, mais2a=90] ×0.6<br>frequencia [nao_publico=10, mensal=35, semanal=60, 3x=85, diario=95] ×0.6 |
| formato | formato [videos_editados=0.8, tutoriais_tela=0.6, ao_vivo=0.5, narracao=0.5] ×1 |

## Rota SHOP

Demonstração de produtos, comércio e afiliados. Indicador-foco: Cliques, pedidos e qualidade da experiência. Complexidade 4. Depende de: acesso ao TikTok Shop.

| Dimensão | Sinais |
|---|---|
| objetivos | objetivos [demonstrar=1, afiliado=1, monetizar=0.7, divulgar_negocio=0.5] ×1 |
| interesses | preferencias [produtos=1, beleza=0.8, moda=0.8, culinaria=0.5, estilo_vida=0.5, tecnologia=0.4] ×1 |
| comunicacao | esc_demonstrar (escala) ×1<br>esc_camera (escala) ×0.6<br>esc_falar (escala) ×0.6<br>esc_ouvir (escala) ×0.5<br>esc_consistencia (escala) ×0.5 |
| estrutura | produtos [sim=100, nao=15] ×1.2<br>celular [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×1<br>conexao [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×0.6<br>horas [ate2=20, 3a5=45, 6a10=70, 11a20=90, mais20=100] ×0.6 |
| experiencia | ja_vendeu [sim=95, nao=30] ×1<br>shop_experiencia [nenhuma=20, alguma=60, muita=95] ×1<br>tempo_criando [nunca=10, menos6m=35, 6a12m=55, 1a2a=75, mais2a=90] ×0.4 |
| formato | formato [demonstracao=1, ao_vivo=0.6, videos_editados=0.5] ×1 |

## Rota IA

Tecnologia, ferramentas digitais, automação e inteligência artificial. Indicador-foco: Tempo poupado com qualidade e verificação. Complexidade 2.

| Dimensão | Sinais |
|---|---|
| objetivos | objetivos [aprender_ia=1, profissional=0.5, educacional=0.4, divulgar_negocio=0.4] ×1 |
| interesses | preferencias [ia=1, tecnologia=0.9, empreendedorismo=0.4, carreira=0.4, educacao=0.3] ×1<br>esc_tecnologia (escala) ×1 |
| comunicacao | esc_tecnologia (escala) ×1<br>esc_ensinar (escala) ×0.5<br>esc_edicao (escala) ×0.4<br>esc_criatividade (escala) ×0.4 |
| estrutura | computador [sim=100, nao=30] ×1<br>conexao [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×0.6<br>horas [ate2=20, 3a5=45, 6a10=70, 11a20=90, mais20=100] ×0.6 |
| experiencia | tempo_criando [nunca=10, menos6m=35, 6a12m=55, 1a2a=75, mais2a=90] ×0.5<br>nivel [iniciante=30, intermediario=65, avancado=95] ×0.5<br>edicao_conhece [sim=100, parcial=55, instavel=45, basico=55, pouco=50, nao=10] ×0.5 |
| formato | formato [tutoriais_tela=1, narracao=0.7, videos_editados=0.6] ×1 |

## Rota BUSINESS

Autoridade, serviços, produtos digitais e negócios. Indicador-foco: Oportunidades qualificadas e margem. Complexidade 4.

| Dimensão | Sinais |
|---|---|
| objetivos | objetivos [divulgar_negocio=1, marca_pessoal=0.9, profissional=0.7, monetizar=0.7, educacional=0.5] ×1 |
| interesses | preferencias [empreendedorismo=1, carreira=0.8, educacao=0.6, tecnologia=0.3] ×1 |
| comunicacao | esc_ensinar (escala) ×1<br>esc_ouvir (escala) ×0.8<br>esc_consistencia (escala) ×0.7<br>esc_falar (escala) ×0.6<br>esc_historias (escala) ×0.4 |
| estrutura | horas [ate2=20, 3a5=45, 6a10=70, 11a20=90, mais20=100] ×1<br>computador [sim=100, nao=40] ×0.6 |
| experiencia | tempo_criando [nunca=10, menos6m=35, 6a12m=55, 1a2a=75, mais2a=90] ×0.6<br>nivel [iniciante=30, intermediario=65, avancado=95] ×1<br>mentoria_antes [sim=70, nao=40] ×0.3 |
| formato | formato [convidados=0.7, tutoriais_tela=0.6, videos_editados=0.6, ao_vivo=0.6] ×1 |

## Modalidades (14)

| Modalidade | LIVE | Câmera | Sinais |
|---|---|---|---|
| LIVE de janela | sim | sim | esc_desconhecidos (escala) ×1<br>esc_ouvir (escala) ×1<br>jan_conduzir (escala) ×1.2<br>objetivos [conhecer_pessoas=1, fazer_lives=0.8, comunidade=0.7] ×1<br>formato [convidados=1, ao_vivo=0.7] ×1 |
| LIVE de conversa | sim | sim | esc_falar (escala) ×1<br>esc_ouvir (escala) ×1<br>esc_improvisar (escala) ×1<br>preferencias [conversas=1, entretenimento=0.6] ×1<br>formato [ao_vivo=1] ×1<br>objetivos [fazer_lives=0.8, comunidade=0.8, conhecer_pessoas=0.6] ×1 |
| LIVE educacional | sim | sim | esc_ensinar (escala) ×1.2<br>esc_falar (escala) ×0.6<br>objetivos [educacional=1, marca_pessoal=0.5] ×1<br>preferencias [educacao=1, carreira=0.6, tecnologia=0.5, ia=0.5] ×1 |
| LIVE de crescimento por conteúdo e interação autêntica | sim | sim | esc_consistencia (escala) ×1<br>esc_ouvir (escala) ×1<br>objetivos [crescer=1, comunidade=0.8] ×1<br>formato [ao_vivo=0.8, convidados=0.6] ×1 |
| LIVE de entretenimento | sim | sim | esc_entretenimento (escala) ×1.2<br>esc_improvisar (escala) ×1<br>esc_criatividade (escala) ×0.6<br>preferencias [humor=1, entretenimento=1, musica=0.8] ×1<br>objetivos [entretenimento=1] ×1 |
| LIVE de jogos | sim | não | objetivos [jogos=1] ×1<br>preferencias [games=1] ×1<br>jog_equip [sim=100, parcial=50, nao=10] ×1.2<br>esc_falar (escala) ×0.5<br>horas [ate2=20, 3a5=45, 6a10=70, 11a20=90, mais20=100] ×0.8 |
| LIVE de demonstração | sim | sim | esc_demonstrar (escala) ×1.2<br>produtos [sim=100, nao=10] ×1<br>objetivos [demonstrar=1] ×1<br>formato [demonstracao=1] ×1 |
| LIVE commerce | sim | sim | esc_demonstrar (escala) ×1<br>esc_falar (escala) ×0.6<br>objetivos [afiliado=1, demonstrar=0.8, monetizar=0.6] ×1<br>produtos [sim=100, nao=10] ×0.8<br>shop_experiencia [nenhuma=20, alguma=60, muita=95] ×0.6 |
| Batalhas | sim | sim | esc_competir (escala) ×1.2<br>bat_respeito (escala) ×1.2<br>esc_improvisar (escala) ×0.6<br>objetivos [batalhas=1] ×1<br>bat_experiencia [nunca=30, algumas=65, frequente=90] ×0.6 |
| Entrevistas | não | sim | esc_ouvir (escala) ×1.2<br>esc_desconhecidos (escala) ×1<br>objetivos [marca_pessoal=0.7, conhecer_pessoas=0.7, educacional=0.5] ×1<br>formato [convidados=1] ×1 |
| Talks e podcasts | não | sim | esc_falar (escala) ×1<br>esc_historias (escala) ×1<br>esc_ouvir (escala) ×0.6<br>preferencias [conversas=0.8, carreira=0.6, empreendedorismo=0.6] ×1<br>formato [convidados=0.8, ao_vivo=0.5] ×1 |
| Tutoriais | não | não | esc_ensinar (escala) ×1<br>esc_tecnologia (escala) ×0.6<br>objetivos [educacional=1, aprender_ia=0.6] ×1<br>formato [tutoriais_tela=1, narracao=0.6] ×1 |
| Produção de conteúdo sem LIVE | não | não | esc_criatividade (escala) ×1<br>esc_edicao (escala) ×1<br>esc_consistencia (escala) ×0.8<br>formato [videos_editados=1, narracao=0.8, tutoriais_tela=0.7] ×1 |
| Formato híbrido | sim | sim | esc_consistencia (escala) ×1<br>esc_criatividade (escala) ×0.6<br>esc_falar (escala) ×0.6<br>formato [ao_vivo=0.8, videos_editados=0.8] ×1<br>horas [ate2=20, 3a5=45, 6a10=70, 11a20=90, mais20=100] ×0.8 |

## Perguntas (78)

| id | bloco | tipo | pergunta | condição |
|---|---|---|---|---|
| nome | 1 | text (opcional) | Como prefere ser chamado? | — |
| maior18 | 1 | single | Você possui 18 anos ou mais? | — |
| pais | 1 | single | Em qual país você reside? | `{"q":"maior18","op":"eq","value":"sim"}` |
| tem_tiktok | 1 | single | Você já tem perfil no TikTok? | `{"q":"maior18","op":"eq","value":"sim"}` |
| perfil_link | 1 | text (opcional) | Nome de usuário ou link do perfil (opcional) | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| outras_plataformas | 1 | multi (opcional) | Usa outras plataformas? | `{"q":"maior18","op":"eq","value":"sim"}` |
| tempo_criando | 1 | single | Há quanto tempo você cria conteúdo? | `{"q":"maior18","op":"eq","value":"sim"}` |
| nivel | 1 | single | Como você se considera hoje? | `{"q":"maior18","op":"eq","value":"sim"}` |
| expectativa | 1 | text (opcional) | Qual é sua principal expectativa com este diagnóstico? | `{"q":"maior18","op":"eq","value":"sim"}` |
| objetivos | 2 | rank | Escolha até 3 objetivos, em ordem de prioridade | `{"q":"maior18","op":"eq","value":"sim"}` |
| meta_30 | 2 | text (opcional) | O que você quer ter conquistado em 30 dias? | `{"q":"maior18","op":"eq","value":"sim"}` |
| meta_60 | 2 | text (opcional) | E em 60 dias? | `{"q":"maior18","op":"eq","value":"sim"}` |
| meta_90 | 2 | text (opcional) | E em 90 dias? | `{"q":"maior18","op":"eq","value":"sim"}` |
| b3_interesses | 3 | text (opcional) | Quais são seus principais interesses e hobbies? | `{"q":"maior18","op":"eq","value":"sim"}` |
| b3_dominio | 3 | text (opcional) | Que assuntos você domina ou gosta de estudar? | `{"q":"maior18","op":"eq","value":"sim"}` |
| b3_experiencia | 3 | text (opcional) | Que experiências profissionais ou de vida você poderia compartilhar? | `{"q":"maior18","op":"eq","value":"sim"}` |
| b3_habilidades | 3 | text (opcional) | Que habilidades ou talentos você tem, e que problemas sabe resolver? | `{"q":"maior18","op":"eq","value":"sim"}` |
| b3_diferencial | 3 | text (opcional) | Sobre o que você fala naturalmente, e o que te diferencia? | `{"q":"maior18","op":"eq","value":"sim"}` |
| b3_evitar | 3 | text (opcional) | Há assuntos que você NÃO deseja abordar? | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_falar | 4 | scale | Facilidade para falar em público | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_camera | 4 | scale | Conforto em aparecer diante da câmera | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_desconhecidos | 4 | scale | Capacidade de conversar com desconhecidos | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_ensinar | 4 | scale | Interesse em ensinar outras pessoas | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_criatividade | 4 | scale | Criatividade | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_demonstrar | 4 | scale | Capacidade de demonstrar produtos | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_entretenimento | 4 | scale | Interesse em entretenimento | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_improvisar | 4 | scale | Facilidade para improvisar | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_competir | 4 | scale | Interesse em competir de forma recreativa | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_ouvir | 4 | scale | Capacidade de ouvir as pessoas | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_tecnologia | 4 | scale | Interesse por tecnologia | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_historias | 4 | scale | Facilidade para criar histórias | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_edicao | 4 | scale | Disposição para aprender edição | `{"q":"maior18","op":"eq","value":"sim"}` |
| esc_consistencia | 4 | scale | Capacidade de manter consistência | `{"q":"maior18","op":"eq","value":"sim"}` |
| horas | 5 | single | Quantas horas por semana você pode dedicar? | `{"q":"maior18","op":"eq","value":"sim"}` |
| periodos | 5 | multi (opcional) | Em quais períodos você costuma ter tempo? | `{"q":"maior18","op":"eq","value":"sim"}` |
| celular | 5 | single | Seu celular grava bem e aguenta lives? | `{"q":"maior18","op":"eq","value":"sim"}` |
| computador | 5 | single | Você tem computador? | `{"q":"maior18","op":"eq","value":"sim"}` |
| equipamentos | 5 | multi (opcional) | Possui algum destes equipamentos? | `{"q":"maior18","op":"eq","value":"sim"}` |
| conexao | 5 | single | Sua internet é estável? | `{"q":"maior18","op":"eq","value":"sim"}` |
| ambiente | 5 | single | Tem um ambiente para gravar com pouco barulho? | `{"q":"maior18","op":"eq","value":"sim"}` |
| produtos | 5 | single | Tem produtos reais que poderia demonstrar? | `{"q":"maior18","op":"eq","value":"sim"}` |
| edicao_conhece | 5 | single | Conhece ferramentas de edição de vídeo? | `{"q":"maior18","op":"eq","value":"sim"}` |
| moderador | 5 | single | Tem alguém que poderia ajudar a moderar lives? | `{"q":"maior18","op":"eq","value":"sim"}` |
| colaboracao | 5 | single | Prefere produzir sozinho ou em colaboração? | `{"q":"maior18","op":"eq","value":"sim"}` |
| exposicao | 5 | single | Tem alguma restrição de exposição ou privacidade? | `{"q":"maior18","op":"eq","value":"sim"}` |
| sem_investimento | 5 | single | Prefere começar sem investimento financeiro? | `{"q":"maior18","op":"eq","value":"sim"}` |
| seguidores | 6 | single (opcional) | Quantos seguidores, aproximadamente? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| views | 6 | single (opcional) | Visualizações médias por vídeo, se souber | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| frequencia | 6 | single | Com que frequência você publica? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| ja_fez_live | 6 | single | Já fez lives? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| recebeu_presentes | 6 | single (opcional) | Já recebeu presentes em live? | `{"all":[{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]},{"q":"ja_fez_live","op":"eq","value":"sim"}]}` |
| acesso_live | 6 | single | Hoje você tem acesso ao recurso LIVE? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| acesso_shop | 6 | single | Tem acesso ao TikTok Shop (vitrine de afiliado)? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| ja_vendeu | 6 | single (opcional) | Já vendeu produtos pelo TikTok Shop? | `{"all":[{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]},{"q":"acesso_shop","op":"eq","value":"sim"}]}` |
| usa_studio | 6 | single | Usa o TikTok Studio para ver seus números? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| conhece_indicadores | 6 | single | Entende os indicadores do seu perfil? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| restricoes | 6 | single | Já recebeu restrições ou notificações de violação? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| mentoria_antes | 6 | single (opcional) | Já participou de mentorias para criadores? | `{"q":"maior18","op":"eq","value":"sim"}` |
| fornece_capturas | 6 | single (opcional) | Toparia enviar prints dos seus indicadores numa mentoria? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"tem_tiktok","op":"eq","value":"sim"}]}` |
| preferencias | 7 | multi | Quais temas você gostaria de abordar? | `{"q":"maior18","op":"eq","value":"sim"}` |
| preferencias_outro | 7 | text (opcional) | Outro tema ou combinação que você imagina? | `{"q":"maior18","op":"eq","value":"sim"}` |
| formato | 7 | multi | Em quais formatos você se imagina? | `{"q":"maior18","op":"eq","value":"sim"}` |
| desafios | 8 | rank | Quais são seus 3 maiores desafios hoje? | `{"q":"maior18","op":"eq","value":"sim"}` |
| desafios_outro | 8 | text (opcional) | Quer detalhar algum desafio? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"desafios","op":"includes","value":"outro"}]}` |
| desc_tempo_livre | 9 | multi (aprofundamento) | Quando tem tempo livre, o que você mais faz? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":"nao_sei"},{"not":{"q":"b3_interesses","op":"answered"}}]}]}` |
| jog_plataforma | 9 | multi (aprofundamento) | Que tipo de jogo você joga? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":"jogos"},{"q":"preferencias","op":"includes","value":"games"}]}]}` |
| jog_estilo | 9 | single (aprofundamento) | Como você gostaria de jogar com público? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":"jogos"},{"q":"preferencias","op":"includes","value":"games"}]}]}` |
| jog_equip | 9 | single (aprofundamento) | Seu equipamento roda o jogo e transmite ao mesmo tempo? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":"jogos"},{"q":"preferencias","op":"includes","value":"games"}]}]}` |
| shop_experiencia | 9 | single (aprofundamento) | Qual sua experiência com vendas ou atendimento? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":["demonstrar","afiliado"]},{"q":"preferencias","op":"includes","value":"produtos"}]}]}` |
| shop_categoria | 9 | text (opcional) (aprofundamento) | Que tipo de produto você demonstraria com honestidade? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":["demonstrar","afiliado"]},{"q":"preferencias","op":"includes","value":"produtos"}]}]}` |
| jan_conduzir | 9 | scale (aprofundamento) | Conseguiria conduzir uma conversa com convidados por 30 minutos? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":["fazer_lives","conhecer_pessoas"]},{"q":"formato","op":"includes","value":"convidados"}]}]}` |
| jan_temas | 9 | text (opcional) (aprofundamento) | Que temas você puxaria numa live com convidados? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":["fazer_lives","conhecer_pessoas"]},{"q":"formato","op":"includes","value":"convidados"}]}]}` |
| bat_experiencia | 9 | single (aprofundamento) | Já participou de batalhas de LIVE? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"objetivos","op":"includes","value":"batalhas"}]}` |
| bat_respeito | 9 | scale (aprofundamento) | Consegue manter um ambiente respeitoso mesmo competindo? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"objetivos","op":"includes","value":"batalhas"}]}` |
| edu_tema | 9 | text (opcional) (aprofundamento) | O que você poderia ensinar com segurança? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":"educacional"},{"q":"esc_ensinar","op":"gte","value":3}]}]}` |
| edu_formato | 9 | multi (opcional) (aprofundamento) | Como você ensinaria? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"any":[{"q":"objetivos","op":"includes","value":"educacional"},{"q":"esc_ensinar","op":"gte","value":3}]}]}` |
| low_freq | 9 | single (aprofundamento) | Com pouco tempo, qual frequência parece sustentável? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"horas","op":"eq","value":"ate2"}]}` |
| na_formatos | 9 | multi (aprofundamento) | Sem aparecer, quais formatos você toparia? | `{"all":[{"q":"maior18","op":"eq","value":"sim"},{"q":"exposicao","op":"in","value":["sem_rosto","nao_aparecer"]}]}` |
