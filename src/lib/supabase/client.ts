'use client';
import { createBrowserClient } from '@supabase/ssr';

/** Cliente do navegador (chave anônima/publicável). Usado só no login do painel. */
export function createClient(url: string, anonKey: string) {
  return createBrowserClient(url, anonKey);
}
