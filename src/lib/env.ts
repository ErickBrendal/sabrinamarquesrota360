import 'server-only';

// Nomes das variáveis (valores nunca no repositório). Ver .env.example.
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  supabaseService: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  openaiKey: process.env.OPENAI_API_KEY ?? '',
  openaiModel: process.env.OPENAI_MODEL ?? 'gpt-5-mini',
  cronSecret: process.env.CRON_SECRET ?? '',
  tiktokClientKey: process.env.TIKTOK_CLIENT_KEY ?? '',
  tiktokClientSecret: process.env.TIKTOK_CLIENT_SECRET ?? '',
  tiktokRedirectUri: process.env.TIKTOK_REDIRECT_URI ?? '',
  tokenEncryptionKey: process.env.TOKEN_ENCRYPTION_KEY ?? '',
  adminDevToken: process.env.ADMIN_DEV_TOKEN ?? '',
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
};

export const flags = {
  supabase: !!(env.supabaseUrl && env.supabaseService),
  ai: !!env.openaiKey,
  tiktokLogin: !!(env.tiktokClientKey && env.tiktokClientSecret && env.tiktokRedirectUri && env.tokenEncryptionKey),
  devAdmin: process.env.NODE_ENV !== 'production' && !!env.adminDevToken,
};
