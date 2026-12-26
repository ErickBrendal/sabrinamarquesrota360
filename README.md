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
npm test                        # 46 testes (motor, IA, segurança, radar)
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
src/lib/rota/ · ai/ · kb/ · radar/ · tiktok/   motor, agente, base, radar, Login Kit
supabase/                            migração e seed
docs/                                publicação, PRD, arquitetura, matriz, segurança, manutenção, backlog
demo/                                demonstração estática (mesmos componentes e motor)
```

## Documentação
Comece por `docs/00-publicacao.md` (GitHub + Vercel) e `docs/01-PRD.md`.
