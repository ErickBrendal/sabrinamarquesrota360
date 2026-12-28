import { describe, expect, it } from 'vitest';
import { isDue, normalizeHandle, parseImport, prospectSummary, ProspectSchema, sortForWork, type Prospect } from '../src/lib/prospects/types';
import { memoryProspects } from '../src/lib/prospects/repo';

const base = (o: Partial<Prospect>): Prospect => ({ id: o.tiktok ?? 'x', createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z', tiktok: 'x', displayName: null, source: 'tiktok_favoritos', stage: 'novo', temperature: 'morno', owner: null, interest: null, nextContactAt: null, lastContactAt: null, notes: null, lostReason: null, ...o });

describe('carteira de possíveis clientes', () => {
  it('normaliza @, link e maiúsculas', () => {
    expect(normalizeHandle('@Ana.Silva')).toBe('ana.silva');
    expect(normalizeHandle('https://www.tiktok.com/@ana_s?lang=pt')).toBe('ana_s');
    expect(ProspectSchema.safeParse({ tiktok: '@a b' }).success).toBe(false);
  });
  it('importa lista colada em vários formatos, sem duplicar', () => {
    const r = parseImport('@ana | Ana Lima\nBia - @bia_live\nhttps://www.tiktok.com/@carol.shop\n@ANA\nlinha sem perfil válido!!\ndani');
    expect(r).toEqual([{ tiktok: 'ana', displayName: 'Ana Lima' }, { tiktok: 'bia_live', displayName: 'Bia' }, { tiktok: 'carol.shop', displayName: null }, { tiktok: 'dani', displayName: null }]);
  });
  it('resume a carteira e prioriza contatos vencidos e quentes', () => {
    const list = [base({ tiktok: 'a', nextContactAt: '2026-12-20' }), base({ tiktok: 'b', temperature: 'quente' }), base({ tiktok: 'c', stage: 'cliente' }), base({ tiktok: 'd', stage: 'perdido', nextContactAt: '2026-12-01' })];
    const s = prospectSummary(list, '2026-12-28');
    expect(s).toMatchObject({ total: 4, open: 2, due: 1, hot: 1, noNext: 1 });
    expect(isDue(list[3], '2026-12-28')).toBe(false);
    expect(sortForWork(list, '2026-12-28').map((p) => p.tiktok).slice(0, 2)).toEqual(['a', 'b']);
  });
  it('repositório em memória ignora @ repetido na importação', async () => {
    const repo = memoryProspects();
    const r1 = await repo.importMany([{ tiktok: 'zz1', displayName: null }, { tiktok: 'zz2', displayName: 'Z' }], 'tiktok_favoritos');
    const r2 = await repo.importMany([{ tiktok: 'zz2', displayName: null }, { tiktok: 'zz3', displayName: null }], 'tiktok_favoritos');
    expect(r1).toEqual({ added: 2, skipped: 0 }); expect(r2).toEqual({ added: 1, skipped: 1 });
  });
});
