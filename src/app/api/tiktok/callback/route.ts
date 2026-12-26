import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { env, flags } from '@/lib/env';
import { encrypt } from '@/lib/security/token';
import { exchangeCode, fetchVerifiedStats } from '@/lib/tiktok/loginkit';
import { getRepo } from '@/lib/data';
import { visitor } from '@/lib/http/session';

export async function GET(req: Request) {
  const back = (q: string) => NextResponse.redirect(new URL(`/resultado?tiktok=${q}`, env.appUrl));
  if (!flags.tiktokLogin) return back('desativado');
  const url = new URL(req.url);
  const jar = await cookies();
  const state = jar.get('tt_state')?.value; const verifier = jar.get('tt_pkce')?.value;
  jar.delete('tt_state'); jar.delete('tt_pkce');
  if (url.searchParams.get('error')) return back('cancelado');
  const code = url.searchParams.get('code');
  if (!code || !state || !verifier || url.searchParams.get('state') !== state) return back('invalido');
  const v = await visitor(); if (!v) return back('sem_sessao');
  try {
    const tok = await exchangeCode(code, verifier);
    const stats = await fetchVerifiedStats(tok.access_token);
    await getRepo().saveTikTok(v.id, v.token, {
      openId: tok.open_id, scopes: tok.scope.split(','),
      accessTokenEnc: encrypt(tok.access_token, env.tokenEncryptionKey),
      refreshTokenEnc: tok.refresh_token ? encrypt(tok.refresh_token, env.tokenEncryptionKey) : null,
      expiresAt: new Date(Date.now() + tok.expires_in * 1000).toISOString(), stats,
    });
    await getRepo().audit('visitor', 'tiktok.connect', 'tiktok_connection', v.id);
    return back('ok');
  } catch {
    return back('erro');
  }
}
