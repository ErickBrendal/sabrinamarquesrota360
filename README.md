# Rota do Criador 360° · Bússola do Criador 360°

Plataforma da metodologia ROTA (Reconhecer, Orientar, Transformar, Acelerar) de Sabrina Marques e Erick Almeida:
site institucional, diagnóstico gratuito adaptativo, resultado com mapa das seis rotas, painel da equipe,
oportunidades comerciais e Radar de atualizações das diretrizes oficiais do TikTok.

> Material e serviços independentes, sem vínculo ou endosso do TikTok. Não há garantia de seguidores, presentes, vendas ou renda.

## Como funciona em uma frase
As respostas passam por um **motor determinístico versionado** (pontuação 0–100 nas rotas LIVE, CONTENT, GROWTH, SHOP, IA e BUSINESS);
o **agente OpenAI** só explica o resultado em JSON validado (schema strict + regras de negócio). Se a IA falhar ou tentar mudar números,
o usuário recebe a explicação automática do próprio motor.

## Rodar localmente
```bash
npm install
cp .env.example .env.local      # tudo pode ficar vazio no início
npm run dev                     # http://localhost:3000
npm test                        # 127 testes (motores v1 e v2, agentes, participantes, acesso, segurança, analytics, radar)
npx tsc --noEmit; npx eslint src demo; npm run build
```
Sem Supabase, o app usa um banco **em memória** (dados somem ao reiniciar). Sem `OPENAI_API_KEY`, o resultado usa a explicação automática.
Para entrar no painel em desenvolvimento: defina `ADMIN_DEV_TOKEN` e acesse `/admin` (não funciona em produção).

## Colocar em produção (exige decisões e credenciais do responsável)
1. Criar projeto Supabase → rodar `supabase/migrations/0001_rota360_init.sql` e `supabase/seed.sql` (gerado por `npm run seed:gen`).
2. Cadastrar a equipe: criar usuários no Supabase Auth e inserir em `public.staff` (`role` = `admin` ou `mentor`).
3. Preencher `.env` no provedor (Vercel sugerido): Supabase, `OPENAI_API_KEY`, `CRON_SECRET`, `NEXT_PUBLIC_APP_URL`.
4. Radar: `vercel.json` agenda `/api/cron/radar` 1x/dia.
5. TikTok (opcional): registrar o app em developers.tiktok.com com Login Kit + Display API, passar na revisão, preencher `TIKTOK_*` e `TOKEN_ENCRYPTION_KEY`.
6. Revisar juridicamente `/privacidade` e `/termos`; definir preços e links de checkout no painel (aba Comercial).

## Estrutura (mesmo padrão do EBL OS)
```
src/app/(site)/<pagina>/page.tsx     páginas públicas (Server Components)
src/app/(app)/admin/                 painel da equipe
src/app/api/<rota>/route.ts          handlers: diagnóstico, cron do Radar, TikTok, exportação CSV
src/components/ui/primitives.tsx     Button, Card, Badge, Input, Field, PageHeader, EmptyState, Tabs, Stat, Progress
src/components/shell/                Header, Footer, Compass
src/components/<modulo>/             site, diagnostico, admin
src/lib/nav.ts                       NAV, FOOTER_NAV, ADMIN_TABS, isActive
src/lib/supabase/{server,client,admin}.ts   clientes Supabase; requireStaff() com cache do React
src/lib/data/                        persistência "server-only" (Supabase ou memória em dev)
src/lib/actions/admin.ts             server actions do painel ("use server")
src/lib/types/database.ts            tipos das tabelas (regerar com o CLI do Supabase)
src/lib/env.ts                       nomes das variáveis e feature flags
src/lib/rota/ (v1) · rota/v2/ · ai/ · ai/v2/      motores e agentes (v1 preservada, v2 ativa)
src/lib/analytics · academy · vitrine · radar · tiktok   eventos, trilhas, Semana da Vitrine, Radar, Login Kit
supabase/                            migração e seed
docs/                                publicação, PRD, arquitetura, matriz, segurança, manutenção, backlog
demo/                                demonstração estática (mesmos componentes e motor)
```

## Documentação
| Doc | Conteúdo |
|---|---|
| 00-publicacao | GitHub + Vercel + Supabase, passo a passo |
| 01-PRD · 03-historias · 17-auditoria-inicial | Produto, histórias e linha de base |
| 18-status-das-funcionalidades | O que está pronto, parcial, bloqueado ou depende de validação humana |
| 04-arquitetura · 05-fluxograma · 06-matriz-de-pontuacao | Arquitetura, fluxo do questionário, matriz v2 e equivalência com o e-book |
| 19-elegibilidade · 20-agentes · 21-apis | Estados de acesso, ROTA Intelligence, APIs e server actions |
| 07-modelo-de-dados · 16-catalogo-eventos | Dicionário de dados e eventos de analytics |
| 09-seguranca · 12-testes · 22-decisoes-tecnicas | Segurança, relatório de testes, ADRs |
| 10-guia-de-manutencao · 11-backlog | Operação, backlog e roadmap 30/60/90 |
| 24-consultoria | Análise de perfil, e-book no Pix, mentorias com preço de referência e ROTA IA |
| 23-participantes-e-acesso | Cadastro de participantes, CRM de clientes e acesso só de Erick e Sabrina |
| evidencias/ | Capturas de tela (celular e desktop) |
