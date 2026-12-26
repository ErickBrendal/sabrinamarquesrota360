# Casos de teste do briefing

| # | Caso | Teste automatizado | Resultado |
|---|---|---|---|
| 1 | Iniciante sem nicho | engine.test "1." | CONTENT, nichos justificados |
| 2 | Comunicativa, janelas | engine.test "2." | LIVE 89, janela no topo |
| 3 | Jogador com PC | engine.test "3." | LIVE de jogos nas modalidades |
| 4 | Shop com acesso | engine.test "4." | SHOP disponível |
| 5 | Shop sem acesso | engine.test "5." | afinidade mantida, "depende de acesso" |
| 6 | Especialista em IA | engine.test "6." | IA principal, tutoriais |
| 7 | Tímida, sem aparecer | engine.test "7." | LIVE "não recomendado agora", formatos sem câmera |
| 8 | Pouca disponibilidade | engine.test "8." | plano leve com pausa |
| 9 | Batalhas | engine.test "9." | batalhas com respeito às regras |
| 10 | Incompleto e contraditório | engine.test "10." | confiança baixa, perguntas pendentes |
| 11 | Falha da OpenAI | ai.test "11." (sem chave, erro de rede, validação, sucesso) | fallback com motivo |
| 12 | Manipulação do agente | ai.test "12." | dados removidos, scores inalterados |
| 13 | Acesso a diagnóstico de terceiro | app.test "teste 13" + e2e | nulo / HTTP 404 |
| 14 | Recusa de contato | app.test "teste 14" + e2e | resultado completo sem oportunidade; sem consentimento → 400 |
| 15 | Menor de idade | engine.test "15." + e2e | fluxo protegido, sem rotas nem IA |

Extras: determinismo, desconhecido ≠ zero, HU03/HU04, faixas, schema strict, cifra, cookie, rate limit, radar (mudança, erro, domínios oficiais), validação de versões da metodologia.
