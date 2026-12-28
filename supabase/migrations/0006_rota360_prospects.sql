-- Rota do Criador 360° · 0006 · Carteira de possíveis clientes (prospects vindos das conversas do TikTok).
-- Somente aditiva. Guarda só o @, o nome de exibição e o acompanhamento comercial — nada de conteúdo das conversas.
create table if not exists public.prospects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  tiktok text not null unique check (tiktok ~ '^[a-z0-9._]{2,30}$'),
  display_name text check (display_name is null or char_length(display_name) <= 80),
  source text not null default 'tiktok_favoritos' check (source in ('tiktok_favoritos','tiktok_dm','live','indicacao','outro')),
  stage text not null default 'novo' check (stage in ('novo','primeiro_contato','conversando','proposta','cliente','perdido')),
  temperature text not null default 'morno' check (temperature in ('quente','morno','frio')),
  owner text check (owner is null or owner in ('Erick','Sabrina')),
  interest text check (interest is null or char_length(interest) <= 120),
  next_contact_at date,
  last_contact_at date,
  notes text check (notes is null or char_length(notes) <= 2000),
  lost_reason text check (lost_reason is null or char_length(lost_reason) <= 200)
);
create index if not exists prospects_stage_idx on public.prospects (stage, next_contact_at);
alter table public.prospects enable row level security;
create policy prospects_admin on public.prospects for all to authenticated using (public.is_staff('admin')) with check (public.is_staff('admin'));
