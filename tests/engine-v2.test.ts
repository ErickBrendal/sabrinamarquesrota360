import { describe, expect, it } from 'vitest';
import { runEngineV2, ebookScore } from '../src/lib/rota/v2/engine';
import { methodologyV2 as m } from '../src/lib/rota/v2/methodology.v2';
import { PROFILES_V2 as P } from '../src/lib/rota/v2/test-profiles';
import { CAN_START } from '../src/lib/rota/v2/types';
import { canFinish, visibleQuestions } from '../src/lib/rota/flow';

const run = (a: Record<string, unknown>) => runEngineV2(m, a as never, new Date('2026-12-26T12:00:00Z'));
const route = (r: ReturnType<typeof run>, id: string) => r.routes.find((x) => x.route === id)!;

describe('Metodologia v2 · integridade', () => {
  it('pesos de afinidade e de início somam 100', () => {
    expect(Object.values(m.affinityWeights).reduce((a, b) => a + b, 0)).toBe(100);
    expect(m.startBlend.affinity + m.startBlend.readiness).toBe(100);
  });
  it('contém os 18 itens da Bússola do e-book, 3 por rota, todos visíveis para adultos que podem aparecer', () => {
    const items = m.routes.flatMap((r) => r.ebookItems);
    expect(new Set(items).size).toBe(18);
    const vis = visibleQuestions(m, { maior18: 'sim', exposicao: 'sem_restricao' }).map((q) => q.id);
    for (const i of items) expect(vis).toContain(i);
  });
  it('todo sinal aponta para pergunta existente', () => {
    const ids = new Set(m.questions.map((q) => q.id));
    const sigs = [...m.routes.flatMap((r) => [...r.affinity.objetivos, ...r.affinity.interesses, ...r.readiness]), ...m.modalities.flatMap((x) => x.signals)];
    for (const s of sigs) expect(ids.has(s.q), s.q).toBe(true);
  });
  it('tem 12 modalidades de LIVE com as 10 informações exigidas', () => {
    const lives = m.modalities.filter((x) => x.family === 'live');
    expect(lives).toHaveLength(12);
    for (const l of lives) {
      const d = l.detail;
      expect(d.knowledge.length && d.resources.length && d.structure.length && d.difficulties.length && d.safety.length && d.indicators.length).toBeTruthy();
      expect(d.format && d.exampleTitle && d.alternative).toBeTruthy();
    }
  });
});

describe('Bússola do e-book (0–12) calculada exatamente como no livro', () => {
  it('soma A1–A3 e aplica as faixas 0–4 / 5–8 / 9–12', () => {
    const live = m.routes.find((r) => r.id === 'LIVE')!;
    expect(ebookScore(m, live, { eb_a1: 4, eb_a2: 4, eb_a3: 3 })).toMatchObject({ score: 11, band: 'Forte afinidade' });
    expect(ebookScore(m, live, { eb_a1: 2, eb_a2: 2, eb_a3: 2 })).toMatchObject({ score: 6, band: 'Rota de desenvolvimento' });
    expect(ebookScore(m, live, { eb_a1: 1, eb_a2: 1, eb_a3: 2 })).toMatchObject({ score: 4, band: 'Baixa aderência' });
  });
  it('item sem resposta não vira zero: a nota fica incompleta', () => {
    const live = m.routes.find((r) => r.id === 'LIVE')!;
    expect(ebookScore(m, live, { eb_a1: 4, eb_a2: null as never })).toMatchObject({ score: null, answered: 1 });
  });
});

describe('Histórias de usuário', () => {
  it('US01 iniciante: hipóteses de nicho, rota inicial e missão simples', () => {
    const r = run(P.iniciante_sem_nicho);
    expect(r.startNow).toBe('CONTENT');
    expect(r.niches.length).toBeGreaterThan(0);
    expect(r.mission?.steps.length).toBeGreaterThan(0);
    expect(r.confidence).toBe('baixa');
  });
  it('US01 empate técnico: aplica a regra do e-book (menor custo de execução) e mostra alternativas', () => {
    const r = run(P.iniciante_sem_nicho);
    expect(r.topAffinity).toBe('CONTENT');
    expect(r.nearTies.length).toBeGreaterThan(0);
    expect(r.tieBreak).toMatch(/menor custo/);
  });
  it('US02 comunicadora: modalidades de LIVE justificadas e missão de abertura', () => {
    const r = run(P.comunicativa_lives);
    expect(r.topAffinity).toBe('LIVE');
    expect(r.liveSuitableNow).toBe(true);
    const ids = r.modalities.map((x) => x.id);
    expect(ids).toEqual(expect.arrayContaining(['live_janela', 'live_entretenimento']));
    expect(r.modalities[0].why.length).toBeGreaterThan(0);
    expect(r.mission?.id).toBe('abertura_live');
  });
  it('US03 reservada: LIVE indisponível, sem penalizar outras rotas, alternativas viáveis', () => {
    const r = run(P.reservada_sem_aparecer);
    expect(route(r, 'LIVE').eligibility).toBe('indisponivel');
    expect(r.topAffinity).toBe('CONTENT');
    expect(route(r, 'CONTENT').affinity).toBeGreaterThanOrEqual(75);
    expect(r.modalities.every((x) => !x.detail || x.family === 'conteudo' || !m.modalities.find((d) => d.id === x.id)!.needsCamera)).toBe(true);
    expect(r.mission?.id).toBe('tutorial_tela');
  });
  it('US04 vendedora sem Shop: afinidade separada de elegibilidade, sem contorno', () => {
    const r = run(P.vendedora_sem_shop);
    expect(r.topAffinity).toBe('SHOP');
    expect(route(r, 'SHOP').eligibility).toBe('em_preparacao');
    expect(r.startNow).not.toBe('SHOP');
    expect(r.mission?.id).toBe('shop_preparo');
    expect(JSON.stringify(r)).not.toMatch(/contornar (as )?exig|burlar/i);
  });
  it('vendedora com acesso declarado: começa pelo Shop, sem afirmar elegibilidade confirmada', () => {
    const r = run(P.vendedora_com_shop);
    expect(r.startNow).toBe('SHOP');
    expect(route(r, 'SHOP').eligibility).toBe('acesso_declarado');
    expect(route(r, 'SHOP').eligibilityNote).toMatch(/Não verificamos/);
  });
  it('US05 sem interesse comercial: resultado completo e interesse em acompanhamento não altera a pontuação', () => {
    const a = run(P.sem_interesse_comercial);
    const b = run({ ...P.sem_interesse_comercial, acompanhamento: 'sim', apoio: 'acompanhamento' });
    expect(a.routes).toEqual(b.routes);
    expect(a.plan).toHaveLength(7);
  });
  it('jogador e batalhas: modalidades específicas', () => {
    expect(run(P.jogador).modalities[0].id).toBe('live_jogos');
    expect(run(P.batalhas).modalities.map((x) => x.id)).toContain('live_batalhas');
  });
  it('batalhas exigem respeito declarado', () => {
    expect(run({ ...P.batalhas, bat_respeito: 1 }).modalities.map((x) => x.id)).not.toContain('live_batalhas');
  });
  it('pouco tempo: pausa planejada no plano', () => {
    expect(run(P.pouco_tempo).plan[2].title).toBe('Pausa planejada');
  });
  it('respostas contraditórias geram inconsistências e baixa confiança', () => {
    const r = run(P.contraditorio);
    expect(r.inconsistencies.length).toBeGreaterThanOrEqual(3);
    expect(r.confidence).toBe('baixa');
  });
  it('menor de idade: fluxo protegido', () => {
    const r = run(P.menor);
    expect(r.protectedFlow).toBe(true);
    expect(r.routes).toHaveLength(0);
  });
});

describe('Regras transversais', () => {
  it('determinismo', () => { expect(run(P.especialista_ia)).toEqual(run(P.especialista_ia)); });
  it('a rota para começar agora é sempre executável', () => {
    for (const a of Object.values(P)) {
      const r = run(a);
      if (r.protectedFlow) continue;
      expect(CAN_START).toContain(route(r, r.startNow!).eligibility);
    }
  });
  it('missão nunca depende de recurso indisponível', () => {
    for (const a of Object.values(P)) {
      const r = run(a);
      if (r.protectedFlow || !r.mission) continue;
      if (r.mission.id === 'abertura_live') expect(route(r, 'LIVE').eligibility).toBe('acesso_declarado');
      if (r.mission.id === 'demo_produto') expect(route(r, 'SHOP').eligibility).toBe('acesso_declarado');
    }
  });
  it('desconhecido não é zero: "não sei" em tudo não derruba a afinidade a 0', () => {
    const r = run({ maior18: 'sim', objetivos: ['nao_sei'], formato: ['nao_sei'] });
    expect(r.routes.every((x) => x.affinity === null || x.affinity > 0)).toBe(true);
  });
  it('dados ausentes: sem respostas, o diagnóstico não fica pronto para concluir', () => {
    expect(canFinish(m, { maior18: 'sim' })).toBe(false);
  });
  it('perfil completo pode ser concluído', () => {
    const a = P.comunicativa_lives as never;
    const vis = visibleQuestions(m, a).filter((q) => !q.optional && !q.followUp && (a as Record<string, unknown>)[q.id] === undefined).map((q) => q.id);
    expect(vis).toEqual([]);
  });
});
