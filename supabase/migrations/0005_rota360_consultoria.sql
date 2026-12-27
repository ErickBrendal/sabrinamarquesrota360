-- Rota do Criador 360° · 0005 · Consultoria: análises de perfil, pedidos do e-book (Pix) e catálogo de mentorias.
-- Somente aditiva. Escrita pública passa pelo servidor (service role); leitura/edição direta só para administradores.

create table if not exists public.profile_analyses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) <= 120),
  whatsapp text,
  tiktok text,
  message text check (message is null or char_length(message) <= 800),
  answers jsonb not null,
  summary jsonb not null default '{}'::jsonb,
  consent_version text not null,
  promo_consent boolean not null default false,
  status text not null default 'nova' check (status in ('nova','em_analise','respondida','convertida','arquivada')),
  owner text,
  notes text,
  ai_draft jsonb,
  ai_model text
);
create index if not exists profile_analyses_created_idx on public.profile_analyses (created_at desc);

create table if not exists public.ebook_orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  whatsapp text,
  amount numeric(10,2) not null check (amount > 0),
  status text not null default 'aguardando_pagamento' check (status in ('aguardando_pagamento','pago','enviado','cancelado')),
  paid_at timestamptz,
  sent_at timestamptz,
  consent_version text not null,
  notes text
);
create index if not exists ebook_orders_created_idx on public.ebook_orders (created_at desc);

create table if not exists public.mentorship_tiers (
  id text primary key,
  name text not null,
  level int not null,
  difficulty text not null,
  magnitude text not null,
  description text not null,
  deliverables text[] not null default '{}',
  meetings int not null default 1,
  duration_weeks int not null default 1,
  hours numeric(6,2) not null check (hours > 0),
  hourly_ref text not null check (hourly_ref in ('padrao','avancada')),
  final_price numeric(10,2),
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.profile_analyses enable row level security;
alter table public.ebook_orders enable row level security;
alter table public.mentorship_tiers enable row level security;
create policy profile_analyses_admin on public.profile_analyses for all to authenticated using (public.is_staff('admin')) with check (public.is_staff('admin'));
create policy ebook_orders_admin on public.ebook_orders for all to authenticated using (public.is_staff('admin')) with check (public.is_staff('admin'));
create policy mentorship_tiers_admin on public.mentorship_tiers for all to authenticated using (public.is_staff('admin')) with check (public.is_staff('admin'));
