import 'server-only';
import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { SESSION_COOKIE, packCookie, unpackCookie } from '../security/token';
import { clientIp, rateLimit } from '../security/ratelimit';

export async function visitor(): Promise<{ id: string; token: string } | null> {
  return unpackCookie((await cookies()).get(SESSION_COOKIE)?.value);
}

export async function setVisitor(id: string, token: string) {
  (await cookies()).set(SESSION_COOKIE, packCookie(id, token), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 180,
  });
}
export async function clearVisitor() { (await cookies()).delete(SESSION_COOKIE); }

/** Limite por IP e rota. Devolve uma resposta 429 quando estoura. */
export async function limited(bucket: string, limit: number, windowMs: number): Promise<NextResponse | null> {
  const ip = clientIp(await headers());
  const r = rateLimit(`${bucket}:${ip}`, limit, windowMs);
  return r.ok ? null : NextResponse.json({ error: 'Muitas tentativas. Aguarde um pouco.' }, { status: 429, headers: { 'retry-after': String(r.retryAfter) } });
}

export const bad = (msg: string, status = 400) => NextResponse.json({ error: msg }, { status });
export const noStore = { 'cache-control': 'no-store' };
