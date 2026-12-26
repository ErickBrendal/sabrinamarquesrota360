# Histórias de usuário e critérios de aceite

| HU | História | Critérios de aceite | Onde |
|---|---|---|---|
| HU01 | Como visitante, quero entender a metodologia antes de responder | Home e /metodologia mostram ROTA, 6 rotas, pesos, faixas e regras de segurança | `src/app/page.tsx`, `metodologia` |
| HU02 | Como visitante, quero começar sem cadastro | Só consentimento de uso das respostas; sem CPF, senha, documento, endereço | `Wizard.tsx`, `/api/diagnostico/start` |
| HU03 | Quero perguntas que façam sentido para mim | Aprofundamentos aparecem por condição (jogos, Shop, janelas, batalhas, educação, pouco tempo, sem câmera) | `flow.ts`, teste HU03 |
| HU04 | Quero mudar uma resposta sem bagunçar o resto | Respostas de perguntas que deixaram de valer são descartadas no cliente e no servidor | `pruneAnswers`, teste HU04 |
| HU05 | Quero parar e continuar depois | Progresso salvo a cada resposta; ao voltar, retoma na primeira pendente | `/api/diagnostico/answers` |
| HU06 | Quero poder dizer "não sei" | Desconhecido reduz confiança, nunca vira zero | teste "respostas ausentes" |
| HU07 | Quero ver minha rota com justificativa | Score, faixa, elegibilidade, evidências das respostas | `Result.tsx` |
| HU08 | Quero um plano prático | Plano de 7 dias ajustado às horas disponíveis | `plan.ts` |
| HU09 | Quero falar com a equipe se fizer sentido | Contato opcional, depois do resultado, consentimento separado e não pré-marcado | `/api/diagnostico/contato`, teste 14 |
| HU10 | Como equipe, quero ver oportunidades | Lista, status, exportação CSV com auditoria | `/admin?tab=oportunidades` |
| HU11 | Como admin, quero ajustar a metodologia sem quebrar o passado | Rascunho validado, prévia com perfis de teste, versão publicada imutável, resultado guarda a versão | `actions/admin.ts` (saveMethodologyDraft/publishMethodology), trigger SQL |
| HU12 | Quero que só eu veja meu resultado | Acesso por id + token secreto (hash no banco), cookie httpOnly | teste 13 |
| HU13 | Quero apagar meus dados | Exclusão de respostas, resultado, contato e conexão TikTok | `DELETE /api/diagnostico/result` |
| HU14 | Como equipe, quero saber quando o TikTok mudar regras | Radar diário, evento para revisão, item da base vai para "revisar" | `radar/check.ts`, testes do radar |
| HU15 | Como criador, quero (se eu quiser) usar meus números reais | Conexão oficial via Login Kit, opcional, com consentimento do TikTok | `tiktok/loginkit.ts` (flag) |


## Histórias do briefing v2 (US01–US12)
Critérios de aceite e testes correspondentes em `12-testes.md`. Status de cada funcionalidade em `18-status-das-funcionalidades.md`.
