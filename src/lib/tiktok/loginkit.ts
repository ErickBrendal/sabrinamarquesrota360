import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { env } from '../env';

// Integração OFICIAL e opcional com o TikTok (Login Kit + Display API).
// Só funciona depois que o app for registrado e aprovado em developers.tiktok.com
// com os escopos abaixo. O criador autoriza voluntariamente; os números viram "dados verificados".
// Não há scraping, login com senha ou consulta a contas de terceiros.

export const TIKTOK_SCOPES = ['user.info.basic', 'user.info.profile', 'user.info.stats', 'video.list'];
const AUTH_URL = 'https://www.tiktok.com/v2/auth/authorize/';
const TOKEN_URL = 'https://open.tiktokapis.com/v2/oauth/token/';
const API = 'https://open.tiktokapis.com/v2';

export function pkcePair() {
  const verifier = randomBytes(48).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

export function authorizeUrl(state: string, codeChallenge: string): string {
  const u = new URL(AUTH_URL);
  u.searchParams.set('client_key', env.tiktokClientKey);
  u.searchParams.set('response_type', 'code');
  u.searchParams.set('scope', TIKTOK_SCOPES.join(','));
  u.searchParams.set('redirect_uri', env.tiktokRedirectUri);
  u.searchParams.set('state', state);
  u.searchParams.set('code_challenge', codeChallenge);
  u.searchParams.set('code_challenge_method', 'S256');
  return u.toString();
}

export async function exchangeCode(code: string, codeVerifier: string) {
  const body = new URLSearchParams({
    client_key: env.tiktokClientKey, client_secret: env.tiktokClientSecret, code, grant_type: 'authorization_code',
    redirect_uri: env.tiktokRedirectUri, code_verifier: codeVerifier,
  });
  const r = await fetch(TOKEN_URL, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(`token: ${j.error ?? r.status}`);
  return j as { access_token: string; refresh_token: string; open_id: string; scope: string; expires_in: number };
}

export interface VerifiedStats {
  follower_count?: number; following_count?: number; likes_count?: number; video_count?: number;
  recent_videos: { id: string; create_time?: number; view_count?: number; like_count?: number; comment_count?: number; share_count?: number; duration?: number }[];
  fetched_at: string;
}

export async function fetchVerifiedStats(accessToken: string): Promise<VerifiedStats> {
  const h = { authorization: `Bearer ${accessToken}` };
  const ui = await fetch(`${API}/user/info/?fields=open_id,follower_count,following_count,likes_count,video_count`, { headers: h }).then((r) => r.json());
  const vl = await fetch(`${API}/video/list/?fields=id,create_time,view_count,like_count,comment_count,share_count,duration`, {
    method: 'POST', headers: { ...h, 'content-type': 'application/json' }, body: JSON.stringify({ max_count: 20 }),
  }).then((r) => r.json());
  const u = ui?.data?.user ?? {};
  return {
    follower_count: u.follower_count, following_count: u.following_count, likes_count: u.likes_count, video_count: u.video_count,
    recent_videos: (vl?.data?.videos ?? []).slice(0, 20),
    fetched_at: new Date().toISOString(),
  };
}
