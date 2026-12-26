// Teste ponta a ponta local (servidor em memória, sem IA): node scripts/e2e-local.mjs http://localhost:3100
import { PROFILES } from '../src/lib/rota/test-profiles.ts';
const base = process.argv[2] ?? 'http://localhost:3000';
const jar = (h) => (h.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ');
async function run(name) {
  let cookie = '';
  const req = async (path, init = {}) => {
    const r = await fetch(base + path, { ...init, headers: { 'content-type': 'application/json', cookie, ...(init.headers ?? {}) } });
    const c = jar(r.headers); if (c) cookie = c;
    return { status: r.status, body: await r.json().catch(() => null) };
  };
  const noConsent = await req('/api/diagnostico/start', { method: 'POST', body: JSON.stringify({}) });
  const s = await req('/api/diagnostico/start', { method: 'POST', body: JSON.stringify({ consentAi: true, consentVersion: 'consent-ai-2026-12-v1' }) });
  const a = await req('/api/diagnostico/answers', { method: 'PUT', body: JSON.stringify({ answers: PROFILES[name] }) });
  const f = await req('/api/diagnostico/finish', { method: 'POST' });
  const r = await req('/api/diagnostico/result');
  const other = await fetch(base + '/api/diagnostico/result', { headers: { cookie: `rota_s=${s.body.id}.${'x'.repeat(43)}` } });
  const lead = await req('/api/diagnostico/contato', { method: 'POST', body: JSON.stringify({ firstName: 'Teste', preferredChannel: 'email', email: 'teste@example.com', consentContact: true, consentVersion: 'consent-contact-2026-12-v1' }) });
  const leadNoConsent = await req('/api/diagnostico/contato', { method: 'POST', body: JSON.stringify({ firstName: 'Teste', preferredChannel: 'email', email: 'teste@example.com', consentVersion: 'consent-contact-2026-12-v1' }) });
  const d = r.body?.result;
  console.log(name.padEnd(26), 'semConsent', noConsent.status, '| start', s.status, '| answers', a.status, a.body?.progress?.pct + '%', '| finish', f.status, '| rota', d?.engine?.primary?.route, d?.engine?.primary?.score, d?.source, d?.fallbackReason ?? '', '| terceiro', other.status, '| lead', lead.status, 'semConsent', leadNoConsent.status);
  const del = await req('/api/diagnostico/result', { method: 'DELETE' });
  const after = await req('/api/diagnostico/result');
  return { del: del.status, after: after.status };
}
for (const n of ['comunicativa_janelas', 'timida_sem_aparecer', 'shop_sem_acesso']) console.log('  exclusão', JSON.stringify(await run(n)));
const minor = await (async () => {
  let cookie = '';
  const req = async (path, init = {}) => { const r = await fetch(base + path, { ...init, headers: { 'content-type': 'application/json', cookie } }); const c = jar(r.headers); if (c) cookie = c; return r.json(); };
  await req('/api/diagnostico/start', { method: 'POST', body: JSON.stringify({ consentAi: true, consentVersion: 'consent-ai-2026-12-v1' }) });
  await req('/api/diagnostico/answers', { method: 'PUT', body: JSON.stringify({ answers: { maior18: 'nao' } }) });
  await req('/api/diagnostico/finish', { method: 'POST' });
  return req('/api/diagnostico/result');
})();
console.log('menor de idade'.padEnd(26), 'source', minor.result.source, 'protegido', minor.result.engine.protectedFlow, 'rotas', minor.result.engine.routes.length);
