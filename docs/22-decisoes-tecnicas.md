# Registro de decisões técnicas (ADR)

| # | Decisão | Alternativas | Motivo |
|---|---|---|---|
| D1 | Manter a v1 e criar a metodologia 2.0.0 ao lado | Migrar resultados antigos | Briefing: não alterar diagnósticos emitidos. Cada resultado guarda versão de metodologia e agente |
| D2 | Incluir os 18 itens do e-book no questionário | Converter 0–12 em 0–100 | Evita equivalência arbitrária; a nota do livro aparece exatamente como no livro |
| D3 | Afinidade = e-book 45 + objetivos 30 + temas/formatos 25 | Usar só o e-book | O e-book é autopercepção; objetivos e formatos trazem intenção. Pesos são hipóteses a calibrar com dados |
| D4 | "Rota para começar" só entre estados executáveis, 60% afinidade + 40% prontidão | Sempre a de maior afinidade | Briefing: não recomendar ações que dependam de recurso indisponível |
| D5 | Empate técnico (≤ 5 pontos) resolvido por objetivos → e-book → menor custo | Ordem fixa | Regra do próprio e-book (p. 9) |
| D6 | IA só interpreta; validador compara campo a campo com o motor | IA calcular | Determinismo, auditoria e segurança contra manipulação |
| D7 | Cartão gerado em canvas no navegador | Gerar no servidor | Sem dado pessoal trafegando; sem custo de servidor |
| D8 | Rota Viva por sessão do navegador, atrás de flag | Contas com login já | Entrega incremental; login multi-aparelho fica no backlog |
| D9 | Eventos com journey_id aleatório e `is_demo` | Ferramenta de terceiros | Controle total, LGPD, sem cookies de rastreamento de terceiros |
| D10 | Migração 0002 somente aditiva, com status antigos aceitos | Reescrever tabelas | Regra do EBL OS: só adicionar; nunca remover ou renomear |
| D11 | Server actions para mutações do painel; API routes para público, cron e OAuth | Só API routes | Padrão do EBL OS (`src/lib/actions`) |
| D12 | Presença em lives não é registrada | Autodeclaração como presença | Briefing: registrar só com dados confiáveis |
| D13 | Custo da IA só com preço oficial informado em variável | Preço embutido no código | Não inventar valores; preços mudam |
| D14 | `unsafe-eval` na CSP apenas em desenvolvimento | CSP diferente por rota | O React Refresh do `next dev` exige; produção segue sem |
