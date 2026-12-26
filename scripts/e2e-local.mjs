// Teste ponta a ponta local (servidor em memória, sem IA): node scripts/e2e-local.mjs http://localhost:3100
import { PROFILES_V2 as PROFILES } from '../src/lib/rota/v2/test-profiles.ts';
const base = process.argv[2] ?? 'http://localhost:3000';
const jar = (h) => (h.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ');
// junta cookies novos aos existentes (o navegador faz o mesmo)
const merge = (old, add) => { const m = new Map(old.split('; ').filter(Boolean).map((x) => [x.split('=')[0], x])); for (const x of add.split('; ').filter(Boolean)) m.set(x.split('=')[0], x); return [...m.values()].join('; '); };
async function run(name) {
  let cookie = '';
  const req = async (path, init = {}) => {
    const r = await fetch(base + path, { ...init, headers: { 'content-type': 'application/json', cookie, ...(init.headers ?? {}) } });
    const c = jar(r.headers); if (c) cookie = merge(cookie, c);
    return { status: r.status, body: await r.json().catch(() => null) };
  };
  const noConsent = await req('/api/diagnostico/start', { method: 'POST', body: JSON.stringify({}) });
  const s = await req('/api/diagnostico/start', { method: 'POST', body: JSON.stringify({ consentAi: true, consentVersion: 'consent-ai-2026-12-v1' }) });
  const a = await req('/api/diagnostico/answers', { method: 'PUT', body: JSON.stringify({ answers: PROFILES[name] }) });
  const f = await req('/api/diagnostico/finish', { method: 'POST' });
  const r = await req('/api/diagnostico/result');
  const d = r.body?.result;
  const other = await fetch(base + '/api/diagnostico/result', { headers: { cookie: `rota_s=${s.body.id}.${'x'.repeat(43)}` } });
  const lead = await req('/api/diagnostico/contato', { method: 'POST', body: JSON.stringify({ firstName: 'Teste', preferredChannel: 'email', email: 'teste@example.com', consentContact: true, consentVersion: 'consent-contact-2026-12-v1', need: 'posicionamento', shareDiagnosis: true }) });
  const mission = await req('/api/rota-viva', { method: 'POST', body: JSON.stringify({ kind: 'mission', missionId: d?.engine?.mission?.id ?? 'primeiro_video', status: 'concluida' }) });
  const checkin = await req('/api/rota-viva', { method: 'POST', body: JSON.stringify({ kind: 'checkin', executed: 'Publiquei dois vídeos', quadro: { posicionamento: 50, conteudo: 25 } }) });
  const viva = await req('/api/rota-viva');
  const ev = await req('/api/events', { method: 'POST', body: JSON.stringify({ name: 'result_viewed', journeyId: 'jornada_teste_123456', props: { email: 'x@y.com', page: 'resultado' } }) });
  const leadNoConsent = await req('/api/diagnostico/contato', { method: 'POST', body: JSON.stringify({ firstName: 'Teste', preferredChannel: 'email', email: 'teste@example.com', consentVersion: 'consent-contact-2026-12-v1' }) });
  console.log(name.padEnd(26), 'semConsent', noConsent.status, '| start', s.status, '| answers', a.status, a.body?.progress?.pct + '%', '| finish', f.status, '| rota', d?.engine?.topAffinity, 'start', d?.engine?.startNow, d?.source, d?.fallbackReason ?? '', '| terceiro', other.status, '| lead', lead.status, 'semConsent', leadNoConsent.status, '| missão', mission.status, 'checkin', checkin.status, 'viva', viva.body?.checkins?.length, '| evento', ev.status);
  const del = await req('/api/diagnostico/result', { method: 'DELETE' });
  const after = await req('/api/diagnostico/result');
  return { del: del.status, after: after.status };
}
for (const n of ['comunicativa_lives', 'reservada_sem_aparecer', 'vendedora_sem_shop']) console.log('  exclusão', JSON.stringify(await run(n)));
const minor = await (async () => {
  let cookie = '';
  const req = async (path, init = {}) => { const r = await fetch(base + path, { ...init, headers: { 'content-type': 'application/json', cookie } }); const c = jar(r.headers); if (c) cookie = c; return r.json(); };
  await req('/api/diagnostico/start', { method: 'POST', body: JSON.stringify({ consentAi: true, consentVersion: 'consent-ai-2026-12-v1' }) });
  await req('/api/diagnostico/answers', { method: 'PUT', body: JSON.stringify({ answers: { maior18: 'nao' } }) });
  await req('/api/diagnostico/finish', { method: 'POST' });
  return req('/api/diagnostico/result');
})();
console.log('menor de idade'.padEnd(26), 'source', minor.result.source, 'protegido', minor.result.engine.protectedFlow, 'rotas', minor.result.engine.routes.length, 'schema', minor.result.engine.schema);
