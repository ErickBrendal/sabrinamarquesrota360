-- Rota do Criador 360° · migração 0002 (evolução v2)
-- SOMENTE ADITIVA: nada é removido nem renomeado. Valores antigos continuam aceitos.
-- Aplicar em homologação primeiro, com backup (Supabase → Database → Backups) antes da produção.
-- Depois de aplicar: rodar o Security Advisor do Supabase.

begin;

-- ---------- ROTA CRM: pipeline e qualificação ----------
alter table public.leads drop constraint if exists leads_status_check;
alter table public.leads add constraint leads_status_check check (status in (
  -- legado v1 (mantidos para não quebrar registros existentes)
  'novo','contatado','em_conversa','fechado','descartado',
  -- pipeline v2
  'contato_solicitado','em_qualificacao','atendimento_agendado','atendimento_realizado',
  'proposta_apresentada','contratacao_confirmada','nao_convertido','acompanhamento'
));
alter table public.leads add column if not exists need text;                 -- necessidade identificada (Sessão Zero)
alter table public.leads add column if not exists origin text;               -- origem de aquisição (utm/ref), sem dado pessoal
alter table public.leads add column if not exists route_interest text;       -- rota de interesse
alter table public.leads add column if not exists maturity text;             -- momento de maturidade
alter table public.leads add column if not exists owner uuid references public.staff(user_id) on delete set null;
alter table public.leads add column if not exists next_step text;
alter table public.leads add column if not exists next_step_at timestamptz;
alter table public.leads add column if not exists lost_reason text;
alter table public.leads add column if not exists share_diagnosis boolean not null default false; -- autorização explícita para a equipe ver o diagnóstico
alter table public.leads add column if not exists promo_consent boolean not null default false;   -- comunicação promocional: consentimento separado

create table if not exists public.lead_activities (
  id bigint generated always as identity primary key,
  lead_id uuid not null references public.leads(id) on delete cascade,
  kind text not null check (kind in ('nota','contato','tarefa','status')),
  text text not null,
  due_at timestamptz,
  done boolean not null default false,
  actor text not null,
  created_at timestamptz not null default now()
);
create index if not exists lead_activities_lead_idx on public.lead_activities(lead_id);

-- ---------- ROTA Analytics: eventos sem dados pessoais ----------
create table if not exists public.events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  name text not null check (name in (
    'landing_view','diagnostic_started','diagnostic_step_viewed','diagnostic_step_completed','diagnostic_completed',
    'result_viewed','result_shared','mission_started','mission_completed','weekly_checkin_completed','contact_requested',
    'lead_qualified','meeting_scheduled','meeting_attended','proposal_sent','mentorship_purchased'
  )),
  journey_id text not null,              -- identificador aleatório do navegador (não é pessoa nem sessão do diagnóstico)
  session_id uuid references public.diagnostic_sessions(id) on delete set null,
  methodology_version text,
  source text,                           -- origem (utm_source, ref=cartao, direto)
  device text check (device in ('mobile','tablet','desktop','tiktok_inapp','desconhecido')),
  block int,
  route text,
  variant text,
  fallback boolean,
  duration_ms int,
  is_demo boolean not null default false,
  props jsonb not null default '{}'::jsonb -- somente propriedades não sensíveis (validadas no servidor)
);
create index if not exists events_at_idx on public.events(at);
create index if not exists events_name_at_idx on public.events(name, at);
create index if not exists events_journey_idx on public.events(journey_id);

-- ---------- Avaliação v2 por rota (afinidade, prontidão, Bússola do e-book) ----------
alter table public.route_scores add column if not exists readiness int check (readiness between 0 and 100);
alter table public.route_scores add column if not exists ebook_score int check (ebook_score between 0 and 12);
alter table public.route_scores add column if not exists methodology_schema int not null default 1;
alter table public.diagnostic_results add column if not exists start_route text;

-- ---------- Custo e observabilidade da IA ----------
alter table public.api_usage add column if not exists agent_version text;
alter table public.api_usage add column if not exists cost_usd numeric(12,6);

-- ---------- Rota Viva: missões e check-ins (opcional, atrás de feature flag) ----------
create table if not exists public.mission_progress (
  session_id uuid not null references public.diagnostic_sessions(id) on delete cascade,
  mission_id text not null,
  status text not null check (status in ('iniciada','concluida')),
  updated_at timestamptz not null default now(),
  primary key (session_id, mission_id)
);
create table if not exists public.checkins (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.diagnostic_sessions(id) on delete cascade,
  created_at timestamptz not null default now(),
  executed text not null,
  difficulty text,
  availability_change text,
  observed text,
  next_step text,
  quadro jsonb not null default '{}'::jsonb   -- Quadro ROTA 100 pontos (e-book): 6 dimensões em 0/25/50/75/100%
);
create index if not exists checkins_session_idx on public.checkins(session_id, created_at);

-- ---------- Radar 360°: fluxo editorial ----------
alter table public.radar_events add column if not exists workflow text not null default 'identificado'
  check (workflow in ('identificado','em_analise','revisado','aprovado','publicado','aplicado','descartado'));
alter table public.radar_events add column if not exists region text default 'BR';
alter table public.radar_events add column if not exists summary text;
alter table public.radar_events add column if not exists change_detected text;
alter table public.radar_events add column if not exists routes_impacted text[] not null default '{}';
alter table public.radar_events add column if not exists products_impacted text[] not null default '{}';
alter table public.radar_events add column if not exists owner uuid references public.staff(user_id) on delete set null;
alter table public.radar_events add column if not exists published_at date;
alter table public.radar_events add column if not exists effective_at date;
alter table public.radar_events add column if not exists version int not null default 1;

-- ---------- RLS: novas tabelas fechadas ao público, abertas só à equipe ----------
alter table public.lead_activities enable row level security;
alter table public.events enable row level security;
alter table public.mission_progress enable row level security;
alter table public.checkins enable row level security;

drop policy if exists staff_lead_activities on public.lead_activities;
create policy staff_lead_activities on public.lead_activities for all to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists admin_read_events on public.events;
create policy admin_read_events on public.events for select to authenticated using (public.is_staff('admin'));
drop policy if exists staff_read_missions on public.mission_progress;
create policy staff_read_missions on public.mission_progress for select to authenticated using (public.is_staff());
drop policy if exists staff_read_checkins on public.checkins;
create policy staff_read_checkins on public.checkins for select to authenticated using (public.is_staff());

-- Retenção: diagnósticos expirados (180 dias) podem ser expurgados por job agendado:
-- delete from public.diagnostic_sessions where expires_at < now();  (cascata remove resultados, check-ins e missões)

commit;
