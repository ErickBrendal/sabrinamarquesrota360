import { isMinor, isUnknown, pruneAnswers } from './flow';
import { buildPlan } from './plan';
import { suggestNiches } from './niches';
import type {
  Answers, BandKey, Confidence, DimensionId, Eligibility, EngineResult, Evidence, Methodology,
  ModalityScore, Question, QuestionSet, RouteDef, RouteScore, Signal,
} from './types';
import { DIMENSIONS } from './types';

// Motor determinístico e versionado. A IA nunca altera estes números.

function qOf(m: QuestionSet, id: string): Question | undefined {
  return m.questions.find((q) => q.id === id);
}

/** Retorna 0..100 ou null (desconhecido). */
export function signalValue(m: QuestionSet, s: Signal, a: Answers): number | null {
  const q = qOf(m, s.q);
  const v = a[s.q];
  if (isUnknown(q, v)) return null;
  switch (s.kind) {
    case 'scale': {
      if (typeof v !== 'number') return null;
      const x = (v / 4) * 100;
      return s.invert ? 100 - x : x;
    }
    case 'choice':
      return typeof v === 'string' && v in s.map ? s.map[v] : null;
    case 'multi': {
      if (!Array.isArray(v)) return null;
      const known = v.filter((x) => !q?.options?.find((o) => o.value === x)?.unknown);
      if (!known.length) return null;
      let best = 0;
      for (const x of known) best = Math.max(best, s.map[x] ?? 0);
      return best * 100;
    }
    case 'rank': {
      if (!Array.isArray(v)) return null;
      const known = v.filter((x) => !q?.options?.find((o) => o.value === x)?.unknown);
      if (!known.length) return null;
      let best = 0;
      known.forEach((x, i) => {
        best = Math.max(best, (s.map[x] ?? 0) * (s.positions[i] ?? s.positions[s.positions.length - 1]));
      });
      return best * 100;
    }
  }
}

export function weightedAvg(m: QuestionSet, signals: Signal[], a: Answers): number | null {
  let sum = 0;
  let w = 0;
  for (const s of signals) {
    const val = signalValue(m, s, a);
    if (val === null) continue;
    sum += val * s.w;
    w += s.w;
  }
  return w ? sum / w : null;
}

export function bandFor(m: Methodology, score: number): { key: BandKey; label: string } {
  const b = m.bands.find((x) => score >= x.min) ?? m.bands[m.bands.length - 1];
  return { key: b.key, label: b.label };
}

function eligibilityFor(reqs: { q: string; okValues: string[]; label: string }[] | undefined, a: Answers): { status: Eligibility; notes: string[] } {
  if (!reqs?.length) return { status: 'disponivel', notes: [] };
  const notes: string[] = [];
  let status: Eligibility = 'disponivel';
  for (const r of reqs) {
    const v = a[r.q];
    if (typeof v === 'string' && r.okValues.includes(v)) continue;
    if (v === 'nao') {
      status = 'depende_de_acesso';
      notes.push(`Execução depende de ${r.label}. Até lá, prepare a rota com conteúdo, sem simular recursos.`);
    } else {
      if (status === 'disponivel') status = 'desconhecida';
      notes.push(`Confirme no aplicativo se você tem ${r.label}.`);
    }
  }
  return { status, notes };
}

export function scoreRoute(m: Methodology, r: RouteDef, a: Answers): RouteScore {
  const dims = {} as Record<DimensionId, number | null>;
  let sum = 0;
  let knownW = 0;
  const totalW = DIMENSIONS.reduce((t, d) => t + m.weights[d], 0);
  for (const d of DIMENSIONS) {
    const v = weightedAvg(m, r.dimensions[d], a);
    dims[d] = v === null ? null : Math.round(v);
    if (v !== null) {
      sum += v * m.weights[d];
      knownW += m.weights[d];
    }
  }
  const score = knownW ? Math.round(sum / knownW) : 0;
  const band = bandFor(m, score);
  const el = eligibilityFor(r.requires, a);
  const notes = [...el.notes];
  if (r.id === 'LIVE' && a.exposicao === 'nao_aparecer') notes.push('Você prefere não aparecer: LIVE com câmera não é recomendada agora.');
  return {
    route: r.id, name: r.name, score, band: band.key, bandLabel: band.label,
    coverage: Math.round((knownW / totalW) * 100) / 100,
    dimensions: dims, eligibility: a.exposicao === 'nao_aparecer' && r.id === 'LIVE' ? 'nao_recomendado_agora' : el.status,
    eligibilityNotes: notes,
  };
}

/** Desempate: objetivos declarados > capacidade de execução > menor complexidade. */
function compareRoutes(m: Methodology) {
  return (x: RouteScore, y: RouteScore) => {
    if (y.score !== x.score) return y.score - x.score;
    const ox = x.dimensions.objetivos ?? -1;
    const oy = y.dimensions.objetivos ?? -1;
    if (oy !== ox) return oy - ox;
    const ex = x.dimensions.estrutura ?? -1;
    const ey = y.dimensions.estrutura ?? -1;
    if (ey !== ex) return ey - ex;
    const cx = m.routes.find((r) => r.id === x.route)!.complexity;
    const cy = m.routes.find((r) => r.id === y.route)!.complexity;
    return cx - cy;
  };
}

export function scoreModalities(m: Methodology, a: Answers): ModalityScore[] {
  const noCamera = a.exposicao === 'nao_aparecer' || a.exposicao === 'sem_rosto';
  const lowTime = a.horas === 'ate2';
  const list = m.modalities.map((md) => {
    const raw = weightedAvg(m, md.signals, a);
    // Sinais desconhecidos reduzem a afinidade da modalidade (não viram zero, mas pesam menos)
    const totalW = md.signals.reduce((t, s) => t + s.w, 0);
    const knownW = md.signals.reduce((t, s) => t + (signalValue(m, s, a) === null ? 0 : s.w), 0);
    const cov = totalW ? knownW / totalW : 0;
    let score = raw === null ? 0 : Math.round(raw * (0.5 + 0.5 * cov));
    const notes: string[] = [];
    const elig = eligibilityFor(md.requires, a);
    let status = elig.status;
    notes.push(...elig.notes);
    if (md.needsCamera && a.exposicao === 'nao_aparecer') {
      status = 'nao_recomendado_agora';
      notes.push('Exige aparecer na câmera, o que você prefere evitar.');
      score = Math.round(score * 0.4);
    } else if (md.needsCamera && a.exposicao === 'sem_rosto') {
      score = Math.round(score * 0.7);
      notes.push('Funciona melhor mostrando o rosto; adapte com câmera nas mãos ou na tela.');
    }
    if (!md.needsCamera && noCamera) score = Math.min(100, Math.round(score * 1.15));
    if (lowTime && md.complexity >= 3) {
      score = Math.round(score * 0.8);
      notes.push('Com pouco tempo semanal, comece por formatos mais simples.');
    }
    if (lowTime && md.complexity === 1) score = Math.min(100, Math.round(score * 1.1));
    if (md.id === 'batalhas' && typeof a.bat_respeito === 'number' && a.bat_respeito <= 1) {
      status = 'nao_recomendado_agora';
      notes.push('Batalhas pedem um ambiente respeitoso sob pressão; desenvolva isso antes.');
    }
    return { id: md.id, name: md.name, score, eligibility: status, notes, howTo: md.howTo, preparation: md.preparation, complexity: md.complexity };
  });
  const rank = (e: Eligibility) => (e === 'nao_recomendado_agora' ? 1 : 0);
  list.sort((x, y) => rank(x.eligibility) - rank(y.eligibility) || y.score - x.score || x.complexity - y.complexity);
  return list.slice(0, 3).map(({ complexity: _c, ...rest }) => rest);
}

function label(m: Methodology, qid: string, v: string): string {
  return qOf(m, qid)?.options?.find((o) => o.value === v)?.label ?? v;
}

function answerText(m: Methodology, qid: string, a: Answers): string | null {
  const q = qOf(m, qid);
  const v = a[qid];
  if (isUnknown(q, v)) return null;
  if (Array.isArray(v)) return v.map((x) => label(m, qid, x)).join(', ');
  if (typeof v === 'number') return `${v}/4`;
  if (typeof v === 'string') return q?.type === 'text' ? v : label(m, qid, v);
  return String(v);
}

const SCALE_NAMES: Record<string, string> = {
  esc_falar: 'falar em público', esc_camera: 'aparecer na câmera', esc_desconhecidos: 'conversar com desconhecidos',
  esc_ensinar: 'ensinar', esc_criatividade: 'criatividade', esc_demonstrar: 'demonstrar produtos',
  esc_entretenimento: 'entretenimento', esc_improvisar: 'improviso', esc_competir: 'competição recreativa',
  esc_ouvir: 'ouvir pessoas', esc_tecnologia: 'tecnologia', esc_historias: 'contar histórias',
  esc_edicao: 'aprender edição', esc_consistencia: 'consistência',
};

function strengthsAndGaps(a: Answers) {
  const strengths: string[] = [];
  const gaps: string[] = [];
  for (const [k, name] of Object.entries(SCALE_NAMES)) {
    const v = a[k];
    if (typeof v !== 'number') continue;
    if (v >= 3) strengths.push(`Boa autopercepção em ${name} (${v}/4)`);
    if (v <= 1) gaps.push(`Desenvolver ${name} (${v}/4)`);
  }
  if (a.moderador === 'nao') gaps.push('Ainda sem apoio de moderação para lives');
  if (a.conexao === 'instavel' || a.conexao === 'nao') gaps.push('Conexão de internet instável');
  if (a.usa_studio === 'nao') gaps.push('Começar a acompanhar o TikTok Studio');
  return { strengths: strengths.slice(0, 6), gaps: gaps.slice(0, 6) };
}

function readinessOf(a: Answers): EngineResult['readiness'] {
  let pts = 0;
  pts += ({ nunca: 0, menos6m: 1, '6a12m': 2, '1a2a': 3, mais2a: 4 } as Record<string, number>)[a.tempo_criando as string] ?? 0;
  pts += ({ iniciante: 0, intermediario: 2, avancado: 3 } as Record<string, number>)[a.nivel as string] ?? 0;
  pts += a.celular === 'sim' ? 1 : 0;
  pts += a.conexao === 'sim' ? 1 : 0;
  pts += ({ nao_publico: 0, mensal: 1, semanal: 2, '3x': 3, diario: 3 } as Record<string, number>)[a.frequencia as string] ?? 0;
  pts += a.usa_studio === 'sim' ? 1 : 0;
  if (pts <= 3) return 'inicial';
  if (pts <= 7) return 'em_desenvolvimento';
  if (pts <= 11) return 'pronto_para_testar';
  return 'avancado';
}

function inconsistencies(a: Answers): { list: string[]; ask: string[] } {
  const list: string[] = [];
  const ask: string[] = [];
  const objs = Array.isArray(a.objetivos) ? a.objetivos : [];
  const sc = (k: string) => (typeof a[k] === 'number' ? (a[k] as number) : null);
  if ((objs.includes('fazer_lives') || objs.includes('batalhas')) && a.exposicao === 'nao_aparecer') {
    list.push('Quer fazer lives, mas prefere não aparecer.');
    ask.push('Toparia lives só com áudio, tela ou jogos, sem mostrar o rosto?');
  }
  if (objs.includes('fazer_lives') && (sc('esc_falar') ?? 4) <= 1 && (sc('esc_camera') ?? 4) <= 1) {
    list.push('Objetivo de lives com baixo conforto para falar e aparecer.');
    ask.push('Prefere começar com vídeos gravados e evoluir para lives curtas?');
  }
  if (a.nivel === 'avancado' && a.tempo_criando === 'nunca') {
    list.push('Declarou nível avançado, mas ainda não começou a criar.');
    ask.push('Seu nível avançado vem de outra área? Qual?');
  }
  if ((objs.includes('demonstrar') || objs.includes('afiliado')) && a.produtos === 'nao' && a.acesso_shop !== 'sim') {
    list.push('Interesse em Shop sem produtos e sem acesso ao recurso ainda.');
    ask.push('Que categoria de produto você usa no dia a dia e poderia avaliar com honestidade?');
  }
  if (a.horas === 'ate2' && objs.length === 3 && objs.includes('fazer_lives')) {
    list.push('Pouco tempo semanal para muitos objetivos, incluindo lives.');
    ask.push('Qual dos seus objetivos você priorizaria nos próximos 30 dias?');
  }
  if (a.restricoes === 'sim') ask.push('Quais notificações você recebeu? Isso muda a ordem das ações.');
  return { list, ask };
}

function collectEvidence(m: Methodology, a: Answers, primary: RouteScore | null, secondary: RouteScore | null): Evidence[] {
  const ev: Evidence[] = [];
  const push = (qid: string, supports: string) => {
    const t = answerText(m, qid, a);
    if (t) ev.push({ question: qOf(m, qid)?.label ?? qid, answer: t, supports });
  };
  if (primary) push('objetivos', `Objetivos alinhados à ${primary.name}`);
  push('preferencias', 'Temas para nichos');
  push('formato', 'Formatos preferidos');
  push('horas', 'Disponibilidade semanal');
  push('exposicao', 'Limites de exposição');
  if (primary?.route === 'LIVE' || secondary?.route === 'LIVE') { push('esc_falar', 'Rota LIVE'); push('acesso_live', 'Elegibilidade LIVE'); }
  if (primary?.route === 'SHOP' || secondary?.route === 'SHOP') { push('esc_demonstrar', 'Rota SHOP'); push('acesso_shop', 'Elegibilidade Shop'); }
  if (primary?.route === 'IA' || secondary?.route === 'IA') push('esc_tecnologia', 'Rota IA');
  if (primary?.route === 'CONTENT' || secondary?.route === 'CONTENT') { push('esc_criatividade', 'Rota CONTENT'); push('esc_edicao', 'Rota CONTENT'); }
  if (primary?.route === 'BUSINESS' || secondary?.route === 'BUSINESS') push('esc_ensinar', 'Rota BUSINESS');
  if (primary?.route === 'GROWTH' || secondary?.route === 'GROWTH') { push('esc_consistencia', 'Rota GROWTH'); push('usa_studio', 'Rota GROWTH'); }
  return ev.slice(0, 10);
}

function confidenceOf(coverage: number, nInconsist: number): Confidence {
  const c = coverage - nInconsist * 0.07;
  if (c >= 0.8) return 'alta';
  if (c >= 0.55) return 'media';
  return 'baixa';
}

export function runEngine(m: Methodology, rawAnswers: Answers, now = new Date()): EngineResult {
  const a = pruneAnswers(m, rawAnswers);
  const base = {
    methodologyVersion: m.version,
    computedAt: now.toISOString(),
    declaredOnly: true as const,
  };
  if (isMinor(a)) {
    return {
      ...base, protectedFlow: true, routes: [], primary: null, secondary: null, modalities: [], niches: [],
      readiness: 'inicial', confidence: 'baixa', coverage: 0, strengths: [], gaps: [], challenges: [],
      inconsistencies: [], pendingQuestions: [], evidence: [], goals: {},
      plan: [], // fluxo de proteção: sem recomendações de LIVE, presentes, Shop ou monetização
    };
  }

  const routes = m.routes.map((r) => scoreRoute(m, r, a)).sort(compareRoutes(m));
  const primary = routes[0] ?? null;
  const secondary = routes[1] ?? null;
  const coverage = routes.length ? Math.round((routes.reduce((t, r) => t + r.coverage, 0) / routes.length) * 100) / 100 : 0;
  const inc = inconsistencies(a);
  const { strengths, gaps } = strengthsAndGaps(a);
  const challenges = (Array.isArray(a.desafios) ? a.desafios : []).slice(0, 3).map((v) => label(m, 'desafios', v));
  const modalities = scoreModalities(m, a);
  const readiness = readinessOf(a);
  const pending = [...inc.ask];
  if (isUnknown(qOf(m, 'b3_interesses'), a.b3_interesses) && isUnknown(qOf(m, 'preferencias'), a.preferencias)) {
    pending.push('Quais temas você consumiria por horas sem cansar?');
  }
  if (a.acesso_live === 'nao_sei' || a.acesso_shop === 'nao_sei') pending.push('Confira no app se você tem acesso a LIVE e TikTok Shop.');

  return {
    ...base,
    protectedFlow: false,
    routes, primary, secondary, modalities,
    niches: suggestNiches(m, a, primary?.route ?? 'CONTENT', secondary?.route),
    readiness,
    confidence: confidenceOf(coverage, inc.list.length),
    coverage,
    strengths, gaps, challenges,
    inconsistencies: inc.list,
    pendingQuestions: pending.slice(0, 5),
    evidence: collectEvidence(m, a, primary, secondary),
    plan: buildPlan(a, primary, modalities, readiness),
    goals: {
      d30: typeof a.meta_30 === 'string' && a.meta_30.trim() ? a.meta_30.trim() : undefined,
      d60: typeof a.meta_60 === 'string' && a.meta_60.trim() ? a.meta_60.trim() : undefined,
      d90: typeof a.meta_90 === 'string' && a.meta_90.trim() ? a.meta_90.trim() : undefined,
    },
  };
}
