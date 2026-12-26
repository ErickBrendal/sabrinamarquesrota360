import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { randomBytes } from 'node:crypto';
import { flags } from '@/lib/env';
import { authorizeUrl, pkcePair } from '@/lib/tiktok/loginkit';
import { bad, limited, visitor } from '@/lib/http/session';

// Conexão voluntária com o TikTok (Login Kit). Desativada até o app ser aprovado e as variáveis configuradas.
export async function GET() {
  if (!flags.tiktokLogin) return bad('Conexão com o TikTok ainda não habilitada', 503);
  const rl = await limited('tiktok', 10, 60 * 60 * 1000); if (rl) return rl;
  if (!(await visitor())) return bad('Conclua o diagnóstico antes', 401);
  const state = randomBytes(24).toString('base64url');
  const { verifier, challenge } = pkcePair();
  const jar = await cookies();
  const opts = { httpOnly: true, sameSite: 'lax' as const, secure: true, path: '/api/tiktok', maxAge: 600 };
  jar.set('tt_state', state, opts);
  jar.set('tt_pkce', verifier, opts);
  return NextResponse.redirect(authorizeUrl(state, challenge));
}
