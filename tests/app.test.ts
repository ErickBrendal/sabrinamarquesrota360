import { describe, expect, it, beforeEach } from 'vitest';
import { memoryRepo } from '../src/lib/data/memory';
import { hashToken, newToken, packCookie, unpackCookie, encrypt, decrypt, safeEqualHex } from '../src/lib/security/token';
import { rateLimit } from '../src/lib/security/ratelimit';
import { extractText, hashText, runRadar } from '../src/lib/radar/check';
import { parseMethodology } from '../src/lib/methodology/schema';
import { methodologyV1 } from '../src/lib/rota/methodology.v1';
import { runEngine } from '../src/lib/rota/engine';
import { PROFILES } from './profiles';
import { RADAR_SOURCES } from '../src/lib/radar/sources';

describe('Segurança de acesso ao diagnóstico (teste 13)', () => {
  it('token de outra pessoa não abre o diagnóstico nem o resultado', async () => {
    const repo = memoryRepo();
    const a = await repo.createSession({ methodologyVersion: '1.0.0', consentTextVersion: 'v' });
    const b = await repo.createSession({ methodologyVersion: '1.0.0', consentTextVersion: 'v' });
    const engine = runEngine(methodologyV1, PROFILES.comunicativa_janelas);
    await repo.saveResult(a.id, a.token, { methodologyVersion: '1.0.0', agentVersion: 'x', engine, diagnostico: null, source: 'fallback', fallbackReason: null });
    expect(await repo.getResult(a.id, a.token)).not.toBeNull();
    expect(await repo.getResult(a.id, b.token)).toBeNull();
    expect(await repo.getSession(a.id, newToken())).toBeNull();
    expect(await repo.saveAnswers(a.id, b.token, { answers: {}, lastQuestion: null, answeredCount: 0, protectedFlow: false })).toBe(false);
    expect(await repo.deleteSession(a.id, b.token)).toBe(false);
  });
  it('exclusão apaga resultado e contato (LGPD)', async () => {
    const repo = memoryRepo();
    const a = await repo.createSession({ methodologyVersion: '1.0.0', consentTextVersion: 'v' });
    await repo.createLead(a.id, a.token, { firstName: 'Ana', email: 'a@example.com', whatsapp: null, preferredChannel: 'email', interest: null, consentTextVersion: 'c' });
    expect(await repo.deleteSession(a.id, a.token)).toBe(true);
    expect(await repo.getSession(a.id, a.token)).toBeNull();
    expect((await repo.adminListLeads()).some((l) => l.sessionId === a.id)).toBe(false);
  });
});

describe('Contato opcional (teste 14)', () => {
  it('sem contato o diagnóstico continua completo e nenhuma oportunidade é criada', async () => {
    const repo = memoryRepo();
    const before = (await repo.adminListLeads()).length;
    const a = await repo.createSession({ methodologyVersion: '1.0.0', consentTextVersion: 'v' });
    const engine = runEngine(methodologyV1, PROFILES.especialista_ia);
    await repo.saveResult(a.id, a.token, { methodologyVersion: '1.0.0', agentVersion: 'x', engine, diagnostico: null, source: 'fallback', fallbackReason: null });
    const eng = (await repo.getResult(a.id, a.token))!.engine; expect('primary' in eng ? eng.primary?.route : null).toBe('IA');
    expect((await repo.adminListLeads()).length).toBe(before);
  });
});

describe('Tokens, cookies e cifra', () => {
  it('cookie só aceita id UUID e token longo', () => {
    const id = '123e4567-e89b-12d3-a456-426614174000'; const t = newToken();
    expect(unpackCookie(packCookie(id, t))).toEqual({ id, token: t });
    expect(unpackCookie('abc.def')).toBeNull();
    expect(unpackCookie(`${id}.curto`)).toBeNull();
  });
  it('hash comparado em tempo constante', () => {
    const t = newToken();
    expect(safeEqualHex(hashToken(t), hashToken(t))).toBe(true);
    expect(safeEqualHex(hashToken(t), hashToken(newToken()))).toBe(false);
  });
  it('AES-256-GCM cifra e detecta adulteração', () => {
    const key = Buffer.alloc(32, 7).toString('base64');
    const c = encrypt('token-oauth', key);
    expect(decrypt(c, key)).toBe('token-oauth');
    const bad = c.slice(0, -2) + (c.endsWith('A') ? 'BB' : 'AA');
    expect(() => decrypt(bad, key)).toThrow();
  });
});

describe('Rate limiting', () => {
  it('bloqueia depois do limite na janela', () => {
    const k = `t:${Math.random()}`;
    for (let i = 0; i < 3; i++) expect(rateLimit(k, 3, 60_000).ok).toBe(true);
    const r = rateLimit(k, 3, 60_000);
    expect(r.ok).toBe(false);
    expect(r.retryAfter).toBeGreaterThan(0);
  });
});

describe('Radar de atualizações', () => {
  it('extrai texto estável e ignora scripts e ids voláteis', () => {
    const a = extractText('<html><script>var t=1</script><p>Regra  A</p><span>1735000000000</span></html>');
    const b = extractText('<html><script>var t=2</script><p>Regra A</p><span>1735999999999</span></html>');
    expect(a).toBe(b);
    expect(hashText(a)).toBe(hashText(b));
  });
  it('detecta mudança, abre revisão e marca o item da base para revisar', async () => {
    const repo = memoryRepo();
    const src = RADAR_SOURCES.find((s) => s.id === 'ref-01')!;
    await repo.upsertKb({ id: 'ref-01', categoria: 'diretrizes', tipo: 'regra_oficial', titulo: 't', conteudo: 'conteúdo de teste', fonte: 'f', url: src.url, data_publicacao: null, data_verificacao: '2026-12-22', versao: '1', status: 'valido', rotas: [] }, 'test');
    let body = '<p>' + 'Esta é a diretriz original da comunidade. '.repeat(40) + '</p>';
    const fake = (async () => new Response(body, { status: 200 })) as unknown as typeof fetch;
    await runRadar(repo, { fetchImpl: fake, delayMs: 0, only: ['ref-01'] });
    body = '<p>' + 'Esta é a nova diretriz alterada da comunidade. '.repeat(40) + '</p>';
    const rep = await runRadar(repo, { fetchImpl: fake, delayMs: 0, only: ['ref-01'] });
    expect(rep.changed).toEqual(['ref-01']);
    const { events } = await repo.listRadar();
    expect(events.some((e) => e.sourceId === 'ref-01' && e.kind === 'changed' && e.reviewStatus === 'pendente')).toBe(true);
    expect((await repo.listKb()).find((k) => k.id === 'ref-01')?.status).toBe('revisar');
  });
  it('erro de rede vira evento, sem derrubar o job', async () => {
    const repo = memoryRepo();
    const fail = (async () => { throw new Error('bloqueado'); }) as unknown as typeof fetch;
    const rep = await runRadar(repo, { fetchImpl: fail, delayMs: 0, only: ['ref-02'] });
    expect(rep.errors).toEqual(['ref-02']);
  });
  it('todas as fontes do radar são domínios oficiais', () => {
    for (const s of RADAR_SOURCES) expect(s.url).toMatch(/^https:\/\/([a-z0-9-]+\.)*(tiktok\.com|play\.google\.com)\//);
  });
});

describe('Validação de novas versões da metodologia', () => {
  it('aceita a v1', () => { expect(parseMethodology(methodologyV1).ok).toBe(true); });
  it('rejeita pesos que não somam 100', () => {
    const r = parseMethodology({ ...methodologyV1, version: '1.1.0', weights: { ...methodologyV1.weights, objetivos: 40 } });
    expect(r.ok).toBe(false);
  });
  it('rejeita sinal apontando para pergunta inexistente', () => {
    const routes = structuredClone(methodologyV1.routes);
    routes[0].dimensions.objetivos.push({ kind: 'scale', q: 'nao_existe', w: 1 });
    expect(parseMethodology({ ...methodologyV1, routes }).ok).toBe(false);
  });
});
