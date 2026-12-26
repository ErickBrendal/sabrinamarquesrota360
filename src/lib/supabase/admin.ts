import 'server-only';
import { createClient as create } from '@supabase/supabase-js';
import { env } from '../env';

/** Cliente com service role: só no servidor, nunca exposto ao navegador (padrão EBL OS). */
export function createAdminClient() {
  return create(env.supabaseUrl, env.supabaseService, { auth: { persistSession: false, autoRefreshToken: false } });
}
