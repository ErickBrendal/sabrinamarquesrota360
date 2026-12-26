# Guia de manutenção

## Rotina semanal (equipe)
1. Painel → **Radar TikTok**: revisar eventos pendentes. Abrir a fonte oficial, ver o que mudou.
2. Se mudou uma regra: painel → **Base de conhecimento** → atualizar o item (texto, `data_verificacao`, `status: valido`). A versão sobe sozinha e o histórico fica em `kb_item_versions`.
3. Marcar o evento como **revisado** com uma nota do que foi feito.
4. Painel → **Oportunidades**: responder contatos e atualizar status.

## Ajustar a metodologia
1. Painel → **Metodologia** → editar o JSON (pesos, perguntas, sinais), trocar `version` (ex.: 1.1.0) e salvar rascunho.
2. Conferir a prévia com os perfis de teste (rota principal e confiança de cada um).
3. Publicar. Diagnósticos antigos continuam ligados à versão em que foram calculados.
4. Atualizar `src/lib/rota/methodology.v1.ts` só para mudanças estruturais (com testes) e regenerar docs: `npm run docs:gen`.

## Atualizar o agente
- Mudou o prompt? Incrementar `AGENT_VERSION` em `src/lib/ai/prompt.ts`, rodar `npm test`, `npm run seed:gen` e inserir a nova linha em `agent_versions`.
- Trocar de modelo: variável `OPENAI_MODEL`. Acompanhar a taxa de fallback e os tokens no painel.

## Catálogo e preços
Painel → **Comercial**: editar o JSON das ofertas. `price: null` mostra "sob consulta". `checkoutUrl` só depois de configurar a plataforma de pagamento.

## Demonstração estática
`npm run demo` gera `demo-dist/` (mesmo motor e componentes, sem IA e sem banco).

## Incidentes
- IA fora do ar: nada a fazer; o site usa a explicação automática. Ver `api_usage.fallback_reason`.
- Pico de abuso: reduzir limites em `src/lib/http/session.ts` / rotas e ativar Redis.
- Pedido de exclusão por e-mail: localizar o lead no painel e apagar a sessão correspondente no Supabase.
