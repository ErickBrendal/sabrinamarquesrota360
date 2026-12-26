import { describe, expect, it, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { methodologyV2 as M } from '../src/lib/rota/v2/methodology.v2';
import { runEngineV2 } from '../src/lib/rota/v2/engine';
import { PROFILES_V2 as P } from '../src/lib/rota/v2/test-profiles';
import { KB_SEED, retrieveKb } from '../src/lib/kb/seed';
import { fallbackInterpretacao } from '../src/lib/ai/v2/fallback';
import { validateInterpretacao } from '../src/lib/ai/v2/validate';
import { InterpretacaoSchema } from '../src/lib/ai/v2/schema';
import { safeProps, deviceFromUA } from '../src/lib/analytics/shared';
import { computeFunnel } from '../src/lib/analytics/funnel';
import type { EventRow } from '../src/lib/data/types';
import { quadroScore } from '../src/lib/rota/v2/quadro';
import { buildLiveScript } from '../src/lib/rota/v2/live-script';
import { recommendTrilhas, TRILHAS } from '../src/lib/academy/trilhas';
import { memoryRepo } from '../src/lib/data/memory';
import { parseMethodologyV2 } from '../src/lib/methodology/schema';
import { SEMANA } from '../src/lib/vitrine/semana';

const engine = runEngineV2(M, P.especialista_ia, new Date('2026-12-26T12:00:00Z'));
const kb = retrieveKb(KB_SEED, ['IA', 'GROWTH']);

describe('ROTA Intelligence v2 · validação', () => {
  it('a interpretação determinística (fallback) é válida no schema e nas regras', () => {
    const fb = fallbackInterpretacao(engine, kb);
    expect(InterpretacaoSchema.safeParse(fb).success).toBe(true);
    expect(validateInterpretacao(fb, engine, kb).ok).toBe(true);
  });
  it('US09: fallback válido para todos os perfis', () => {
    for (const [n, a] of Object.entries(P)) {
      const e = runEngineV2(M, a);
      if (e.protectedFlow) continue;
      const k = retrieveKb(KB_SEED, [e.startNow!]);
      const v = validateInterpretacao(fallbackInterpretacao(e, k), e, k);
      expect(v.ok, `${n}: ${!v.ok ? v.errors.join('; ') : ''}`).toBe(true);
    }
  });
  it('manipulação: IA que altera afinidade, rota ou missão é rejeitada', () => {
    const bad = fallbackInterpretacao(engine, kb);
    bad.avaliacoes[0].afinidade = 99;
    bad.rota_para_comecar.rota = 'SHOP';
    bad.primeira_missao.id = 'outra';
    const v = validateInterpretacao(bad, engine, kb);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.errors.join(' ')).toMatch(/avaliação alterada.*|rota para começar|missão/);
  });
  it('rejeita modalidade fora do motor, referência fora da base, promessa e dado pessoal', () => {
    const bad = fallbackInterpretacao(engine, kb);
    bad.modalidades[0] = { id: 'live_batalhas', motivo: 'x' };
    bad.referencias.push({ id: 'inventada', titulo: 'x', url: 'https://example.com' });
    bad.resumo_perfil = 'Garantia de seguidores em 30 dias. Fale comigo em teste@exemplo.com';
    const v = validateInterpretacao(bad, engine, kb);
    expect(v.ok).toBe(false);
    if (!v.ok) { const e = v.errors.join(' '); expect(e).toMatch(/modalidade fora/); expect(e).toMatch(/referência fora/); expect(e).toMatch(/proibido/); expect(e).toMatch(/dado pessoal/); }
  });
  it('rejeita elegibilidade apresentada como confirmada', () => {
    const bad = fallbackInterpretacao(engine, kb);
    bad.resumo_perfil = 'Sua elegibilidade confirmada permite vender hoje.';
    expect(validateInterpretacao(bad, engine, kb).ok).toBe(false);
  });
});

describe('ROTA Intelligence v2 · resiliência (OpenAI simulada)', () => {
  beforeEach(() => { vi.resetModules(); });
  it('sem chave → fallback sem_chave', async () => {
    delete process.env.OPENAI_API_KEY;
    const { diagnoseV2 } = await import('../src/lib/ai/v2/diagnose');
    const out = await diagnoseV2('s1', P.especialista_ia, engine, KB_SEED, { aiCallsToday: 0, aiCallsMonth: 0 });
    expect(out.source).toBe('fallback'); expect(out.reason).toBe('sem_chave');
  });
  it('limite diário atingido → fallback limite_custo, sem chamar a API', async () => {
    process.env.OPENAI_API_KEY = 'sk-test-falso'; process.env.AI_DAILY_LIMIT = '5';
    const create = vi.fn();
    vi.doMock('openai', () => ({ default: class { responses = { create }; } }));
    const { diagnoseV2 } = await import('../src/lib/ai/v2/diagnose');
    const out = await diagnoseV2('s2', P.especialista_ia, engine, KB_SEED, { aiCallsToday: 5, aiCallsMonth: 5 });
    expect(out.reason).toBe('limite_custo'); expect(create).not.toHaveBeenCalled();
    vi.doUnmock('openai'); delete process.env.OPENAI_API_KEY; delete process.env.AI_DAILY_LIMIT;
  });
  it('timeout → fallback timeout', async () => {
    process.env.OPENAI_API_KEY = 'sk-test-falso';
    vi.doMock('openai', () => ({ default: class { responses = { create: async () => { const e = new Error('Request timed out.'); e.name = 'APIConnectionTimeoutError'; throw e; } }; } }));
    const { diagnoseV2 } = await import('../src/lib/ai/v2/diagnose');
    const out = await diagnoseV2('s3', P.especialista_ia, engine, KB_SEED, { aiCallsToday: 0, aiCallsMonth: 0 });
    expect(out.reason).toBe('timeout');
    vi.doUnmock('openai'); delete process.env.OPENAI_API_KEY;
  });
  it('resposta válida → source ia, com custo calculado só quando há preço oficial configurado', async () => {
    process.env.OPENAI_API_KEY = 'sk-test-falso';
    const good = fallbackInterpretacao(engine, kb);
    good.direcionamento = 'Seu caminho: ensinar IA prática para quem quer ganhar tempo.';
    vi.doMock('openai', () => ({ default: class { responses = { create: async () => ({ output: [], output_text: JSON.stringify(good), usage: { input_tokens: 1000, output_tokens: 500 } }) }; } }));
    const { diagnoseV2 } = await import('../src/lib/ai/v2/diagnose');
    const out = await diagnoseV2('s4', P.especialista_ia, engine, KB_SEED, { aiCallsToday: 0, aiCallsMonth: 0 });
    expect(out.source).toBe('ia'); expect(out.costUsd).toBeNull();
    vi.doUnmock('openai'); delete process.env.OPENAI_API_KEY;
  });
  it('idempotência: chamadas simultâneas da mesma sessão reutilizam a mesma execução', async () => {
    process.env.OPENAI_API_KEY = 'sk-test-falso';
    const good = fallbackInterpretacao(engine, kb);
    const create = vi.fn(async () => { await new Promise((r) => setTimeout(r, 20)); return { output: [], output_text: JSON.stringify(good), usage: {} }; });
    vi.doMock('openai', () => ({ default: class { responses = { create }; } }));
    const { diagnoseV2 } = await import('../src/lib/ai/v2/diagnose');
    const [a, b] = await Promise.all([diagnoseV2('mesma', P.especialista_ia, engine, KB_SEED, { aiCallsToday: 0, aiCallsMonth: 0 }), diagnoseV2('mesma', P.especialista_ia, engine, KB_SEED, { aiCallsToday: 0, aiCallsMonth: 0 })]);
    expect(a).toBe(b); expect(create).toHaveBeenCalledTimes(1);
    vi.doUnmock('openai'); delete process.env.OPENAI_API_KEY;
  });
});

describe('ROTA Analytics', () => {
  it('propriedades: só chaves permitidas e sem dado pessoal', () => {
    expect(safeProps({ question: 'horas', email: 'a@b.com', page: 'resultado', cta: 'joao@x.com', day: '11987654321' })).toEqual({ question: 'horas', page: 'resultado' });
  });
  it('detecta navegador interno do TikTok', () => {
    expect(deviceFromUA('Mozilla/5.0 (iPhone) musical_ly_33.1')).toBe('tiktok_inapp');
    expect(deviceFromUA('Mozilla/5.0 (Linux; Android 14) Mobile')).toBe('mobile');
  });
  it('funil deduplica jornadas e usa denominadores documentados', () => {
    const ev = (name: EventRow['name'], j: string, extra: Partial<EventRow> = {}): EventRow => ({ at: '2026-12-26T10:00:00Z', name, journeyId: j, sessionId: null, methodologyVersion: '2.0.0', source: 'tiktok', device: 'mobile', block: null, route: null, variant: null, fallback: null, durationMs: null, isDemo: false, props: {}, ...extra });
    const rows: EventRow[] = [
      ev('landing_view', 'a'), ev('landing_view', 'a'), ev('landing_view', 'b'), ev('landing_view', 'c'), ev('landing_view', 'd'),
      ev('diagnostic_started', 'a'), ev('diagnostic_started', 'b'), ev('diagnostic_step_viewed', 'b', { block: 4 }),
      ev('diagnostic_completed', 'a', { durationMs: 480000 }), ev('result_viewed', 'a'), ev('contact_requested', 'a'),
    ];
    const f = computeFunnel(rows, [{ at: '2026-12-26', source: 'ia', costUsd: 0.01 }, { at: '2026-12-26', source: 'fallback' }]);
    expect(f.counts).toMatchObject({ visitors: 4, starts: 2, completions: 1, contacts: 1 });
    expect(f.rates).toMatchObject({ inicioPorVisitante: 50, conclusaoPorInicio: 50, contatoPorConclusao: 100, fallback: 50 });
    expect(f.abandonByBlock).toEqual({ 4: 1 });
    expect(f.medianDurationMin).toBe(8);
    expect(f.ai.costPerDiagnostic).toBeCloseTo(0.01);
    expect(f.enough).toBe(false);
  });
  it('dados de demonstração ficam fora dos indicadores por padrão', async () => {
    const repo = memoryRepo();
    await repo.trackEvent({ name: 'landing_view', journeyId: 'demo_jornada_1234567', sessionId: null, methodologyVersion: null, source: null, device: 'mobile', block: null, route: null, variant: null, fallback: null, durationMs: null, isDemo: true, props: {} });
    expect((await repo.listEvents({})).some((e) => e.journeyId === 'demo_jornada_1234567')).toBe(false);
    expect((await repo.listEvents({ includeDemo: true })).some((e) => e.journeyId === 'demo_jornada_1234567')).toBe(true);
  });
});

describe('Rota Viva, Academy, Simulador e Semana da Vitrine', () => {
  it('Quadro ROTA de 100 pontos (e-book p. 10): pesos e faixas', () => {
    expect(quadroScore({ posicionamento: 100, conteudo: 100, live: 100, relacionamento: 100, dados: 100, conformidade: 100 })).toMatchObject({ score: 100, band: 'Otimização' });
    expect(quadroScore({ posicionamento: 50, conteudo: 50, live: 0, relacionamento: 25, dados: 25, conformidade: 75 })).toMatchObject({ score: 39, band: 'Fundamento' });
    expect(quadroScore({ posicionamento: 50 })).toMatchObject({ score: 10, assessed: 1, band: null });
  });
  it('US06: check-ins e missões ficam no histórico, isolados por sessão', async () => {
    const repo = memoryRepo();
    const a = await repo.createSession({ methodologyVersion: '2.0.0', consentTextVersion: 'v' });
    const b = await repo.createSession({ methodologyVersion: '2.0.0', consentTextVersion: 'v' });
    await repo.addCheckin(a.id, a.token, { executed: 'gravei 2 vídeos', difficulty: null, availabilityChange: null, observed: null, nextStep: null, quadro: { conteudo: 50 } });
    await repo.setMission(a.id, a.token, 'primeiro_video', 'concluida');
    expect(await repo.listCheckins(a.id, a.token)).toHaveLength(1);
    expect(await repo.listCheckins(a.id, b.token)).toBeNull();
    expect(await repo.setMission(a.id, b.token, 'x', 'iniciada')).toBe(false);
    await repo.deleteSession(a.id, a.token);
    expect(await repo.listCheckins(a.id, a.token)).toBeNull();
  });
  it('simulador: roteiro termina exatamente na duração e usa a modalidade', () => {
    const mod = engine.modalities[0];
    for (const d of [20, 45, 60] as const) {
      const s = buildLiveScript(mod, 'IA para pequenos negócios', d);
      expect(s.blocks.at(-1)!.to).toBe(d);
      expect(s.blocks[0].say).toMatch(/IA para pequenos negócios/);
    }
  });
  it('Academy: toda trilha tem objetivo, exercício, critério e página do e-book; recomenda pela rota', () => {
    for (const t of TRILHAS) for (const a of t.aulas) expect(a.objetivo && a.exercicio && a.concluiQuando && a.paginas).toBeTruthy();
    expect(recommendTrilhas('CONTENT', 'GROWTH', 'SHOP').map((t) => t.rota)).toEqual(['BASE', 'CONTENT', 'SHOP', 'GROWTH']);
  });
  it('Semana da Vitrine preserva SEG a DOM e oferece preparação sem acesso ao Shop', () => {
    expect(SEMANA.map((d) => d.dia)).toEqual(['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB', 'DOM']);
    for (const d of SEMANA) { expect(d.essencial.length).toBeGreaterThan(0); expect(d.semAcessoShop).not.toMatch(/(^|\.\s)simul(e|ar) venda/i); }
  });
});

describe('Governança', () => {
  it('a metodologia v2 embarcada passa na validação de versões', () => { expect(parseMethodologyV2(M).ok).toBe(true); });
  it('rascunho v2 com pesos errados é rejeitado', () => { expect(parseMethodologyV2({ ...M, version: '2.1.0', affinityWeights: { ebook: 50, objetivos: 30, interesses: 30 } }).ok).toBe(false); });
  it('migração 0002 é somente aditiva (sem DROP TABLE, DROP COLUMN ou RENAME)', () => {
    const sql = readFileSync('supabase/migrations/0002_rota360_evolucao_v2.sql', 'utf8').replace(/--.*$/gm, '');
    expect(sql).not.toMatch(/drop\s+table|drop\s+column|rename\s+(to|column)/i);
    expect(sql).toMatch(/enable row level security/i);
  });
  it('US07: lead sem autorização de compartilhamento não expõe o diagnóstico à equipe', async () => {
    const repo = memoryRepo();
    const s = await repo.createSession({ methodologyVersion: '2.0.0', consentTextVersion: 'v' });
    await repo.saveResult(s.id, s.token, { methodologyVersion: '2.0.0', agentVersion: 'x', engine, diagnostico: null, source: 'fallback', fallbackReason: null });
    await repo.createLead(s.id, s.token, { firstName: 'Ana', email: 'a@example.com', whatsapp: null, preferredChannel: 'email', interest: null, consentTextVersion: 'c', shareDiagnosis: false });
    const lead = (await repo.adminListLeads()).find((l) => l.sessionId === s.id)!;
    expect((await repo.adminGetLead(lead.id))!.result).toBeNull();
  });
});
