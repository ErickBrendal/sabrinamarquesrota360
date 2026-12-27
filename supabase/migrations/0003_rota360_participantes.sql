-- Rota do Criador 360° · 0003 · Participantes da mentoria (somente aditiva).
-- Cadastro público (gravado pelo servidor com service role) + CRM de clientes visível só para administradores.
-- Coleta mínima: sem CPF, endereço, documentos ou senha.

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) <= 120),
  whatsapp text,
  tiktok text,
  stage text,
  goal text,
  interest text,
  heard_from text,
  message text check (message is null or char_length(message) <= 500),
  origin text not null default 'cadastro' check (origin in ('cadastro','sessao_zero','manual')),
  session_id uuid references public.diagnostic_sessions(id) on delete set null,
  share_diagnosis boolean not null default false,
  promo_consent boolean not null default false,
  consent_version text not null,
  status text not null default 'interessado' check (status in ('interessado','em_contato','aguardando_ativacao','cliente_ativo','pausado','encerrado','nao_seguiu')),
  owner text,
  next_step text,
  next_step_at timestamptz,
  plan text,
  cohort text,
  start_date date,
  end_date date,
  activated_at timestamptz,
  activated_by text,
  status_reason text,
  is_demo boolean not null default false
);
create unique index if not exists participants_email_key on public.participants (lower(email));
create index if not exists participants_status_idx on public.participants (status);

create table if not exists public.participant_activities (
  id bigint generated always as identity primary key,
  participant_id uuid not null references public.participants(id) on delete cascade,
  kind text not null check (kind in ('nota','contato','status','cadastro','ativacao')),
  text text not null check (char_length(text) <= 1000),
  actor text not null,
  created_at timestamptz not null default now()
);
create index if not exists participant_activities_pid_idx on public.participant_activities (participant_id, created_at desc);

alter table public.participants enable row level security;
alter table public.participant_activities enable row level security;

-- Sem política para anon: o cadastro passa pela API do servidor.
-- Leitura e escrita direta só para administradores (o painel usa o servidor; isto é defesa em profundidade).
drop policy if exists participants_admin on public.participants;
create policy participants_admin on public.participants for all to authenticated
  using (public.is_staff('admin')) with check (public.is_staff('admin'));
drop policy if exists participant_activities_admin on public.participant_activities;
create policy participant_activities_admin on public.participant_activities for all to authenticated
  using (public.is_staff('admin')) with check (public.is_staff('admin'));
