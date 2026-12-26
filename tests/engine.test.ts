import { describe, expect, it } from 'vitest';
import { methodologyV1 as M } from '../src/lib/rota/methodology.v1';
import { runEngine } from '../src/lib/rota/engine';
import { nextQuestion, pruneAnswers, visibleQuestions, canFinish } from '../src/lib/rota/flow';
import { PROFILES as P } from './profiles';

const run = (k: keyof typeof P) => runEngine(M, P[k], new Date('2026-12-25T12:00:00Z'));

describe('Metodologia', () => {
  it('pesos somam 100 e ids são únicos', () => {
    expect(Object.values(M.weights).reduce((a, b) => a + b, 0)).toBe(100);
    const ids = M.questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('todo sinal referencia uma pergunta existente', () => {
    const ids = new Set(M.questions.map((q) => q.id));
    for (const r of M.routes) for (const sigs of Object.values(r.dimensions)) for (const s of sigs) expect(ids.has(s.q), `${r.id}:${s.q}`).toBe(true);
    for (const m of M.modalities) for (const s of m.signals) expect(ids.has(s.q), `${m.id}:${s.q}`).toBe(true);
  });
});

describe('Casos de teste do briefing', () => {
  it('1. iniciante sem nicho recebe sugestões justificadas', () => {
    const r = run('iniciante_sem_nicho');
    expect(r.niches.length).toBeGreaterThan(0);
    expect(r.niches.some((n) => /Cozinha|Entretenimento/i.test(n.name))).toBe(true);
    expect(r.readiness).toBe('inicial');
    expect(r.plan).toHaveLength(7);
  });
  it('2. comunicativa interessada em janelas → LIVE e janela no topo', () => {
    const r = run('comunicativa_janelas');
    expect(r.primary?.route).toBe('LIVE');
    expect(r.modalities[0].id).toBe('janela');
  });
  it('3. jogador com PC e tempo → LIVE de jogos entre as modalidades', () => {
    const r = run('jogador_pc');
    expect(['LIVE', 'CONTENT']).toContain(r.primary?.route);
    expect(r.modalities.map((m) => m.id)).toContain('jogos');
  });
  it('4. criador com Shop → rota SHOP disponível', () => {
    const r = run('shop_com_acesso');
    expect(r.primary?.route).toBe('SHOP');
    expect(r.primary?.eligibility).toBe('disponivel');
  });
  it('5. Shop sem acesso → afinidade mantida, execução depende de acesso', () => {
    const r = run('shop_sem_acesso');
    const shop = r.routes.find((x) => x.route === 'SHOP')!;
    expect(r.primary?.route).toBe('SHOP');
    expect(shop.eligibility).toBe('depende_de_acesso');
    expect(shop.eligibilityNotes.join(' ')).toMatch(/depende de acesso ao TikTok Shop/);
  });
  it('6. especialista em IA → rota IA principal e tutoriais', () => {
    const r = run('especialista_ia');
    expect(r.primary?.route).toBe('IA');
    expect(r.modalities.map((m) => m.id)).toContain('tutoriais');
  });
  it('7. tímida sem aparecer → LIVE não recomendada agora, formatos sem câmera', () => {
    const r = run('timida_sem_aparecer');
    const live = r.routes.find((x) => x.route === 'LIVE')!;
    expect(live.eligibility).toBe('nao_recomendado_agora');
    expect(r.primary?.route).not.toBe('LIVE');
    expect(r.modalities[0].eligibility).not.toBe('nao_recomendado_agora');
    expect(['sem_live', 'tutoriais', 'jogos']).toContain(r.modalities[0].id);
  });
  it('8. pouca disponibilidade → plano leve e formatos simples', () => {
    const r = run('pouca_disponibilidade');
    expect(r.plan.every((d) => d.minutes <= 15)).toBe(true);
    expect(r.plan[2].title).toBe('Pausa planejada');
    expect(r.modalities.some((m) => m.id === 'sem_live' || m.id === 'tutoriais')).toBe(true);
  });
  it('9. interesse em batalhas → batalhas recomendadas com respeito', () => {
    const r = run('batalhas');
    expect(r.primary?.route).toBe('LIVE');
    expect(r.modalities.map((m) => m.id)).toContain('batalhas');
  });
  it('10. respostas incompletas e contraditórias → baixa confiança e perguntas pendentes', () => {
    const r = run('incompleto_contraditorio');
    expect(r.confidence).toBe('baixa');
    expect(r.inconsistencies.length).toBeGreaterThanOrEqual(2);
    expect(r.pendingQuestions.length).toBeGreaterThan(0);
  });
  it('15. menor de idade → fluxo de proteção sem rotas nem monetização', () => {
    const r = run('menor');
    expect(r.protectedFlow).toBe(true);
    expect(r.routes).toHaveLength(0);
    expect(r.plan).toHaveLength(0);
    expect(visibleQuestions(M, P.menor).map((q) => q.id)).toEqual(['nome', 'maior18']);
    expect(canFinish(M, P.menor)).toBe(true);
  });
});

describe('Regras do motor', () => {
  it('respostas ausentes não viram zero: reduzem cobertura', () => {
    const full = run('comunicativa_janelas');
    const partial = runEngine(M, { ...P.comunicativa_janelas, horas: undefined as never, celular: undefined as never, conexao: undefined as never, ambiente: undefined as never, moderador: undefined as never });
    const a = full.routes.find((r) => r.route === 'LIVE')!;
    const b = partial.routes.find((r) => r.route === 'LIVE')!;
    expect(b.dimensions.estrutura).toBeNull();
    expect(b.coverage).toBeLessThan(a.coverage);
    expect(b.score).toBeGreaterThan(0);
  });
  it('determinístico: mesma entrada, mesmo resultado', () => {
    expect(run('jogador_pc').routes).toEqual(run('jogador_pc').routes);
  });
  it('HU04: mudar resposta descarta perguntas que deixaram de se aplicar', () => {
    const a = { ...P.jogador_pc };
    expect(pruneAnswers(M, a).jog_equip).toBe('sim');
    const changed = { ...a, objetivos: ['crescer'], preferencias: ['humor'] };
    const pruned = pruneAnswers(M, changed);
    expect(pruned.jog_equip).toBeUndefined();
    expect(pruned.jog_plataforma).toBeUndefined();
  });
  it('HU03: perguntas condicionais aparecem por contexto', () => {
    const ids = (a: Record<string, unknown>) => visibleQuestions(M, a as never).map((q) => q.id);
    expect(ids(P.shop_com_acesso)).toContain('shop_experiencia');
    expect(ids(P.comunicativa_janelas)).toContain('jan_conduzir');
    expect(ids(P.jogador_pc)).toContain('jog_equip');
    expect(ids(P.especialista_ia)).not.toContain('jog_equip');
  });
  it('valores inválidos são descartados', () => {
    const p = pruneAnswers(M, { maior18: 'sim', esc_falar: 9, horas: 'muitas', objetivos: ['crescer', 'xpto', 'crescer'] } as never);
    expect(p.esc_falar).toBeUndefined();
    expect(p.horas).toBeUndefined();
    expect(p.objetivos).toEqual(['crescer']);
  });
  it('nextQuestion percorre o fluxo', () => {
    expect(nextQuestion(M, {})?.id).toBe('nome');
    expect(nextQuestion(M, { nome: null })?.id).toBe('maior18');
  });
  it('faixas de classificação', () => {
    for (const r of run('shop_com_acesso').routes) {
      const exp = r.score >= 80 ? 'alta' : r.score >= 60 ? 'promissora' : r.score >= 40 ? 'desenvolvimento' : 'baixa';
      expect(r.band).toBe(exp);
    }
  });
});
