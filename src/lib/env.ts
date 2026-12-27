import 'server-only';

// Nomes das variáveis (valores nunca no repositório). Ver .env.example.
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  supabaseService: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  openaiKey: process.env.OPENAI_API_KEY ?? '',
  openaiModel: process.env.OPENAI_MODEL ?? 'gpt-6.1-terra',
  cronSecret: process.env.CRON_SECRET ?? '',
  tiktokClientKey: process.env.TIKTOK_CLIENT_KEY ?? '',
  tiktokClientSecret: process.env.TIKTOK_CLIENT_SECRET ?? '',
  tiktokRedirectUri: process.env.TIKTOK_REDIRECT_URI ?? '',
  tokenEncryptionKey: process.env.TOKEN_ENCRYPTION_KEY ?? '',
  adminDevToken: process.env.ADMIN_DEV_TOKEN ?? '',
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  /** Únicos e-mails com acesso ao painel (Erick e Sabrina). Separados por vírgula. Sem lista em produção = ninguém entra. */
  adminEmails: (process.env.ADMIN_EMAILS ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean),
};

export const flags = {
  supabase: !!(env.supabaseUrl && env.supabaseService),
  ai: !!env.openaiKey,
  tiktokLogin: !!(env.tiktokClientKey && env.tiktokClientSecret && env.tiktokRedirectUri && env.tokenEncryptionKey),
  devAdmin: process.env.NODE_ENV !== 'production' && !!env.adminDevToken,
  /** Rota Viva (missões e check-ins): ligada em desenvolvimento; em produção só com ROTA_VIVA=1. */
  rotaViva: process.env.ROTA_VIVA === '1' || (process.env.ROTA_VIVA !== '0' && process.env.NODE_ENV !== 'production'),
  /** Eventos fora da produção são marcados como demonstração e não entram nos indicadores. */
  analyticsIsDemo: (process.env.VERCEL_ENV ?? (process.env.NODE_ENV === 'production' ? 'production' : 'development')) !== 'production' || process.env.ALLOW_MEMORY_DB === '1',
};
