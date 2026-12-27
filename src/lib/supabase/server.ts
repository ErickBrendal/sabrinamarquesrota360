import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { env, flags } from '../env';
import { hashToken, safeEqualHex } from '../security/token';
import { createAdminClient } from './admin';

/** Cliente Supabase do servidor com a sessão do usuário (cookies). */
export async function createClient() {
  const jar = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnon, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list: { name: string; value: string; options?: Record<string, unknown> }[]) => { try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* Server Component: só leitura */ } },
    },
  });
}

export interface Staff { id: string; role: 'admin' | 'mentor'; dev?: boolean; email?: string; name: string }
const ORDER = { mentor: 0, admin: 1 } as const;

/** Nome curto para histórico ("erick@x.com" -> "Erick"). */
export const nameFromEmail = (e: string) => { const n = e.split('@')[0].split(/[._-]/)[0]; return n.charAt(0).toUpperCase() + n.slice(1); };

/**
 * Regra de acesso ao painel: só e-mails listados em ADMIN_EMAILS (Erick e Sabrina), autenticados pelo Supabase Auth.
 * Fora da lista, ninguém entra, mesmo com linha na tabela staff. Lista vazia em produção = acesso fechado.
 */
export function emailAllowed(email: string | null | undefined, list: string[] = env.adminEmails, production = process.env.NODE_ENV === 'production'): boolean {
  if (!email) return false;
  if (!list.length) return !production; // em desenvolvimento, sem lista, vale a tabela staff
  return list.includes(email.toLowerCase());
}

/** Equipe autenticada (Supabase Auth + lista ADMIN_EMAILS). Em desenvolvimento, ADMIN_DEV_TOKEN. Cacheado por requisição. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  if (flags.devAdmin) {
    const h = await headers();
    const c = (await cookies()).get('rota_admin_dev')?.value ?? h.get('x-admin-dev-token') ?? '';
    if (c && safeEqualHex(hashToken(c), hashToken(env.adminDevToken))) return { id: 'dev-admin', role: 'admin', dev: true, name: 'Dev' };
  }
  if (!flags.supabase || !env.supabaseAnon) return null;
  const { data } = await (await createClient()).auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!data.user || !email || !emailAllowed(email)) return null;
  // Nome de exibição: full_name/name do perfil no Supabase Auth; sem ele, deriva do e-mail.
  const meta = (data.user.user_metadata ?? {}) as { full_name?: unknown; name?: unknown };
  const metaName = typeof meta.full_name === 'string' ? meta.full_name : typeof meta.name === 'string' ? meta.name : '';
  const base = { id: data.user.id, email, name: metaName.trim().slice(0, 60) || nameFromEmail(email) };
  // E-mail na lista = administrador. Sem lista (só desenvolvimento), vale o papel da tabela staff.
  if (env.adminEmails.length) return { ...base, role: 'admin' };
  const { data: row } = await createAdminClient().from('staff').select('role').eq('user_id', data.user.id).maybeSingle();
  return row ? { ...base, role: row.role as Staff['role'] } : null;
});

export async function requireStaff(minRole: Staff['role'] = 'mentor'): Promise<Staff | null> {
  const s = await getStaff();
  return s && ORDER[s.role] >= ORDER[minRole] ? s : null;
}
