import { createHash, randomBytes, timingSafeEqual, createCipheriv, createDecipheriv } from 'node:crypto';

// Acesso ao diagnóstico: id público + token secreto (guardado só como hash).
export function newToken(): string {
  return randomBytes(32).toString('base64url');
}
export function hashToken(t: string): string {
  return createHash('sha256').update(t).digest('hex');
}
export function safeEqualHex(a: string, b: string): boolean {
  const x = Buffer.from(a, 'hex');
  const y = Buffer.from(b, 'hex');
  return x.length === y.length && timingSafeEqual(x, y);
}

export const SESSION_COOKIE = 'rota_s';
export function packCookie(id: string, token: string) {
  return `${id}.${token}`;
}
export function unpackCookie(v: string | undefined): { id: string; token: string } | null {
  if (!v) return null;
  const i = v.indexOf('.');
  if (i < 1) return null;
  const id = v.slice(0, i);
  const token = v.slice(i + 1);
  if (!/^[0-9a-f-]{36}$/.test(id) || token.length < 40) return null;
  return { id, token };
}

// Cifra AES-256-GCM para tokens OAuth do TikTok (mesmo padrão do EBL OS: TOKEN_ENCRYPTION_KEY).
export function encrypt(plain: string, keyB64: string): string {
  const key = Buffer.from(keyB64, 'base64');
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString('base64url')).join('.');
}
export function decrypt(payload: string, keyB64: string): string {
  const [iv, tag, enc] = payload.split('.').map((s) => Buffer.from(s, 'base64url'));
  const d = createDecipheriv('aes-256-gcm', Buffer.from(keyB64, 'base64'), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString('utf8');
}
