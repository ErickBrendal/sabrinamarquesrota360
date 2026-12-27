# Publicação · GitHub + Vercel (mesmo fluxo do EBL OS)

Padrões seguidos (Notion · "EBL · Histórico do Projeto — Pacote de Continuidade"):
GitHub `ErickBrendal`, Vercel `erick-brendals-projects`, Git `feature/* → develop → main` só com build e testes verdes,
segredos cadastrados por você na Vercel (nunca no código nem no chat), comandos em PowerShell (use `;`, não `&&`).

## 1. Copiar o projeto para o seu computador
Descompacte o zip em `C:\Users\eblde\rota-do-criador-360` (o zip já contém o repositório Git com o histórico).

```powershell
cd C:\Users\eblde\rota-do-criador-360
npm install
npx tsc --noEmit       # typecheck
npx eslint src demo    # lint
npm test               # 46 testes
npm run build
npm run dev            # http://localhost:3000
```

## 2. Criar o repositório no GitHub (privado)
Em github.com/new: nome `rota-do-criador-360`, **privado**, sem README (o projeto já tem). Depois:

```powershell
git remote add origin https://github.com/ErickBrendal/rota-do-criador-360.git
git push -u origin main
git push -u origin develop
git push -u origin feature/rota360-base
```
Abra o PR `feature/rota360-base → develop`; com o build verde, `develop → main`.

## 3. Supabase
1. Criar projeto (região São Paulo).
2. **Backup** (Database → Backups) antes de qualquer migração. SQL Editor: rodar `supabase/migrations/0001_rota360_init.sql`, depois `0002_rota360_evolucao_v2.sql` e `0003_rota360_participantes.sql`, `0004_rota360_hardening.sql` e `0005_rota360_consultoria.sql` (somente aditivas) e por fim `supabase/seed.sql` (metodologia 2.0.0 ativa, 1.0.0 arquivada). Aplique primeiro em um projeto de homologação.
3. Rodar o **Security Advisor** do Supabase.
4. Authentication → criar os usuários da equipe; inserir em `public.staff` (`role` = `admin` ou `mentor`).

## 4. Vercel
1. Add New → Project → importar `ErickBrendal/rota-do-criador-360` no workspace `erick-brendals-projects`.
2. Framework: Next.js (detectado). Production Branch: `main`. `develop` gera Preview.
3. Settings → Environment Variables (você cadastra; nomes em `.env.example`):

| Variável | Ambiente | Obrigatória |
|---|---|---|
| NEXT_PUBLIC_APP_URL | Production / Preview | sim |
| NEXT_PUBLIC_SUPABASE_URL | todos | sim |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | todos | sim |
| SUPABASE_SERVICE_ROLE_KEY | todos (secreta) | sim |
| OPENAI_API_KEY | todos (secreta) | recomendada |
| OPENAI_MODEL | todos | opcional (gpt-6.1-terra) |
| CRON_SECRET | Production (secreta) | sim, para o Radar |
| ADMIN_EMAILS | todos (secreta não é preciso) | **sim**: e-mails do Erick e da Sabrina; sem ela ninguém entra no painel |
| AI_DAILY_LIMIT / AI_MONTHLY_LIMIT | todos | recomendado (padrão 300 / 5000) |
| OPENAI_PRICE_INPUT_PER_1M / OPENAI_PRICE_OUTPUT_PER_1M | todos | para o painel calcular custo (valores da tabela oficial vigente) |
| ROTA_VIVA | Preview: 1 · Production: quando aprovado | não |
| TIKTOK_CLIENT_KEY / TIKTOK_CLIENT_SECRET / TIKTOK_REDIRECT_URI / TOKEN_ENCRYPTION_KEY | Production | só após aprovação no TikTok |

Não defina `ADMIN_DEV_TOKEN` nem `ALLOW_MEMORY_DB` na Vercel. Em Preview, os eventos são marcados como demonstração automaticamente (`VERCEL_ENV`).

4. Deploy. O `vercel.json` agenda o Radar 1x/dia (`/api/cron/radar`).

## 5. Checklist antes de divulgar o link
- [ ] Revisão jurídica de `/privacidade` e `/termos`, com canal do encarregado (LGPD).
- [ ] Preços e links de checkout no painel → Comercial (ou manter "sob consulta").
- [ ] Teste completo em Preview: diagnóstico, resultado, contato, exclusão, painel.
- [ ] Domínio próprio (opcional) e `NEXT_PUBLIC_APP_URL` atualizado.
- [ ] Primeira execução do Radar no painel e revisão dos eventos "primeira leitura".

## Rotina de mudanças
```powershell
git checkout develop; git pull
git checkout -b feature/nome-da-mudanca
# alterar, depois:
npx tsc --noEmit; npx eslint src demo; npm test; npm run build
git add -A; git commit -m "feat(escopo): descrição"
git push -u origin feature/nome-da-mudanca
# PR para develop → Preview na Vercel → PR develop → main
```


## Acesso ao painel (Erick e Sabrina)
Passo a passo em `docs/23-participantes-e-acesso.md`: criar os dois usuários no Supabase Auth, desligar novos cadastros de conta, definir `ADMIN_EMAILS` na Vercel.

## Estado da produção (27/12/2026)
- Supabase: projeto `rota-do-criador-360` (sa-east-1, plano gratuito), conectado à Vercel pela integração (variáveis injetadas automaticamente em Production e Preview).
- Migrações aplicadas: 0001, 0002, 0003 e 0004 (ajustes do Security Advisor). Base de conhecimento (19 itens), fontes do Radar (25) e versões do agente carregadas.
- Metodologia: o site usa a 2.0.0 embutida no código enquanto não houver versão ativa no banco (a publicação pelo painel grava a versão no banco).
- Acesso: usuários do Erick e da Sabrina criados no Supabase Auth, registrados como admin em `staff` e listados em `ADMIN_EMAILS` (27/12/2026).
- Pendente: `OPENAI_API_KEY` (cadastrada pelo Erick na Vercel) e `CRON_SECRET`.
