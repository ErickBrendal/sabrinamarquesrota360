import { describe, expect, it, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { ActivateSchema, CadastroSchema, CONSENT_CADASTRO_VERSION, StatusSchema, filterParticipants, summarize, type ParticipantUpsert } from '../src/lib/participants/types';

// Mocks de infraestrutura do Next para testar as server actions isoladamente.
const staff = { current: null as null | { id: string; role: 'admin' | 'mentor'; name: string } };
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.mock('../src/lib/supabase/server', async (orig) => {
  const real = await orig<typeof import('../src/lib/supabase/server')>();
  return { ...real, requireStaff: async (min: 'admin' | 'mentor' = 'mentor') => (staff.current && (min === 'mentor' || staff.current.role === 'admin') ? staff.current : null) };
});

const { memoryParticipants } = await import('../src/lib/participants/repo');
const actions = await import('../src/lib/actions/participants');
const { emailAllowed, nameFromEmail } = await import('../src/lib/supabase/server');

const base = { name: 'Ana Souza', email: 'Ana@Example.com', stage: 'comecando', goal: 'lives', interest: 'mentoria', consentContact: true, consentVersion: CONSENT_CADASTRO_VERSION };
const up = (o: Partial<ParticipantUpsert> = {}): ParticipantUpsert => ({
  name: 'Ana', email: 'ana@example.com', whatsapp: null, tiktok: null, stage: 'comecando', goal: 'lives', interest: 'mentoria', heardFrom: null, message: null,
  origin: 'cadastro', sessionId: null, shareDiagnosis: false, promoConsent: false, consentVersion: CONSENT_CADASTRO_VERSION, ...o,
});
const reset = () => { (globalThis as unknown as { __rotaParticipants?: unknown }).__rotaParticipants = undefined; };

describe('Cadastro de participantes · validação', () => {
  it('aceita o cadastro mínimo e normaliza o e-mail', () => {
    const r = CadastroSchema.safeParse(base);
    expect(r.success).toBe(true);
    expect(r.success && r.data.email).toBe('ana@example.com');
  });
  it('exige consentimento de contato e a versão vigente do texto', () => {
    expect(CadastroSchema.safeParse({ ...base, consentContact: false }).success).toBe(false);
    expect(CadastroSchema.safeParse({ ...base, consentVersion: 'antiga' }).success).toBe(false);
  });
  it('rejeita robôs (honeypot), e-mail inválido e @ do TikTok com link', () => {
    expect(CadastroSchema.safeParse({ ...base, website: 'spam' }).success).toBe(false);
    expect(CadastroSchema.safeParse({ ...base, email: 'nao-e-email' }).success).toBe(false);
    expect(CadastroSchema.safeParse({ ...base, tiktok: 'https://tiktok.com/@x' }).success).toBe(false);
  });
  it('não tem campos para CPF, endereço, documento ou senha', () => {
    const keys = Object.keys(CadastroSchema.shape).join(' ');
    expect(keys).not.toMatch(/cpf|endereco|address|documento|senha|password|rg\b/i);
  });
});

describe('Participantes · repositório', () => {
  beforeEach(reset);
  it('deduplica pelo e-mail e preserva o status de gestão', async () => {
    const repo = memoryParticipants();
    const a = await repo.upsertFromSignup(up());
    await repo.activate(a.id, { plan: 'Mentoria Rota 360°', cohort: 'Janeiro', startDate: '2027-01-05', endDate: null }, 'Sabrina');
    const b = await repo.upsertFromSignup(up({ email: 'ANA@example.com', tiktok: '@ana' }));
    expect(b).toEqual({ id: a.id, created: false });
    const p = (await repo.get(a.id))!;
    expect(p.status).toBe('cliente_ativo');
    expect(p.tiktok).toBe('@ana');
    expect((await repo.list()).length).toBe(1);
  });
  it('quem “não seguiu” e volta pedindo mentoria reabre como interessado', async () => {
    const repo = memoryParticipants();
    const a = await repo.upsertFromSignup(up());
    await repo.setStatus(a.id, 'nao_seguiu', 'sem tempo agora', 'Erick');
    await repo.upsertFromSignup(up({ interest: 'novidades' }));
    expect((await repo.get(a.id))!.status).toBe('nao_seguiu');
    await repo.upsertFromSignup(up({ interest: 'mentoria' }));
    expect((await repo.get(a.id))!.status).toBe('interessado');
  });
  it('registra histórico de cadastro, status e ativação', async () => {
    const repo = memoryParticipants();
    const a = await repo.upsertFromSignup(up());
    await repo.activate(a.id, { plan: 'Mentoria', cohort: null, startDate: '2027-01-05', endDate: null }, 'Erick');
    const kinds = (await repo.listActivities(a.id)).map((x) => x.kind);
    expect(kinds).toEqual(['ativacao', 'cadastro']);
  });
  it('exclusão apaga cadastro e histórico', async () => {
    const repo = memoryParticipants();
    const a = await repo.upsertFromSignup(up());
    await repo.remove(a.id);
    expect(await repo.get(a.id)).toBeNull();
    expect(await repo.listActivities(a.id)).toEqual([]);
  });
  it('resumo e filtros do painel', async () => {
    const repo = memoryParticipants();
    const a = await repo.upsertFromSignup(up());
    await repo.upsertFromSignup(up({ email: 'bia@example.com', name: 'Bia' }));
    await repo.activate(a.id, { plan: 'Mentoria', cohort: 'Janeiro', startDate: '2027-01-05', endDate: null }, 'Sabrina');
    const all = await repo.list();
    const s = summarize(all);
    expect(s).toMatchObject({ total: 2, activeClients: 1, newLast7: 2 });
    expect(s.byStatus.interessado).toBe(1);
    expect(filterParticipants(all, { q: 'janeiro' }).map((p) => p.name)).toEqual(['Ana']);
    expect(filterParticipants(all, { status: 'interessado' }).map((p) => p.name)).toEqual(['Bia']);
  });
});

describe('Participantes · regras de gestão', () => {
  it('ativação exige plano e data de início; término não pode ser antes do início', () => {
    expect(ActivateSchema.safeParse({ id: 'x', plan: '', startDate: '2027-01-05' }).success).toBe(false);
    expect(ActivateSchema.safeParse({ id: 'x', plan: 'Mentoria', startDate: '' }).success).toBe(false);
    expect(ActivateSchema.safeParse({ id: 'x', plan: 'Mentoria', startDate: '2027-01-05', endDate: '2026-12-01' }).success).toBe(false);
    expect(ActivateSchema.safeParse({ id: 'x', plan: 'Mentoria', startDate: '2027-01-05' }).success).toBe(true);
  });
  it('pausar, encerrar ou “não seguiu” exigem motivo; cliente ativo só pela ativação', () => {
    expect(StatusSchema.safeParse({ id: 'x', status: 'encerrado' }).success).toBe(false);
    expect(StatusSchema.safeParse({ id: 'x', status: 'encerrado', reason: 'concluiu a mentoria' }).success).toBe(true);
    expect(StatusSchema.safeParse({ id: 'x', status: 'cliente_ativo' }).success).toBe(false);
    expect(StatusSchema.safeParse({ id: 'x', status: 'em_contato' }).success).toBe(true);
  });
});

describe('Acesso restrito a Erick e Sabrina', () => {
  const list = ['erick@exemplo.com', 'sabrina@exemplo.com'];
  it('só e-mails da lista entram (sem diferença de maiúsculas)', () => {
    expect(emailAllowed('Sabrina@Exemplo.com', list, true)).toBe(true);
    expect(emailAllowed('mentor@exemplo.com', list, true)).toBe(false);
    expect(emailAllowed(null, list, true)).toBe(false);
  });
  it('em produção, sem lista configurada, ninguém entra', () => {
    expect(emailAllowed('erick@exemplo.com', [], true)).toBe(false);
  });
  it('nome curto para o histórico', () => { expect(nameFromEmail('sabrina.marques@x.com')).toBe('Sabrina'); });

  beforeEach(() => { reset(); staff.current = null; });
  it('sem login de administrador, nenhuma ação funciona', async () => {
    const repo = memoryParticipants();
    const a = await repo.upsertFromSignup(up());
    expect(await actions.activateParticipant({ id: a.id, plan: 'M', startDate: '2027-01-05' })).toEqual({ ok: false, error: 'não autorizado' });
    expect(await actions.setParticipantStatus({ id: a.id, status: 'em_contato' })).toEqual({ ok: false, error: 'não autorizado' });
    expect(await actions.deleteParticipant(a.id, 'EXCLUIR')).toEqual({ ok: false, error: 'não autorizado' });
    staff.current = { id: 'm', role: 'mentor', name: 'Mentor' };
    expect((await actions.activateParticipant({ id: a.id, plan: 'Mentoria', startDate: '2027-01-05' })).ok).toBe(false);
    expect((await repo.get(a.id))!.status).toBe('interessado');
  });
  it('administrador ativa e registra quem fez', async () => {
    const repo = memoryParticipants();
    const a = await repo.upsertFromSignup(up());
    staff.current = { id: 's', role: 'admin', name: 'Sabrina' };
    expect(await actions.activateParticipant({ id: a.id, plan: 'Mentoria Rota 360°', startDate: '2027-01-05' })).toEqual({ ok: true });
    expect((await repo.get(a.id))!).toMatchObject({ status: 'cliente_ativo', activatedBy: 'Sabrina' });
    expect((await actions.deleteParticipant(a.id, 'sim')).ok).toBe(false);
    expect(await actions.deleteParticipant(a.id, 'EXCLUIR')).toEqual({ ok: true });
  });
});

describe('Migração 0003', () => {
  const sql = readFileSync('supabase/migrations/0003_rota360_participantes.sql', 'utf8');
  it('é somente aditiva, com RLS e acesso só de administrador', () => {
    expect(sql).not.toMatch(/\b(drop\s+table|drop\s+column|rename|truncate|delete\s+from)\b/i);
    expect(sql).toMatch(/participants enable row level security/);
    expect(sql).toMatch(/participant_activities enable row level security/);
    expect(sql).toMatch(/is_staff\('admin'\)/);
    expect(sql).not.toMatch(/to anon/);
  });
});
