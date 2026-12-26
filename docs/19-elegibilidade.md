# Elegibilidade · regras e estados (metodologia 2.0.0)

A plataforma **nunca confirma** elegibilidade: só registra o que a pessoa declarou e orienta a conferir no app. Requisitos do TikTok mudam; o Radar 360° acompanha as fontes oficiais.

## Estados
| Estado | Quando | Pode começar agora? | O que o resultado diz |
|---|---|---|---|
| Sem requisito de acesso | CONTENT, GROWTH, IA, BUSINESS | Sim | — |
| Acesso declarado | Respondeu "sim, tenho acesso" | Sim | "Você declarou… Não verificamos sua conta; confira os requisitos vigentes no app." |
| Em preparação | Respondeu "ainda não tenho" | Não | Preparar com conteúdo, sem simular o recurso nem contornar requisitos |
| Não confirmado | Respondeu "ainda não sei" | Não | Conferir no app |
| Requer verificação | Sem conta no TikTok, ou restrição/aviso recente declarado | Não | Criar conta ou verificar a saúde da conta |
| Indisponível | Limite pessoal (LIVE para quem não quer aparecer) ou menor de idade | Não | Não recomendamos agora; alternativas viáveis |

## Regras por rota
| Rota | Pergunta de acesso | Limite pessoal | Observação |
|---|---|---|---|
| LIVE | `acesso_live` | `exposicao = nao_aparecer` → indisponível | Modalidades de LIVE herdam o estado; LIVE de jogos e de tecnologia não exigem câmera |
| SHOP | `acesso_shop` | — | LIVE commerce herda o pior estado entre LIVE e SHOP |
| Demais | — | — | Sem requisito |

## Garantias testadas
- A rota para começar agora sempre tem estado executável (teste "a rota para começar agora é sempre executável").
- A missão nunca depende de recurso indisponível (teste dedicado).
- A IA não pode apresentar elegibilidade como confirmada (validador rejeita).
- Menor de idade: fluxo protegido, sem rotas, sem IA.
