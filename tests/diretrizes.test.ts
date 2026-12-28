import { describe, expect, it } from 'vitest';
import { describeDiff, diffText, runRadar } from '../src/lib/radar/check';
import { memoryRepo } from '../src/lib/data/memory';

const base = 'Diretrizes da Comunidade. Criadores devem ter pelo menos 18 anos para fazer LIVE com presentes. Conteúdo comercial precisa ser identificado com o rótulo apropriado. Atualizado há 2 dias por 1234 pessoas.';

describe('Central de Diretrizes', () => {
  it('ignora mudanças só de números e datas', () => {
    const d = diffText(base, base.replace('há 2 dias por 1234', 'há 5 dias por 9876'));
    expect(d.significant).toBe(false);
  });
  it('detecta regra nova e mostra o que entrou e saiu', () => {
    const novo = base.replace('Conteúdo comercial precisa ser identificado com o rótulo apropriado.', 'Conteúdo comercial precisa ser identificado com o rótulo apropriado e não pode usar IA para simular depoimentos de clientes.');
    const d = diffText(base, novo);
    expect(d.significant).toBe(true);
    const txt = describeDiff(d);
    expect(txt).toContain('ENTROU'); expect(txt).toContain('simular depoimentos'); expect(txt).toContain('SAIU');
  });
  it('fluxo: primeira leitura vira referência e mudança real gera evento com o diff', async () => {
    const repo = memoryRepo();
    let page = '<html><body><p>' + base + '</p>' + ' Texto institucional do TikTok sobre segurança e transparência para todos.'.repeat(20) + '</body></html>';
    const fetchImpl = (async () => new Response(page, { status: 200 })) as unknown as typeof fetch;
    await runRadar(repo, { fetchImpl, delayMs: 0, only: ['ref-01'] });
    let r = await runRadar(repo, { fetchImpl, delayMs: 0, only: ['ref-01'] });
    expect(r.changed).toEqual([]);
    page = page.replace('18 anos', '18 anos e ter 1.000 seguidores. A partir de agora LIVE com presentes exige verificação de identidade em duas etapas');
    r = await runRadar(repo, { fetchImpl, delayMs: 0, only: ['ref-01'], summarize: async () => 'Resumo de teste' });
    expect(r.changed).toEqual(['ref-01']); expect(r.changedTitles[0]).toMatch(/Diretrizes/);
    const { events } = await repo.listRadar();
    const ev = events.find((e) => e.kind === 'changed')!;
    expect(ev.changeDetected).toContain('verificação de identidade');
    expect(ev.summary).toMatch(/^\[Rascunho da IA/);
  });
});
