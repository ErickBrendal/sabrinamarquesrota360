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

export interface Staff { id: string; role: 'admin' | 'mentor'; dev?: boolean }
const ORDER = { mentor: 0, admin: 1 } as const;

/** Equipe autenticada (Supabase Auth + tabela staff). Em desenvolvimento, ADMIN_DEV_TOKEN. Cacheado por requisição. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  if (flags.devAdmin) {
    const h = await headers();
    const c = (await cookies()).get('rota_admin_dev')?.value ?? h.get('x-admin-dev-token') ?? '';
    if (c && safeEqualHex(hashToken(c), hashToken(env.adminDevToken))) return { id: 'dev-admin', role: 'admin', dev: true };
  }
  if (!flags.supabase || !env.supabaseAnon) return null;
  const { data } = await (await createClient()).auth.getUser();
  if (!data.user) return null;
  const { data: row } = await createAdminClient().from('staff').select('role').eq('user_id', data.user.id).maybeSingle();
  return row ? { id: data.user.id, role: row.role as Staff['role'] } : null;
});

export async function requireStaff(minRole: Staff['role'] = 'mentor'): Promise<Staff | null> {
  const s = await getStaff();
  return s && ORDER[s.role] >= ORDER[minRole] ? s : null;
}
