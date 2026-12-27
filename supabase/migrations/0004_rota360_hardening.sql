-- Rota do Criador 360° · 0004 · ajustes do Security Advisor (somente aditiva)
-- Aplicada em produção em 27/12/2026.
alter function public.set_updated_at() set search_path = public;
alter function public.methodology_immutable() set search_path = public;
-- is_staff só é necessária para usuários autenticados (usada nas políticas de RLS).
revoke execute on function public.is_staff(text) from anon, public;
grant execute on function public.is_staff(text) to authenticated;
-- Observação: tiktok_connections tem RLS sem política de propósito (tokens cifrados, acesso só pelo servidor).
