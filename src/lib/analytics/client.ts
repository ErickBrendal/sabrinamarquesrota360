'use client';
// Identificador de jornada aleatório guardado no navegador (sem dado pessoal). Falha de armazenamento não quebra nada.
let memJourney: string | null = null;
const rand = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 24);

export function journeyId(): string {
  try {
    const k = 'rota_journey';
    const v = localStorage.getItem(k);
    if (v && /^[A-Za-z0-9_-]{16,40}$/.test(v)) return v;
    const n = rand(); localStorage.setItem(k, n); return n;
  } catch { return (memJourney ??= rand()); }
}

/** Origem da visita: ?utm_source=, ?ref= (ex.: ref=cartao no cartão compartilhável) ou "direto". */
export function sourceFromUrl(): string | undefined {
  try {
    const p = new URLSearchParams(location.search);
    const s = p.get('utm_source') ?? p.get('ref');
    return s && /^[\w.-]{1,40}$/.test(s) ? s.toLowerCase() : undefined;
  } catch { return undefined; }
}

export function track(name: string, extra: Record<string, unknown> = {}): void {
  try {
    const body = JSON.stringify({ name, journeyId: journeyId(), source: sourceFromUrl(), ...extra });
    if (navigator.sendBeacon) navigator.sendBeacon('/api/events', new Blob([body], { type: 'application/json' }));
    else void fetch('/api/events', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true });
  } catch { /* analytics nunca quebra a experiência */ }
}
