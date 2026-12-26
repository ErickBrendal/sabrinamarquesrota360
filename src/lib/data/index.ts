import 'server-only';
import { flags } from '../env';
import { memoryRepo } from './memory';
import { supabaseRepo } from './supabase';
import type { Repo } from './types';

let cached: Repo | null = null;
export function getRepo(): Repo {
  if (cached) return cached;
  if (!flags.supabase && process.env.NODE_ENV === 'production' && process.env.ALLOW_MEMORY_DB !== '1') {
    throw new Error('Supabase não configurado: defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.');
  }
  cached = flags.supabase ? supabaseRepo() : memoryRepo();
  return cached;
}
