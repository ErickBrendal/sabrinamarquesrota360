import { isMinor, isUnknown, pruneAnswers } from '../flow';
import { signalValue, weightedAvg } from '../engine';
import { PLANS } from '../plan';
import { ANGLE, FREE_TIME_TO_TOPIC, TOPIC } from '../niches';
import type { Answers, Question, RouteId, Signal } from '../types';
import { ROUTES } from '../types';
import { buildMission } from './missions';
import type {
  EligibilityState, EngineResultV2, MethodologyV2, ModalityDefV2, ModalityEvalV2, RouteDefV2, RouteEvalV2,
} from './types';
import { CAN_START } from './types';

// Motor determinístico v2. Mesma entrada → mesma saída. A IA nunca altera estes valores.

const r1 = (x: number) => Math.round(x);
const qOf = (m: MethodologyV2, id: string): Question | undefined => m.questions.find((q) => q.id === id);

function label(m: MethodologyV2, id: string, v: unknown): string {
  const q = qOf(m, id);
  if (v === null || v === undefined) return 'não informado';
  if (q?.type === 'scale' && typeof v === 'number') return `${v}/4`;
  const lab = (x: string) => q?.options?.find((o) => o.value === x)?.label ?? x;
  if (Array.isArray(v)) return v.map(lab).join(', ');
  return typeof v === 'string' ? lab(v) : String(v);
}

/** Bússola do e-book: soma 0–12 por rota, exatamente como no livro. */
export function ebookScore(m: MethodologyV2, r: RouteDefV2, a: Answers) {
  let sum = 0, answered = 0;
  for (const id of r.ebookItems) {
    const v = a[id];
    if (typeof v === 'number' && v >= 0 && v <= 4) { sum += v; answered++; }
  }
  const complete = answered === 3;
  const band = complete ? (m.ebookBands.find((b) => sum >= b.min)?.label ?? null) : null;
  return { score: complete ? sum : null, partial: answered ? sum : null, answered, band, pct: answered ? (sum / (answered * 4)) * 100 : null };
}

function coverageOf(m: MethodologyV2, signals: Signal[], a: Answers) {
  let known = 0, total = 0;
  for (const s of signals) { total += s.w; if (signalValue(m, s, a) !== null) known += s.w; }
  return total ? known / total : 0;
}

export function eligibilityOf(r: RouteDefV2, a: Answers): { state: EligibilityState; note: string | null } {
  if (!r.access) return { state: 'sem_requisito', note: null };
  const lim = r.access.personalLimit;
  if (lim && typeof a[lim.q] === 'string' && lim.values.includes(a[lim.q] as string)) return { state: 'indisponivel', note: lim.reason };
  if (a.tem_tiktok === 'nao') return { state: 'requer_verificacao', note: `Crie o perfil e confira no app os requisitos de ${r.access.label}.` };
  if (a.restricoes === 'sim') return { state: 'requer_verificacao', note: `Você declarou restrição ou aviso recente: confira a saúde da conta antes de usar ${r.access.label}.` };
  const v = a[r.access.q];
  if (v === 'sim') return { state: 'acesso_declarado', note: `Você declarou ${r.access.label}. Não verificamos sua conta; confira os requisitos vigentes no app.` };
  if (v === 'nao') return { state: 'em_preparacao', note: `Sem ${r.access.label} por enquanto: prepare a rota com conteúdo, sem simular o recurso nem tentar contornar requisitos.` };
  return { state: 'nao_confirmado', note: `Confira no app se você tem ${r.access.label}.` };
}

function evalRoute(m: MethodologyV2, r: RouteDefV2, a: Answers): RouteEvalV2 & { _tb: [number, number] } {
  const eb = ebookScore(m, r, a);
  const o = weightedAvg(m, r.affinity.objetivos, a);
  const i = weightedAvg(m, r.affinity.interesses, a);
  const W = m.affinityWeights;
  const parts: [number | null, number][] = [[eb.pct, W.ebook], [o, W.objetivos], [i, W.interesses]];
  let sum = 0, w = 0;
  for (const [v, wt] of parts) if (v !== null) { sum += v * wt; w += wt; }
  const affinity = w ? r1(sum / w) : null;
  const ebookCov = eb.answered / 3;
  const coverage = (W.ebook * ebookCov + W.objetivos * coverageOf(m, r.affinity.objetivos, a) + W.interesses * coverageOf(m, r.affinity.interesses, a)) / 100;
  const rd = weightedAvg(m, r.readiness, a);
  const el = eligibilityOf(r, a);
  return {
    route: r.id, name: r.name,
    affinity, affinityBand: affinity === null ? null : (m.bands.find((b) => affinity >= b.min)?.label ?? null),
    readiness: rd === null ? null : r1(rd),
    eligibility: el.state, eligibilityNote: el.note,
    ebook: { score: eb.score, answered: eb.answered, band: eb.band },
    coverage: Math.round(coverage * 100) / 100,
    components: { ebook: eb.pct === null ? null : r1(eb.pct), objetivos: o === null ? null : r1(o), interesses: i === null ? null : r1(i) },
    _tb: [o ?? -1, eb.pct ?? -1],
  };
}

function evalModality(m: MethodologyV2, md: ModalityDefV2, a: Answers, routeEls: Record<RouteId, EligibilityState>): ModalityEvalV2 | null {
  const raw = weightedAvg(m, md.signals, a);
  if (raw === null) return null;
  const cov = coverageOf(m, md.signals, a);
  let score = raw * (0.5 + 0.5 * cov);
  if (md.needsCamera && a.exposicao === 'nao_aparecer') return null;
  if (md.needsCamera && a.exposicao === 'sem_rosto') score *= 0.6;
  if (md.id === 'live_batalhas' && !(typeof a.bat_respeito === 'number' && a.bat_respeito >= 3)) return null;
  if (md.id === 'live_jogos' && a.jogos === 'nao' && !(Array.isArray(a.objetivos) && a.objetivos.includes('jogos'))) return null;
  if (md.family === 'live' && a.horas === 'ate2') score *= 0.8;
  let eligibility: EligibilityState = 'sem_requisito';
  if (md.family === 'live') {
    eligibility = routeEls.LIVE;
    if (md.id === 'live_commerce') {
      const order: EligibilityState[] = ['indisponivel', 'requer_verificacao', 'nao_confirmado', 'em_preparacao', 'acesso_declarado', 'sem_requisito'];
      eligibility = order[Math.min(order.indexOf(routeEls.LIVE), order.indexOf(routeEls.SHOP))];
    }
    if (eligibility === 'indisponivel') return null;
  }
  const why: string[] = [];
  for (const rs of md.reasons) {
    const v = a[rs.q];
    if (rs.minScale !== undefined) { if (typeof v === 'number' && v >= rs.minScale) why.push(rs.text); continue; }
    if (rs.values) {
      const hit = Array.isArray(v) ? v.some((x) => rs.values!.includes(x)) : typeof v === 'string' && rs.values.includes(v);
      if (hit) why.push(rs.text);
      continue;
    }
    if (!isUnknown(qOf(m, rs.q), v)) why.push(rs.text);
  }
  if (!why.length) why.push('Combina com suas respostas de objetivo e formato.');
  return { id: md.id, name: md.name, family: md.family, route: md.route, score: r1(score), eligibility, why, detail: md.detail };
}

function nichesOf(a: Answers, startNow: RouteId, readiness: number | null, topFormat: string | null) {
  const picked: string[] = [];
  if (Array.isArray(a.preferencias)) picked.push(...a.preferencias.filter((x) => x !== 'outros'));
  if (Array.isArray(a.desc_tempo_livre)) for (const f of a.desc_tempo_livre) if (FREE_TIME_TO_TOPIC[f]) picked.push(FREE_TIME_TO_TOPIC[f]);
  const uniq = [...new Set(picked)].filter((t) => TOPIC[t]);
  const problemTxt = typeof a.b2_problemas === 'string' && a.b2_problemas.trim() && !/^(ainda\s+)?n[aã]o\s+sei/i.test(a.b2_problemas.trim()) ? a.b2_problemas.trim().slice(0, 120) : null;
  const feasibility = readiness === null ? 'A confirmar com seus recursos' : readiness >= 65 ? 'Viável agora com seus recursos' : readiness >= 40 ? 'Viável com ajustes simples' : 'Exige preparação antes';
  const format = topFormat ?? `Vídeos ${ANGLE[startNow]}`;
  const out: EngineResultV2['niches'] = [];
  if (typeof a.preferencias_outro === 'string' && a.preferencias_outro.trim()) {
    out.push({ name: a.preferencias_outro.trim().slice(0, 80), audience: 'a definir na validação', problem: problemTxt ?? 'a validar com 5 dúvidas reais do público', format, feasibility });
  }
  if (uniq.length >= 2) {
    const [t1, t2] = uniq;
    out.push({ name: `${TOPIC[t1].name} + ${TOPIC[t2].name.toLowerCase()}`, audience: TOPIC[t1].audience, problem: problemTxt ?? `dúvidas práticas sobre ${TOPIC[t1].name.toLowerCase()} e ${TOPIC[t2].name.toLowerCase()}`, format, feasibility });
  }
  for (const t of uniq.slice(0, 3)) out.push({ name: TOPIC[t].name, audience: TOPIC[t].audience, problem: problemTxt ?? `dúvidas práticas sobre ${TOPIC[t].name.toLowerCase()}`, format, feasibility });
  if (!out.length) out.push({ name: 'Diário de quem está começando', audience: 'pessoas no mesmo momento que você', problem: 'como dar os primeiros passos sem se perder', format, feasibility });
  return out.slice(0, 3);
}

export function runEngineV2(m: MethodologyV2, input: Answers, now = new Date()): EngineResultV2 {
  const a = pruneAnswers(m, input);
  const base = {
    schema: 2 as const, methodologyId: m.id, methodologyVersion: m.version, computedAt: now.toISOString(), declaredOnly: true as const,
  };
  if (isMinor(a)) {
    return {
      ...base, protectedFlow: true, routes: [], ranking: [], topAffinity: null, startNow: null, startNowReason: '', complementary: null, complementaryReason: '',
      nearTies: [], tieBreak: null, modalities: [], liveSuitableNow: false, niches: [], mission: null, plan: [], indicators: [],
      restrictions: ['Lives, presentes, TikTok Shop e monetização são recursos para adultos. Não recomendamos esses caminhos agora.'],
      strengths: [], gaps: [], challenges: [], challengeIds: [], needs: { support: null, learning: [], wantsFollowUp: null }, inconsistencies: [], pendingQuestions: [], evidence: [],
      confidence: 'baixa', coverage: 0, readinessLevel: 'inicial',
    };
  }

  const evals = m.routes.map((r) => evalRoute(m, r, a));
  const byId = Object.fromEntries(evals.map((e) => [e.route, e])) as Record<RouteId, (typeof evals)[number]>;
  const cx = (id: RouteId) => m.routes.find((r) => r.id === id)!.complexity;
  const ranking = [...evals].sort((x, y) =>
    (y.affinity ?? -1) - (x.affinity ?? -1) || y._tb[0] - x._tb[0] || y._tb[1] - x._tb[1] || cx(x.route) - cx(y.route),
  ).map((e) => e.route);
  // Empate técnico (diferença <= nearTie): vale a regra do e-book, "priorize o formato com menor custo de execução",
  // depois de objetivos declarados e da Bússola.
  const lead = byId[ranking[0]].affinity;
  if (lead !== null) {
    const group = ranking.filter((id) => (byId[id].affinity ?? -999) >= lead - m.nearTie);
    group.sort((x, y) => byId[y]._tb[0] - byId[x]._tb[0] || byId[y]._tb[1] - byId[x]._tb[1] || cx(x) - cx(y));
    ranking.splice(0, ranking.length, group[0], ...ranking.filter((id) => id !== group[0]));
  }
  const top = byId[ranking[0]].affinity === null ? null : ranking[0];

  // Rota para começar agora: só entre as que podem ser executadas já (sem requisito ou acesso declarado).
  const B = m.startBlend;
  const startScore = (e: RouteEvalV2) => ((e.affinity ?? 0) * B.affinity + (e.readiness ?? 50) * B.readiness) / 100;
  const candidates = evals.filter((e) => CAN_START.includes(e.eligibility) && e.affinity !== null);
  candidates.sort((x, y) => startScore(y) - startScore(x) || cx(x.route) - cx(y.route));
  const startNow = candidates[0]?.route ?? (top && CAN_START.includes(byId[top].eligibility) ? top : 'CONTENT');
  let startNowReason: string;
  if (!top) startNowReason = 'Ainda faltam respostas para indicar uma rota com segurança; CONTENT é o começo de menor custo.';
  else if (startNow === top) startNowReason = `Sua rota de maior afinidade (${byId[top].name}) também é a melhor para começar agora, considerando seus recursos.`;
  else if (!CAN_START.includes(byId[top].eligibility)) startNowReason = `A ${byId[top].name} tem a maior afinidade, mas está "${byId[top].eligibility.replace(/_/g, ' ')}". Começar pela ${byId[startNow].name} prepara o terreno sem simular recursos.`;
  else startNowReason = `A ${byId[top].name} tem a maior afinidade, mas a ${byId[startNow].name} é mais executável hoje com o tempo e os recursos que você tem (prontidão ${byId[startNow].readiness ?? '—'} contra ${byId[top].readiness ?? '—'}).`;

  const competencies = m.routes.filter((r) => r.competency && r.id !== top && r.id !== startNow).map((r) => byId[r.id]).filter((e) => e.affinity !== null);
  competencies.sort((x, y) => (y.affinity ?? 0) - (x.affinity ?? 0));
  let complementary = competencies[0]?.route ?? null;
  let complementaryReason = complementary ? `Maior afinidade entre as competências que fortalecem qualquer rota (${byId[complementary].name}: ${byId[complementary].affinity}).` : '';
  if ((!complementary || (byId[complementary].affinity ?? 0) < 35) && top !== 'GROWTH' && startNow !== 'GROWTH') {
    complementary = 'GROWTH';
    complementaryReason = 'Nenhuma competência complementar se destacou; GROWTH (indicadores e testes) é a base que ajuda qualquer rota a evoluir.';
  }

  const nearTies = top ? ranking.slice(1).map((id) => ({ route: id, diff: (byId[top].affinity ?? 0) - (byId[id].affinity ?? -999) })).filter((x) => x.diff <= m.nearTie) : [];
  const tieBreak = nearTies.length ? `Diferença de até ${m.nearTie} pontos: consideramos as rotas próximas. Desempate: objetivos declarados, depois a Bússola do e-book, depois a rota de menor custo de execução.` : null;

  const routeEls = Object.fromEntries(evals.map((e) => [e.route, e.eligibility])) as Record<RouteId, EligibilityState>;
  const scored = m.modalities.map((md) => evalModality(m, md, a, routeEls)).filter((x): x is ModalityEvalV2 => !!x).sort((x, y) => y.score - x.score);
  const lives = scored.filter((x) => x.family === 'live' && x.score >= 50).slice(0, 3);
  let contents = scored.filter((x) => x.family === 'conteudo' && x.score >= 35).slice(0, 2);
  if (!contents.length) contents = scored.filter((x) => x.family === 'conteudo').sort((x, y) => (m.modalities.find((d) => d.id === x.id)!.complexity - m.modalities.find((d) => d.id === y.id)!.complexity) || y.score - x.score).slice(0, 1); // sempre há um caminho gravado, começando pelo mais simples
  const modalities = [...lives.slice(0, contents.length > 1 ? 2 : 3), ...contents].sort((x, y) => y.score - x.score).slice(0, 4);
  const liveSuitableNow = CAN_START.includes(routeEls.LIVE) && modalities.some((x) => x.family === 'live');

  const startEval = byId[startNow];
  const topFormat = modalities.find((x) => x.route === startNow || x.family === 'conteudo')?.name ?? null;
  const niches = nichesOf(a, startNow, startEval.readiness, topFormat);
  const mission = buildMission(a, startNow, startEval.eligibility, modalities);

  const minutes = a.horas === 'ate2' ? 15 : a.horas === '3a5' ? 30 : 45;
  const plan = (PLANS[startNow] ?? PLANS.CONTENT).map(([title, action], i) => ({ day: i + 1, title, action, minutes }));
  if (mission) plan[0] = { day: 1, title: 'Primeira missão', action: mission.title, minutes: mission.minutes };
  if (a.horas === 'ate2') plan[2] = { day: 3, title: 'Pausa planejada', action: 'Só observe 3 perfis de referência e anote ideias. Sem gravar.', minutes: 10 };
  if (startNow === 'LIVE' && !liveSuitableNow) plan[4] = { ...plan[4], action: 'Grave a dinâmica da LIVE em vídeo curto enquanto prepara o acesso.' };

  const routeDef = m.routes.find((r) => r.id === startNow)!;
  const indicators = [...new Set([routeDef.focusMetric, ...(modalities[0]?.detail.indicators ?? []), 'Constância: publicações feitas x planejadas'])].slice(0, 5);

  const restrictions: string[] = [];
  for (const e of evals) if (e.eligibilityNote && e.eligibility !== 'acesso_declarado') restrictions.push(e.eligibilityNote);
  if (a.sem_investimento === 'sim') restrictions.push('Você prefere não investir agora: todo o plano funciona só com o celular.');

  const strengths: string[] = [];
  const gaps: string[] = [];
  for (const [id, code] of Object.entries({ eb_a1: 'A1', eb_b1: 'B1', eb_b2: 'B2', eb_c1: 'C1', eb_d1: 'D1', eb_e1: 'E1', eb_f1: 'F1', eb_a2: 'A2', eb_c2: 'C2', eb_e2: 'E2' })) {
    const v = a[id];
    const lab = qOf(m, id)?.label.replace(/^[A-F]\d\.\s*/, '') ?? id;
    if (typeof v === 'number' && v >= 3) strengths.push(`${code}: ${lab}`);
    if (typeof v === 'number' && v <= 1) gaps.push(`${code}: ${lab}`);
  }
  if (a.conexao === 'instavel' || a.conexao === 'nao') gaps.push('Internet instável: priorize vídeos gravados antes de lives longas.');
  if (a.edicao_conhece === 'nao') gaps.push('Edição: comece com cortes simples no próprio app.');
  if (a.conhece_indicadores === 'nao') gaps.push('Indicadores: aprenda retenção e alcance no TikTok Studio.');

  const challenges = Array.isArray(a.desafios) ? a.desafios.map((x) => label(m, 'desafios', [x])) : [];
  const needs = {
    support: typeof a.apoio === 'string' && a.apoio !== 'nao_sei' ? label(m, 'apoio', a.apoio) : null,
    learning: Array.isArray(a.aprendizado) ? a.aprendizado.map((x) => label(m, 'aprendizado', [x])) : [],
    wantsFollowUp: typeof a.acompanhamento === 'string' ? a.acompanhamento : null,
  };

  const inc: string[] = [];
  const objs = Array.isArray(a.objetivos) ? a.objetivos : [];
  const fmts = Array.isArray(a.formato) ? a.formato : [];
  if (objs.includes('fazer_lives') && a.exposicao === 'nao_aparecer') inc.push('Você quer fazer lives, mas prefere não aparecer. Considere LIVE de jogos ou tecnologia com tela, ou conteúdo gravado.');
  if ((fmts.includes('shop') || objs.includes('afiliado')) && a.afiliados === 'nao') inc.push('Você marcou interesse em Shop/afiliado, mas disse não querer indicar produtos de outras marcas. Vale esclarecer.');
  if (objs.includes('profissional') && a.horas === 'ate2') inc.push('Profissionalizar com até 2 horas por semana exige um plano bem enxuto.');
  if (objs.includes('divulgar_negocio') && a.produtos_proprios === 'nao') inc.push('Você quer divulgar um negócio, mas não declarou produtos ou serviços próprios.');
  if (typeof a.eb_a1 === 'number' && a.eb_a1 >= 3 && typeof a.esc_camera === 'number' && a.esc_camera <= 1) inc.push('Você conduz conversas, mas não se sente bem na câmera: LIVE com tela ou convidados pode ajudar.');

  const pending: string[] = [];
  for (const e of evals) if (e.eligibility === 'nao_confirmado' || e.eligibility === 'requer_verificacao') pending.push(e.eligibilityNote!);
  const missingEbook = Object.keys({ ...Object.fromEntries(m.routes.flatMap((r) => r.ebookItems).map((k) => [k, 1])) }).filter((k) => a[k] === undefined || a[k] === null).length;
  if (missingEbook) pending.push(`${missingEbook} item(ns) da Bússola do e-book sem resposta: responder deixa o mapa mais preciso.`);
  pending.push(...inc.map((x) => `Esclarecer: ${x}`));

  const evidence: EngineResultV2['evidence'] = [];
  const push = (id: string, supports: string) => { if (!isUnknown(qOf(m, id), a[id])) evidence.push({ question: qOf(m, id)?.label ?? id, answer: label(m, id, a[id]), supports }); };
  push('objetivos', top ? `Afinidade da ${byId[top].name}` : 'Objetivos');
  if (top) for (const id of m.routes.find((r) => r.id === top)!.ebookItems) push(id, `Bússola do e-book · ${byId[top].name}`);
  push('formato', 'Afinidade por formato e modalidades');
  push('exposicao', 'Limites de exposição e modalidades');
  push('horas', `Prontidão da ${byId[startNow].name}`);
  if (m.routes.find((r) => r.id === top)?.access) push(m.routes.find((r) => r.id === top)!.access!.q, 'Elegibilidade declarada');

  const coverage = Math.round((evals.reduce((s, e) => s + e.coverage, 0) / evals.length) * 100) / 100;
  const confScore = coverage - 0.07 * inc.length;
  const confidence = confScore >= 0.8 ? 'alta' : confScore >= 0.55 ? 'media' : 'baixa';
  const rd = startEval.readiness ?? 0;
  const readinessLevel = rd < 35 ? 'inicial' : rd < 55 ? 'em_desenvolvimento' : rd < 75 ? 'pronto_para_testar' : 'avancado';

  const routes: RouteEvalV2[] = ROUTES.map((id) => { const { _tb: _unused, ...rest } = byId[id]; return rest; });

  return {
    ...base, protectedFlow: false, routes, ranking, topAffinity: top, startNow, startNowReason, complementary, nearTies, tieBreak,
    complementaryReason, modalities, liveSuitableNow, niches, mission, plan, indicators, restrictions, strengths: strengths.slice(0, 5), gaps: gaps.slice(0, 5),
    challenges, challengeIds: Array.isArray(a.desafios) ? a.desafios.filter((x): x is string => typeof x === 'string') : [], needs, inconsistencies: inc, pendingQuestions: pending.slice(0, 6), evidence: evidence.slice(0, 10), confidence, coverage, readinessLevel,
  };
}
