-- Rota do Criador 360° — esquema inicial
-- Acesso de visitantes: SOMENTE pelo servidor (service role), com token por sessão.
-- Acesso administrativo: usuários autenticados presentes em public.staff, via RLS.
-- Nenhuma policy para o papel anon: a chave pública não lê nem grava dados.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- Equipe e auditoria ----------
create table if not exists public.staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','mentor')),
  display_name text,
  created_at timestamptz not null default now()
);

create or replace function public.is_staff(min_role text default 'mentor') returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff s where s.user_id = auth.uid()
    and (min_role = 'mentor' or s.role = 'admin'));
$$;

create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor text not null,              -- 'system' | user_id | 'visitor'
  action text not null,             -- ex.: 'diagnostic.completed', 'lead.status_changed'
  entity text not null,
  entity_id text,
  meta jsonb not null default '{}'  -- sem respostas pessoais
);

-- ---------- Metodologia versionada (questionário, perguntas, alternativas, regras, dimensões, pesos, rotas, modalidades) ----------
-- Fonte canônica: content jsonb validado por Zod (src/lib/methodology/schema.ts). Uma versão publicada é imutável.
create table if not exists public.methodology_versions (
  id uuid primary key default gen_random_uuid(),
  version text not null unique,
  status text not null default 'draft' check (status in ('draft','active','archived')),
  content jsonb not null,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create unique index if not exists methodology_one_active on public.methodology_versions((status)) where status = 'active';

create or replace function public.methodology_immutable() returns trigger language plpgsql as $$
begin
  if old.status <> 'draft' and new.content is distinct from old.content then
    raise exception 'Versão publicada é imutável; crie uma nova versão.';
  end if;
  return new;
end $$;
drop trigger if exists methodology_immutable on public.methodology_versions;
create trigger methodology_immutable before update on public.methodology_versions for each row execute function public.methodology_immutable();

-- Visões relacionais para leitura e relatórios
create or replace view public.v_methodology_questions with (security_invoker = true) as
select v.version, q->>'id' as question_id, (q->>'block')::int as block, q->>'type' as type, q->>'label' as label,
       coalesce((q->>'optional')::boolean, false) as optional, q->'showIf' as condition, q->'options' as options
from public.methodology_versions v, jsonb_array_elements(v.content->'questions') q;

create or replace view public.v_methodology_weights with (security_invoker = true) as
select v.version, w.key as dimension, (w.value)::numeric as weight
from public.methodology_versions v, jsonb_each(v.content->'weights') w;

create table if not exists public.agent_versions (
  version text primary key,
  model text not null,
  prompt_sha256 text not null,
  created_at timestamptz not null default now()
);

-- ---------- Sessões, respostas e resultados ----------
create table if not exists public.diagnostic_sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null,
  status text not null default 'started' check (status in ('started','completed','abandoned','deleted')),
  methodology_version text not null,
  answers jsonb not null default '{}',
  last_question text,
  answered_count int not null default 0,
  protected_flow boolean not null default false,
  consent_ai boolean not null,
  consent_ai_text_version text not null,
  consent_ai_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  expires_at timestamptz not null default now() + interval '180 days'
);
create index if not exists diagnostic_sessions_status_idx on public.diagnostic_sessions(status, created_at desc);
drop trigger if exists set_updated_at_sessions on public.diagnostic_sessions;
create trigger set_updated_at_sessions before update on public.diagnostic_sessions for each row execute function public.set_updated_at();

create table if not exists public.diagnostic_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.diagnostic_sessions(id) on delete cascade,
  methodology_version text not null,
  agent_version text not null,
  engine jsonb not null,
  diagnostico jsonb not null,
  source text not null check (source in ('ia','fallback','protegido')),
  fallback_reason text,
  primary_route text,
  secondary_route text,
  confidence text,
  readiness text,
  created_at timestamptz not null default now()
);

create table if not exists public.route_scores (
  result_id uuid not null references public.diagnostic_results(id) on delete cascade,
  route text not null,
  score int not null check (score between 0 and 100),
  band text not null,
  eligibility text not null,
  primary key (result_id, route)
);

-- ---------- Consentimentos e oportunidades comerciais ----------
create table if not exists public.consents (
  id bigint generated always as identity primary key,
  session_id uuid references public.diagnostic_sessions(id) on delete cascade,
  kind text not null check (kind in ('ai_processing','marketing_contact')),
  granted boolean not null,
  text_version text not null,
  at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.diagnostic_sessions(id) on delete set null,
  first_name text not null,
  email text,
  whatsapp text,
  preferred_channel text check (preferred_channel in ('email','whatsapp')),
  interest text,
  status text not null default 'novo' check (status in ('novo','contatado','em_conversa','fechado','descartado')),
  notes text,
  consent_text_version text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lead_has_contact check (email is not null or whatsapp is not null)
);
drop trigger if exists set_updated_at_leads on public.leads;
create trigger set_updated_at_leads before update on public.leads for each row execute function public.set_updated_at();

-- ---------- Integração TikTok (Login Kit / Display API) — dados VERIFICADOS, só com autorização ----------
create table if not exists public.tiktok_connections (
  session_id uuid primary key references public.diagnostic_sessions(id) on delete cascade,
  open_id text not null,
  scopes text[] not null,
  access_token_enc text not null,
  refresh_token_enc text,
  expires_at timestamptz,
  stats jsonb,              -- follower_count, likes_count, video_count, amostra de vídeos
  fetched_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- Base de conhecimento e radar de atualizações ----------
create table if not exists public.kb_items (
  id text primary key,
  categoria text not null,
  tipo text not null check (tipo in ('regra_oficial','recomendacao_rota','hipotese')),
  titulo text not null,
  conteudo text not null,
  fonte text not null,
  url text,
  data_publicacao date,
  data_verificacao date not null,
  versao int not null default 1,
  status text not null default 'valido' check (status in ('valido','revisar','expirado')),
  rotas text[] not null default '{}',
  updated_at timestamptz not null default now()
);
create table if not exists public.kb_item_versions (
  kb_id text not null references public.kb_items(id) on delete cascade,
  versao int not null,
  snapshot jsonb not null,
  changed_by uuid references auth.users(id),
  changed_at timestamptz not null default now(),
  primary key (kb_id, versao)
);

create table if not exists public.radar_sources (
  id text primary key,          -- ex.: 'ref-02'
  titulo text not null,
  url text not null,
  kb_id text references public.kb_items(id),
  last_hash text,
  last_status int,
  last_checked_at timestamptz,
  last_changed_at timestamptz,
  active boolean not null default true
);
create table if not exists public.radar_events (
  id bigint generated always as identity primary key,
  source_id text not null references public.radar_sources(id) on delete cascade,
  detected_at timestamptz not null default now(),
  kind text not null check (kind in ('changed','error','first_seen')),
  old_hash text,
  new_hash text,
  excerpt text,
  review_status text not null default 'pendente' check (review_status in ('pendente','revisado','ignorado')),
  reviewed_by uuid references auth.users(id),
  review_note text
);

-- ---------- Consumo da API e configuração comercial ----------
create table if not exists public.api_usage (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  model text,
  source text not null,
  fallback_reason text,
  input_tokens int,
  output_tokens int,
  latency_ms int
);
create table if not exists public.commercial_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- RLS ----------
do $$ declare t text; begin
  foreach t in array array['staff','audit_events','methodology_versions','agent_versions','diagnostic_sessions','diagnostic_results','route_scores','consents','leads','tiktok_connections','kb_items','kb_item_versions','radar_sources','radar_events','api_usage','commercial_config'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Leitura para equipe; escrita sensível só para admin. Visitantes nunca acessam diretamente.
create policy staff_self on public.staff for select to authenticated using (user_id = auth.uid() or public.is_staff('admin'));
create policy staff_admin on public.staff for all to authenticated using (public.is_staff('admin')) with check (public.is_staff('admin'));

create policy read_staff_sessions on public.diagnostic_sessions for select to authenticated using (public.is_staff() and status <> 'deleted');
create policy read_staff_results on public.diagnostic_results for select to authenticated using (public.is_staff());
create policy read_staff_scores on public.route_scores for select to authenticated using (public.is_staff());
create policy read_staff_leads on public.leads for select to authenticated using (public.is_staff());
create policy update_staff_leads on public.leads for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy read_staff_consents on public.consents for select to authenticated using (public.is_staff());
create policy read_staff_audit on public.audit_events for select to authenticated using (public.is_staff('admin'));
create policy read_staff_usage on public.api_usage for select to authenticated using (public.is_staff('admin'));
create policy read_all_methodology on public.methodology_versions for select to authenticated using (public.is_staff());
create policy write_admin_methodology on public.methodology_versions for all to authenticated using (public.is_staff('admin')) with check (public.is_staff('admin'));
create policy read_staff_kb on public.kb_items for select to authenticated using (public.is_staff());
create policy write_admin_kb on public.kb_items for all to authenticated using (public.is_staff('admin')) with check (public.is_staff('admin'));
create policy read_staff_kbv on public.kb_item_versions for select to authenticated using (public.is_staff());
create policy read_staff_radar_s on public.radar_sources for select to authenticated using (public.is_staff());
create policy read_staff_radar_e on public.radar_events for select to authenticated using (public.is_staff());
create policy update_admin_radar_e on public.radar_events for update to authenticated using (public.is_staff('admin')) with check (public.is_staff('admin'));
create policy read_staff_commercial on public.commercial_config for select to authenticated using (public.is_staff());
create policy write_admin_commercial on public.commercial_config for all to authenticated using (public.is_staff('admin')) with check (public.is_staff('admin'));
create policy read_agent_versions on public.agent_versions for select to authenticated using (public.is_staff());
-- tiktok_connections: sem policy para authenticated (tokens cifrados só no servidor).

-- ---------- Retenção ----------
-- Agende (pg_cron ou /api/cron/retention) a remoção de sessões expiradas:
-- delete from public.diagnostic_sessions where expires_at < now();
