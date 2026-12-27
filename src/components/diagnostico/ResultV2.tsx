'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { ResultRow } from '@/lib/data/types';
import type { EngineResultV2, EligibilityState, ModalityEvalV2 } from '@/lib/rota/v2/types';
import { CAN_START, ELIGIBILITY_LABEL } from '@/lib/rota/v2/types';
import type { Interpretacao } from '@/lib/ai/v2/schema';
import { recommendTrilhas } from '@/lib/academy/trilhas';
import { Compass } from '@/components/shell/Compass';
import { RouteRadar } from './RouteRadar';
import { ShareCard } from './ShareCard';
import { LiveSimulator } from './LiveSimulator';
import { SessaoZero, needFrom } from './SessaoZero';
import type { DiagnosticApi } from './api';

const ELIG_TONE: Record<EligibilityState, string> = {
  sem_requisito: 'border-lilac/60 text-lilac', acesso_declarado: 'border-lilac/60 text-lilac', em_preparacao: 'border-sun/60 text-sun',
  nao_confirmado: 'border-sun/60 text-sun', requer_verificacao: 'border-sun/60 text-sun', indisponivel: 'border-mist/30 text-mist/60',
};
const READY: Record<EngineResultV2['readinessLevel'], string> = { inicial: 'Inicial', em_desenvolvimento: 'Em desenvolvimento', pronto_para_testar: 'Pronto para testar', avancado: 'Avançado' };
const CONF = { alta: 'Confiança alta', media: 'Confiança média', baixa: 'Confiança baixa' };
const NAME: Record<string, string> = { LIVE: 'Rota LIVE', CONTENT: 'Rota CONTENT', GROWTH: 'Rota GROWTH', SHOP: 'Rota SHOP', IA: 'Rota IA', BUSINESS: 'Rota BUSINESS' };

function Meter({ label, value, tone = 'lilac' }: { label: string; value: number | null; tone?: 'lilac' | 'sun' }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-mist/70"><span>{label}</span><span className="font-semibold text-mist">{value ?? '—'}{value !== null && '/100'}</span></div>
      <div className="mt-1 h-2 rounded-full bg-night" role="progressbar" aria-label={label} aria-valuenow={value ?? 0} aria-valuemin={0} aria-valuemax={100}><div className={`h-2 rounded-full ${tone === 'sun' ? 'bg-sun' : 'bg-lilac'}`} style={{ width: `${value ?? 0}%` }} /></div>
    </div>
  );
}

function ModalityCard({ m, why, onSimulate }: { m: ModalityEvalV2; why: string; onSimulate?: () => void }) {
  const d = m.detail;
  return (
    <details className="card group">
      <summary className="cursor-pointer list-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-semibold">{m.name}</h4>
          <span className={`chip ${ELIG_TONE[m.eligibility]}`}>{m.family === 'live' ? ELIGIBILITY_LABEL[m.eligibility] : 'Conteúdo gravado'}</span>
        </div>
        <p className="mt-2 text-sm text-mist/75">{why}</p>
        <p className="mt-2 text-xs text-lilac group-open:hidden">Ver o manual da modalidade ↓</p>
      </summary>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="text-xs font-semibold uppercase tracking-wider text-lilac">Formato sugerido</dt><dd className="mt-1 text-mist/80">{d.format}</dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wider text-lilac">Exemplo de título</dt><dd className="mt-1 text-mist/80">“{d.exampleTitle}”</dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wider text-lilac">Conhecimentos</dt><dd className="mt-1 text-mist/80">{d.knowledge.join(' · ')}</dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wider text-lilac">Recursos mínimos</dt><dd className="mt-1 text-mist/80">{d.resources.join(' · ')}</dd></div>
        <div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-wider text-lilac">Estrutura inicial</dt><dd className="mt-1"><ol className="list-decimal space-y-0.5 pl-5 text-mist/80">{d.structure.map((x) => <li key={x}>{x}</li>)}</ol></dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wider text-lilac">Dificuldades previstas</dt><dd className="mt-1 text-mist/80">{d.difficulties.join(' · ')}</dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wider text-lilac">Indicadores</dt><dd className="mt-1 text-mist/80">{d.indicators.join(' · ')}</dd></div>
        <div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-wider text-lilac">Cuidados de segurança</dt><dd className="mt-1"><ul className="list-disc space-y-0.5 pl-5 text-mist/80">{d.safety.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
        <div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-wider text-lilac">Se o recurso não estiver disponível</dt><dd className="mt-1 text-mist/80">{d.alternative}</dd></div>
      </dl>
      {onSimulate && <button className="btn-ghost mt-4 !py-2" onClick={onSimulate}>Ensaiar no simulador</button>}
    </details>
  );
}

export function ResultV2({ api, onRestart, data, siteUrl }: { api: DiagnosticApi; onRestart: () => void; data: { result: ResultRow; verified: unknown | null }; siteUrl: string }) {
  const e = data.result.engine as EngineResultV2;
  const d = data.result.diagnostico as Interpretacao | null;
  const [more, setMore] = useState(false);
  const [sim, setSim] = useState<ModalityEvalV2 | null>(null);
  const [missionState, setMissionState] = useState<'nova' | 'iniciada' | 'concluida'>('nova');
  const [deleted, setDeleted] = useState(false);
  const [askDel, setAskDel] = useState(false);
  const viewed = useRef(false);
  useEffect(() => {
    if (viewed.current) return; viewed.current = true;
    api.track('result_viewed', { route: e.startNow ?? undefined, methodologyVersion: e.methodologyVersion, fallback: data.result.source === 'fallback' });
  }, [api, e, data.result.source]);
  useEffect(() => { api.rotaViva?.get().then((r) => { const m = r?.missions.find((x) => x.missionId === e.mission?.id); if (m) setMissionState(m.status); }).catch(() => null); }, [api, e.mission?.id]);

  async function del() {
    if (!askDel) { setAskDel(true); return; }
    await api.deleteAll(); setDeleted(true);
  }
  if (deleted) return <div className="card mx-auto max-w-xl p-8 text-center"><h1 className="h2">Dados apagados</h1><p className="mt-3 text-mist/70">Suas respostas, resultado e contato foram excluídos.</p><button className="btn-sun mt-6" onClick={onRestart}>Fazer um novo diagnóstico</button></div>;

  if (e.protectedFlow || !d) {
    return (
      <div className="card mx-auto max-w-2xl p-8">
        <p className="eyebrow">Orientação segura</p>
        <h1 className="h2 mt-3">Vamos começar com cuidado</h1>
        <p className="mt-4 text-mist/80">A Bússola, nesta fase, é para maiores de 18 anos. Lives, presentes, TikTok Shop e monetização são recursos para adultos, por isso não recomendamos esses caminhos agora.</p>
        <ul className="mt-5 space-y-2 text-sm text-mist/80">
          <li>• Converse com seu responsável antes de publicar e combine regras de uso.</li>
          <li>• Mantenha a conta privada e não compartilhe escola, endereço ou rotina.</li>
          <li>• Peça ao responsável para ativar a Sincronização Familiar, ferramenta oficial de supervisão do TikTok.</li>
        </ul>
        <a className="btn-ghost mt-6" href="https://support.tiktok.com/pt_BR/safety-hc" target="_blank" rel="noopener noreferrer">Segurança no TikTok: pais e responsáveis</a>
        <div className="mt-8 border-t border-line pt-6"><button className="text-sm text-mist/60 underline" onClick={del}>{askDel ? 'Confirmar exclusão das respostas' : 'Apagar minhas respostas'}</button></div>
      </div>
    );
  }

  const ev = (id: string | null) => e.routes.find((r) => r.route === id);
  const top = ev(e.topAffinity), start = ev(e.startNow), comp = ev(e.complementary);
  const liveMods = e.modalities.filter((m) => m.family === 'live');
  const why = (id: string) => d.modalidades.find((x) => x.id === id)?.motivo ?? e.modalities.find((x) => x.id === id)?.why.join(' ') ?? '';
  const trilhas = recommendTrilhas(e.startNow, e.complementary, e.topAffinity);
  const need = needFrom(e.challengeIds, e.startNow);
  const mission = d.primeira_missao;

  async function setMission(s: 'iniciada' | 'concluida') {
    setMissionState(s);
    if (api.rotaViva) await api.rotaViva.mission(mission.id, s);
    else api.track(s === 'iniciada' ? 'mission_started' : 'mission_completed', { props: { mission: mission.id } });
  }

  return (
    <div className="space-y-6">
      {/* 1. Momento uau */}
      <section className="card relative overflow-hidden p-6 sm:p-10">
        <div className="rings pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div>
            <p className="eyebrow">Bússola do Criador 360° · seu resultado</p>
            <h1 className="mt-3 text-2xl font-semibold text-mist/80 sm:text-3xl">Existe uma rota que faz sentido para você.</h1>
            <p className="h1 mt-4 text-sun">{top?.name ?? 'Rota CONTENT'}</p>
            <p className="mt-4 text-lg font-medium">{d.direcionamento}</p>
            <p className="mt-3 text-mist/80">{d.rota_maior_afinidade.justificativa}</p>
            <div className="mt-6 grid max-w-md gap-3">
              <Meter label="Afinidade" value={top?.affinity ?? null} tone="sun" />
              <Meter label="Prontidão para executar" value={top?.readiness ?? null} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {top && <span className={`chip ${ELIG_TONE[top.eligibility]}`}>{ELIGIBILITY_LABEL[top.eligibility]}</span>}
              <span className="chip">{CONF[e.confidence]}</span>
              {top?.ebook.score !== null && top?.ebook.score !== undefined && <span className="chip">Bússola do e-book: {top.ebook.score}/12</span>}
            </div>
          </div>
          <RouteRadar routes={e.routes.map((r) => ({ route: r.route, score: r.affinity }))} primary={e.topAffinity} label="afinidade" />
        </div>
      </section>

      {/* 2. Começar agora + complementar */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className={`card ${e.startNow !== e.topAffinity ? 'border-sun/60' : ''}`}>
          <p className="text-xs font-semibold uppercase tracking-wider text-sun">Para começar agora</p>
          <h2 className="mt-2 text-2xl font-bold">{start?.name}</h2>
          <p className="mt-2 text-sm text-mist/80">{d.rota_para_comecar.justificativa}</p>
          <div className="mt-4 grid gap-2"><Meter label="Prontidão" value={start?.readiness ?? null} /></div>
          <p className="mt-3 text-xs text-mist/60">Nível de preparação: {READY[e.readinessLevel]}</p>
        </div>
        <div className="card">
          <p className="text-xs font-semibold uppercase tracking-wider text-lilac">Competência complementar</p>
          <h2 className="mt-2 text-2xl font-bold">{comp?.name ?? '—'}</h2>
          <p className="mt-2 text-sm text-mist/80">{d.competencia_complementar.como_ajuda}</p>
          {e.nearTies.length > 0 && <p className="mt-4 rounded-xl border border-line p-3 text-xs text-mist/70"><strong className="text-mist">Rotas próximas:</strong> {e.nearTies.map((t) => `${NAME[t.route]} (−${t.diff})`).join(', ')}. {e.tieBreak}</p>}
        </div>
      </section>

      {/* 3. Primeira missão */}
      <section className="card border-lilac/60 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="eyebrow">Sua primeira missão</p>
            <h2 className="mt-2 text-2xl font-bold">{mission.titulo}</h2>
            <p className="mt-2 text-mist/80">{mission.por_que}</p>
          </div>
          <span className="chip">{e.mission?.minutes ?? 30} min</span>
        </div>
        <ol className="mt-5 grid gap-2 sm:grid-cols-2">{mission.passos.map((p, i) => <li key={p} className="flex gap-3 rounded-xl border border-line bg-night/50 p-3 text-sm"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sun text-xs font-bold text-night">{i + 1}</span>{p}</li>)}</ol>
        <p className="mt-4 text-sm text-mist/60"><strong className="text-mist/80">Concluída quando:</strong> {mission.concluida_quando}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {missionState === 'nova' && <button className="btn-sun" onClick={() => setMission('iniciada')}>Aceitar missão</button>}
          {missionState === 'iniciada' && <button className="btn-sun" onClick={() => setMission('concluida')}>Marcar como concluída</button>}
          {missionState === 'concluida' && <span className="chip border-sun/60 text-sun">Missão concluída ✓</span>}
          {api.rotaViva && <Link className="btn-ghost" href="/minha-rota">Acompanhar na Rota Viva</Link>}
        </div>
      </section>

      {/* 4. Cartão compartilhável */}
      <section className="card p-6 sm:p-8">
        <ShareCard routeName={top?.name ?? 'Rota CONTENT'} routeId={e.topAffinity ?? 'CONTENT'} missionId={e.mission?.id ?? null} siteUrl={siteUrl}
          onShared={(fmt, how) => api.track('result_shared', { route: e.topAffinity ?? undefined, props: { format: fmt, cta: how } })} />
      </section>

      {!more && (
        <div className="text-center"><button className="btn-ghost" onClick={() => setMore(true)}>Ver o mapa completo: rotas, nichos, lives, plano e trilhas ↓</button></div>
      )}

      {more && (
        <>
          <section className="card">
            <h2 className="text-xl font-semibold">Mapa das seis rotas</h2>
            <p className="mt-1 text-sm text-mist/60">Afinidade = combina com você. Prontidão = dá para executar agora. Acesso = se o recurso existe para a conta (declarado, nunca confirmado por nós).</p>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="text-xs uppercase text-mist/50"><tr><th className="py-2">Rota</th><th>Afinidade</th><th>Prontidão</th><th>Bússola e-book</th><th>Acesso</th></tr></thead>
                <tbody>{e.routes.map((r) => (
                  <tr key={r.route} className="border-t border-line/60">
                    <td className="py-3 font-semibold">{r.name}{r.route === e.topAffinity && <span className="ml-2 text-sun">★</span>}</td>
                    <td><div className="flex items-center gap-2"><div className="h-2 w-20 rounded-full bg-night"><div className="h-2 rounded-full bg-sun" style={{ width: `${r.affinity ?? 0}%` }} /></div>{r.affinity ?? '—'}</div></td>
                    <td><div className="flex items-center gap-2"><div className="h-2 w-20 rounded-full bg-night"><div className="h-2 rounded-full bg-lilac" style={{ width: `${r.readiness ?? 0}%` }} /></div>{r.readiness ?? '—'}</div></td>
                    <td>{r.ebook.score !== null ? `${r.ebook.score}/12 · ${r.ebook.band}` : `${r.ebook.answered}/3 itens`}</td>
                    <td><span className={`chip ${ELIG_TONE[r.eligibility]}`}>{ELIGIBILITY_LABEL[r.eligibility]}</span></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Nichos candidatos <span className="text-sm font-normal text-mist/50">(hipóteses para testar)</span></h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {d.nichos_candidatos.map((n) => (
                <div key={n.nome} className="card"><h3 className="font-semibold text-sun">{n.nome}</h3>
                  <dl className="mt-3 space-y-1 text-sm text-mist/75"><div><dt className="inline text-mist/50">Público: </dt><dd className="inline">{n.publico}</dd></div><div><dt className="inline text-mist/50">Problema: </dt><dd className="inline">{n.problema}</dd></div><div><dt className="inline text-mist/50">Formato: </dt><dd className="inline">{n.formato}</dd></div><div><dt className="inline text-mist/50">Viabilidade: </dt><dd className="inline">{n.viabilidade}</dd></div></dl>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-xl border border-line p-4 text-sm"><strong>Proposta de posicionamento:</strong> <span className="text-mist/80">{d.posicionamento}</span></p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Modalidades compatíveis</h2>
            {!e.liveSuitableNow && liveMods.length > 0 && <p className="mt-2 text-sm text-sun">LIVE ainda depende de acesso ou confirmação: use as alternativas indicadas enquanto se prepara.</p>}
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {e.modalities.map((m) => <ModalityCard key={m.id} m={m} why={why(m.id)} onSimulate={m.family === 'live' ? () => setSim(m) : undefined} />)}
            </div>
            {(sim || (liveMods[0] && CAN_START.includes(liveMods[0].eligibility))) && (
              <div className="card mt-4">{<LiveSimulator modality={sim ?? liveMods[0]} onRehearsed={() => api.track('mission_completed', { props: { mission: 'ensaio_live' } })} />}</div>
            )}
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="card"><h2 className="text-lg font-semibold">Ideias de vídeos</h2><ul className="mt-3 space-y-2 text-sm text-mist/80">{d.ideias_videos.map((x) => <li key={x}>▸ {x}</li>)}</ul></div>
            <div className="card"><h2 className="text-lg font-semibold">Indicadores para acompanhar</h2><ul className="mt-3 space-y-2 text-sm text-mist/80">{d.indicadores.map((x) => <li key={x}>▸ {x}</li>)}</ul></div>
          </section>

          <section className="card">
            <h2 className="text-xl font-semibold">Plano de 7 dias</h2>
            <ol className="mt-5 grid gap-3 md:grid-cols-7">{d.plano_sete_dias.map((p) => <li key={p.dia} className="rounded-xl border border-line bg-night/50 p-4"><p className="text-xs font-bold text-sun">DIA {p.dia}</p><p className="mt-1 text-sm font-semibold">{p.titulo}</p><p className="mt-2 text-xs text-mist/70">{p.acao}</p></li>)}</ol>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Trilhas recomendadas na ROTA Academy</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">{trilhas.map((t) => <Link key={t.id} href={`/academy#${t.id}`} className="card block transition hover:border-lilac"><p className="text-xs font-semibold uppercase tracking-wider text-lilac">{t.rota === 'BASE' ? 'Base' : NAME[t.rota]} · etapa {t.etapa}</p><h3 className="mt-1 font-semibold">{t.titulo}</h3><p className="mt-2 text-sm text-mist/70">{t.aulas.length} aulas · e-book p. {t.aulas.map((a) => a.paginas).join(', ')}</p></Link>)}</div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            {d.restricoes.length > 0 && <div className="card"><h2 className="text-lg font-semibold">Restrições e acessos</h2><ul className="mt-3 space-y-2 text-sm text-mist/75">{d.restricoes.map((x) => <li key={x}>• {x}</li>)}</ul></div>}
            <div className="card"><h2 className="text-lg font-semibold">Fatos e hipóteses</h2>
              <p className="mt-3 text-xs font-semibold uppercase text-lilac">O que você declarou</p><ul className="mt-1 space-y-1 text-sm text-mist/75">{d.fatos_x_hipoteses.fatos.map((x) => <li key={x}>• {x}</li>)}</ul>
              <p className="mt-3 text-xs font-semibold uppercase text-sun">O que precisa ser testado</p><ul className="mt-1 space-y-1 text-sm text-mist/75">{d.fatos_x_hipoteses.hipoteses.map((x) => <li key={x}>• {x}</li>)}</ul>
            </div>
          </section>

          {e.pendingQuestions.length > 0 && <section className="card"><h2 className="text-lg font-semibold">Para deixar o mapa mais preciso</h2><ul className="mt-3 space-y-2 text-sm text-mist/75">{e.pendingQuestions.map((x) => <li key={x}>• {x}</li>)}</ul></section>}

          <details className="card">
            <summary className="cursor-pointer text-lg font-semibold">Como este resultado foi calculado</summary>
            <div className="mt-4 grid gap-4 text-sm md:grid-cols-2">
              <div><p className="font-semibold text-sun">Resultado determinístico (regras oficiais)</p><p className="mt-1 text-mist/70">Afinidade, prontidão, acesso, rota para começar, modalidades e missão vêm da metodologia ROTA {e.methodologyVersion}. A mesma resposta gera sempre o mesmo resultado.</p></div>
              <div><p className="font-semibold text-lilac">Interpretação</p><p className="mt-1 text-mist/70">{data.result.source === 'ia' ? `Textos escritos pelo agente ROTA Intelligence (${data.result.agentVersion}) e validados contra as regras: ele não pode mudar nenhum número.` : 'Textos gerados automaticamente a partir das regras (a IA estava indisponível ou desativada).'}</p></div>
            </div>
            <ul className="mt-4 space-y-2 text-sm">{e.evidence.map((x, i) => <li key={i} className="border-b border-line/50 pb-2"><span className="text-mist/60">{x.question}</span><br />{x.answer}<span className="text-lilac"> → {x.supports}</span></li>)}</ul>
          </details>

          {d.referencias.length > 0 && <section className="card"><h2 className="text-lg font-semibold">Referências oficiais consultadas</h2><ul className="mt-3 space-y-1 text-sm">{d.referencias.map((f) => <li key={f.id}>{/^https:\/\//.test(f.url) ? <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-lilac underline">{f.titulo}</a> : f.titulo}</li>)}</ul></section>}
        </>
      )}

      <p className="rounded-xl border border-line p-4 text-xs text-mist/60">{d.aviso}</p>

      <SessaoZero api={api} need={need} />
      <p className="text-center text-sm text-mist/70">Quer entrar para a mentoria? <a href={api.mode === 'demo' ? '#cadastro' : '/cadastro'} className="text-sun underline">Faça seu cadastro de participante</a> e vincule este resultado.</p>

      <div className="flex flex-wrap gap-4 pt-2 text-sm text-mist/60">
        <button className="underline" onClick={onRestart}>Refazer diagnóstico</button>
        <button className="underline" onClick={del}>{askDel ? 'Confirmar: apagar diagnóstico, respostas, missões e contato (não dá para desfazer)' : 'Apagar meus dados'}</button>
        {askDel && <button className="underline" onClick={() => setAskDel(false)}>Cancelar</button>}
        <span className="inline-flex items-center gap-1"><Compass size={16} /> Metodologia {e.methodologyVersion}</span>
      </div>
    </div>
  );
}
