# Integração com o TikTok: o que é possível e o que foi feito

## O que existe oficialmente (consulta em dezembro de 2026)
| Necessidade | API oficial | Viável para a ROTA? |
|---|---|---|
| Números reais do criador (seguidores, curtidas, vídeos, views) | **Login Kit + Display API** (`user.info.basic`, `user.info.profile`, `user.info.stats`, `video.list`) | Sim, **com app aprovado** pelo TikTok e **autorização de cada criador** |
| Dados públicos de qualquer conta, sem autorização | Research API | **Não**: restrita a pesquisa sem fins comerciais |
| Feed de mudanças nas diretrizes, LIVE, Shop | Não existe API | Resolvido com o **Radar** |
| Raspagem de perfis ou login com senha | — | **Não**: viola termos; o briefing proíbe |

Documentação: developers.tiktok.com (Login Kit overview, Display API get started, Scopes reference, App Review Guidelines, Research Tools).

## O que foi implementado
### 1. Radar de Atualizações (funciona já)
- `src/lib/radar/sources.ts`: 23 fontes do kit (`Referencias_Rota_360.tsv`) + changelog das APIs + Newsroom.
- `src/lib/radar/check.ts`: baixa cada página oficial em baixa frequência, extrai o texto, calcula SHA-256, compara com a última leitura.
- Mudou? Cria evento **pendente** no painel e marca o item correspondente da base como **revisar**. Nada vai ao site sem revisão humana.
- Agendamento: `vercel.json` (diário) chamando `/api/cron/radar` com `CRON_SECRET`; também há botão "Verificar fontes agora" no painel.
- Páginas que montam conteúdo só com JavaScript aparecem como `dynamic` no relatório: revisar manualmente.

### 2. Conexão oficial do criador (pronta, desligada)
- `src/lib/tiktok/loginkit.ts`, `/api/tiktok/login`, `/api/tiktok/callback`: OAuth 2.0 com `state` e PKCE, troca do código, `/v2/user/info/` com estatísticas e `/v2/video/list/`.
- Tokens cifrados (AES-256-GCM) em `tiktok_connections`; o resultado mostra "Dados verificados pelo TikTok".
- Ativa automaticamente quando `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, `TIKTOK_REDIRECT_URI` e `TOKEN_ENCRYPTION_KEY` existem.

## Passos para ativar a conexão oficial
1. Criar conta em developers.tiktok.com e registrar o app (nome, ícone, termos e privacidade publicados, domínio verificado).
2. Adicionar Login Kit (Web) com o redirect `https://SEU-DOMINIO/api/tiktok/callback` e o produto Display API.
3. Solicitar os escopos `user.info.profile`, `user.info.stats` e `video.list` com justificativa ("criador autoriza para receber diagnóstico com indicadores reais").
4. Gravar o vídeo de demonstração exigido na revisão, mostrando cada escopo em uso.
5. Após aprovação, preencher as variáveis e publicar.
