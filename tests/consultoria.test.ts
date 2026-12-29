import { describe, expect, it, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { ANALISE_QUESTIONS, NAO_SEI, sanitizeAnswers, summarize, type AnaliseAnswers } from '../src/lib/analise/questions';
import { crc16, pixPayload } from '../src/lib/consultoria/pix';
import { DEFAULT_TIERS, HOURLY_REFS, OrderSchema, PixConfigSchema, CONSENT_PEDIDO_VERSION, AnaliseContactSchema, CONSENT_ANALISE_VERSION, refPrice } from '../src/lib/consultoria/types';

const staff = { current: null as null | { id: string; role: 'admin' | 'mentor'; name: string } };
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.mock('../src/lib/supabase/server', async (orig) => ({ ...(await orig<typeof import('../src/lib/supabase/server')>()), requireStaff: async (min: 'admin' | 'mentor' = 'mentor') => (staff.current && (min === 'mentor' || staff.current.role === 'admin') ? staff.current : null) }));
const { memoryConsultoria } = await import('../src/lib/consultoria/repo');
const actions = await import('../src/lib/actions/consultoria');

const full = (pick: (opts: string[]) => string = (o) => o[0]): AnaliseAnswers => Object.fromEntries(ANALISE_QUESTIONS.map((q) => [q.id, q.type === 'single' ? pick(q.options) : [pick(q.options)]]));
const reset = () => { (globalThis as unknown as { __rotaConsultoria?: unknown }).__rotaConsultoria = undefined; };

describe('Análise de perfil · perguntas', () => {
  it('tem 31 perguntas em 7 etapas (24 originais + crescimento pago)', () => {
    expect(ANALISE_QUESTIONS).toHaveLength(31);
    expect(new Set(ANALISE_QUESTIONS.map((q) => q.step))).toEqual(new Set([1, 2, 3, 4, 5, 6, 7]));
    expect(ANALISE_QUESTIONS[0].label).toBe('Quais assuntos realmente despertam seu interesse?');
    expect(ANALISE_QUESTIONS.find((q) => q.id === 'q24')?.label).toBe('Com que frequência pretende publicar?');
    expect(ANALISE_QUESTIONS.filter((q) => q.step === 6).map((q) => q.id)).toEqual(['q25', 'q26', 'q27', 'q28', 'q29', 'q30', 'q31']);
  });
  it('exige todas as respostas, descarta opções inventadas e respeita o máximo', () => {
    expect(sanitizeAnswers({}).ok).toBe(false);
    const a = full(); a.q1 = ['Tecnologia, IA, apps e tutoriais', 'Jogos e universo gamer', 'Receitas e gastronomia', 'Esportes e hobbies', 'opção falsa'];
    const r = sanitizeAnswers(a);
    expect(r.ok && r.answers.q1).toEqual(['Tecnologia, IA, apps e tutoriais', 'Jogos e universo gamer', 'Receitas e gastronomia']);
    expect(sanitizeAnswers({ ...full(), q5: 'resposta livre' }).ok).toBe(false);
  });
  it('resumo respeita limites: quem evita vendas não recebe formato Shop', () => {
    const a = full(); a.q6 = ['Mostrar um produto ou experiência']; a.q23 = ['Demonstrar um produto com honestidade']; a.q22 = ['Vendas diretas'];
    expect(summarize(a).formatoLive).not.toMatch(/Shop/);
  });
  it('resumo alerta Shop não confirmado e frequência acima do tempo', () => {
    const a = full(); a.q9 = ['Vender produtos e gerar comissões']; a.q20 = 'Não sei / preciso verificar'; a.q13 = 'Até 2 horas'; a.q24 = 'Todos os dias, se conseguir';
    const s = summarize(a);
    expect(s.rota).toBe('SHOP');
    expect(s.alertas.join(' ')).toMatch(/elegibilidade/);
    expect(s.alertas.join(' ')).toMatch(/Frequência/);
  });
  it('etapa de crescimento pago: compra de seguidores e perfil flopado geram alertas', () => {
    const a = full();
    a.q25 = 'Já comprei seguidores'; a.q26 = 'Uso o Promover com frequência'; a.q27 = ['Ganhar seguidores']; a.q29 = 'Melhorou só enquanto eu pagava';
    a.q30 = ['Apps de seguidores automáticos']; a.q31 = 'Bem abaixo: poucas visualizações mesmo com muitos seguidores';
    const s = summarize(a);
    expect(s.crescimentoPago).toBe('Engajamento artificial + impulsionamento pago');
    expect(s.alertas.join(' ')).toMatch(/Comprou seguidores/);
    expect(s.alertas.join(' ')).toMatch(/mídia paga/);
    expect(s.alertas.join(' ')).toMatch(/flopado/);
    expect(s.alertas.join(' ')).toMatch(/objetivo de ganhar seguidores/);
  });
  it('perfil orgânico não recebe alerta de crescimento pago; análises antigas continuam válidas', () => {
    const a = full(); a.q25 = 'Nunca comprei'; a.q26 = 'Nunca usei'; a.q27 = ['Não usei nada pago']; a.q29 = 'Não usei nada pago'; a.q30 = ['Nenhuma delas']; a.q31 = 'Parecidas com o que eu esperava';
    expect(summarize(a).crescimentoPago).toBe('Orgânico');
    expect(summarize(a).alertas.join(' ')).not.toMatch(/Comprou|flopado/);
    const antiga = full(); for (const k of ['q25', 'q26', 'q27', 'q28', 'q29', 'q30', 'q31']) delete antiga[k];
    expect(summarize(antiga).crescimentoPago).toBeUndefined();
  });
  it('quem prefere audiência primeiro não é empurrado para venda, mesmo tendo o que oferecer', () => {
    const a = full(); a.q9 = ['Ensinar e construir autoridade']; a.q10 = 'Prefiro não vender; quero audiência primeiro'; a.q11 = ['Serviço, conhecimento, curso ou e-book']; a.q5 = 'Prefiro mostrar a tela, mãos ou gameplay';
    const s = summarize(a);
    expect(s.monetizacao).toBe('Construção de audiência primeiro'); expect(s.rota).toBe('CONTENT');
  });
  it('quem não sabe ainda recebe exploração, sem nicho inventado', () => {
    const s = summarize(full((o) => (o.includes(NAO_SEI) ? NAO_SEI : o[o.length - 1])));
    expect(s.nichos).toEqual(['Nicho em exploração']);
  });
  it('contato exige consentimento e não tem campos de documento ou senha', () => {
    const base = { name: 'Ana', email: 'ana@exemplo.com', consent: true, consentVersion: CONSENT_ANALISE_VERSION };
    expect(AnaliseContactSchema.safeParse(base).success).toBe(true);
    expect(AnaliseContactSchema.safeParse({ ...base, consent: false }).success).toBe(false);
    expect(Object.keys(AnaliseContactSchema.shape).join(' ')).not.toMatch(/cpf|senha|password|documento/i);
  });
});

describe('Pix copia e cola', () => {
  it('CRC16-CCITT confere com o vetor padrão', () => { expect(crc16('123456789')).toBe('29B1'); });
  it('payload tem valor, recebedor, cidade, txid e CRC válido', () => {
    const p = pixPayload({ chave: 'contato@exemplo.com', nome: 'Sabrina Marques', cidade: 'São Paulo', valor: 9.9, txid: 'ROTAAB12CD' });
    expect(p.startsWith('000201')).toBe(true);
    expect(p).toContain('br.gov.bcb.pix'); expect(p).toContain('54049.90'); expect(p).toContain('SABRINA MARQUES'); expect(p).toContain('SAO PAULO'); expect(p).toContain('ROTAAB12CD');
    expect(crc16(p.slice(0, -4))).toBe(p.slice(-4));
  });
  it('configuração respeita os limites do Pix', () => {
    expect(PixConfigSchema.safeParse({ chave: 'abc@exemplo.com', nome: 'Nome muito muito muito longo demais', cidade: 'SP' }).success).toBe(false);
    expect(PixConfigSchema.safeParse({ chave: 'abc@exemplo.com', nome: 'Sabrina Marques', cidade: 'Sao Paulo' }).success).toBe(true);
  });
});

describe('Mentorias · preço médio de referência', () => {
  it('preço = horas × valor-hora de referência (Sebrae SP remota)', () => {
    expect(HOURLY_REFS.padrao.value).toBe(122); expect(HOURLY_REFS.avancada.value).toBe(260);
    const t = DEFAULT_TIERS.find((x) => x.id === 'mentoria-essencial')!;
    expect(refPrice(t)).toBe(6 * 122);
  });
  it('níveis crescem em magnitude e nenhum preço final vem definido', () => {
    const levels = DEFAULT_TIERS.map((t) => t.level); expect(levels).toEqual([...levels].sort((a, b) => a - b));
    expect(DEFAULT_TIERS.every((t) => t.finalPrice === null)).toBe(true);
    const refs = DEFAULT_TIERS.map(refPrice); expect(refs).toEqual([...refs].sort((a, b) => a - b));
  });
});

describe('Pedidos do e-book e painel', () => {
  beforeEach(() => { reset(); staff.current = null; });
  it('pedido exige consentimento e e-mail válido', () => {
    expect(OrderSchema.safeParse({ name: 'Ana', email: 'x', consent: true, consentVersion: CONSENT_PEDIDO_VERSION }).success).toBe(false);
    expect(OrderSchema.safeParse({ name: 'Ana', email: 'ana@exemplo.com', consent: false, consentVersion: CONSENT_PEDIDO_VERSION }).success).toBe(false);
  });
  it('preço padrão do e-book é R$ 9,90 e o pedido nasce aguardando pagamento com código', async () => {
    const repo = memoryConsultoria();
    expect(await repo.getEbookPrice()).toBe(9.9);
    const o = await repo.createOrder({ name: 'Ana', email: 'ana@exemplo.com', whatsapp: null, amount: 9.9, consentVersion: CONSENT_PEDIDO_VERSION });
    expect(o.status).toBe('aguardando_pagamento'); expect(o.code).toMatch(/^ROTA[A-Z0-9]{6}$/);
    expect((await repo.getOrderByCode(o.code))?.id).toBe(o.id);
  });
  it('sem administrador, nenhuma ação do painel funciona', async () => {
    expect(await actions.saveEbookPrice(1)).toEqual({ ok: false, error: 'não autorizado' });
    expect(await actions.savePixConfig({ chave: 'abc@exemplo.com', nome: 'X Y', cidade: 'SP' })).toEqual({ ok: false, error: 'não autorizado' });
    expect(await actions.generateAnalysisDraft('x')).toEqual({ ok: false, error: 'não autorizado' });
  });
  it('administrador confirma pagamento e envio; edita mentoria com preço final', async () => {
    staff.current = { id: 'e', role: 'admin', name: 'Erick' };
    const repo = memoryConsultoria();
    const o = await repo.createOrder({ name: 'Ana', email: 'ana@exemplo.com', whatsapp: null, amount: 9.9, consentVersion: CONSENT_PEDIDO_VERSION });
    expect(await actions.setOrderStatus({ id: o.id, status: 'enviado' })).toEqual({ ok: true });
    const after = (await repo.listOrders())[0]; expect(after.status).toBe('enviado'); expect(after.paidAt).not.toBeNull();
    expect(await actions.saveTier({ id: 'analise-perfil', name: 'Análise de Perfil', hours: 2, hourlyRef: 'padrao', finalPrice: 197, active: true })).toEqual({ ok: true });
    expect((await repo.listTiers())[0].finalPrice).toBe(197);
  });
  it('análise sem chave da IA devolve erro claro, sem quebrar', async () => {
    staff.current = { id: 'e', role: 'admin', name: 'Erick' };
    const repo = memoryConsultoria(); const a = full();
    const id = await repo.createAnalysis({ name: 'Ana', email: 'ana@exemplo.com', whatsapp: null, tiktok: '@ana', message: null, answers: a, summary: summarize(a), consentVersion: CONSENT_ANALISE_VERSION, promoConsent: false });
    const prev = process.env.OPENAI_API_KEY; delete process.env.OPENAI_API_KEY;
    const r = await actions.generateAnalysisDraft(id); process.env.OPENAI_API_KEY = prev;
    expect(r.ok).toBe(false);
    expect(await actions.patchAnalysis({ id, status: 'respondida', owner: 'Sabrina' })).toEqual({ ok: true });
    expect((await repo.getAnalysis(id))!.status).toBe('respondida');
  });
});

describe('Migração 0005', () => {
  const sql = readFileSync('supabase/migrations/0005_rota360_consultoria.sql', 'utf8');
  it('somente aditiva, com RLS e acesso de administrador', () => {
    expect(sql).not.toMatch(/\b(drop\s+table|drop\s+column|rename|truncate|delete\s+from)\b/i);
    for (const t of ['profile_analyses', 'ebook_orders', 'mentorship_tiers']) expect(sql).toMatch(new RegExp(`${t} enable row level security`));
    expect(sql).not.toMatch(/to anon/);
  });
});
