'use client';
import { useState } from 'react';
import type { ResultRow } from '@/lib/data/types';
import type { EngineResult } from '@/lib/rota/types';
import type { Diagnostico } from '@/lib/ai/schema';
import type { Eligibility } from '@/lib/rota/types';
import { Compass } from '@/components/shell/Compass';
import { RouteRadar } from './RouteRadar';
import { CONSENT_CONTACT_VERSION, type DiagnosticApi } from './api';

const ELIG: Record<Eligibility, { t: string; c: string }> = {
  disponivel: { t: 'Disponível', c: 'border-lilac/60 text-lilac' },
  depende_de_acesso: { t: 'Depende de acesso', c: 'border-sun/60 text-sun' },
  nao_recomendado_agora: { t: 'Não recomendado agora', c: 'border-mist/30 text-mist/60' },
  desconhecida: { t: 'A confirmar', c: 'border-mist/30 text-mist/60' },
};
const CONF = { alta: 'Confiança alta', media: 'Confiança média', baixa: 'Confiança baixa' };
const READY = { inicial: 'Inicial', em_desenvolvimento: 'Em desenvolvimento', pronto_para_testar: 'Pronto para testar', avancado: 'Avançado' };

/** Resultado da metodologia v1 (diagnósticos emitidos antes da v2): preservado sem recálculo. */
export function ResultV1({ api, onRestart, data: initial }: { api: DiagnosticApi; onRestart: () => void; data: { result: ResultRow; verified: unknown | null } }) {
  const [data, setData] = useState<{ result: ResultRow; verified: unknown | null } | null>(initial);
  const [deleting, setDeleting] = useState(false);
  const [askDel, setAskDel] = useState(false);

  if (data === null) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <Compass size={48} className="mx-auto" />
        <h1 className="h2 mt-4">Nenhum diagnóstico neste navegador</h1>
        <p className="mt-3 text-mist/70">Faça a Bússola do Criador 360° para ver o seu mapa.</p>
        <button className="btn-sun mt-6" onClick={onRestart}>Fazer diagnóstico</button>
      </div>
    );
  }
  const { result } = data;
  const e = result.engine as EngineResult;
  const d = result.diagnostico as Diagnostico | null;

  async function del() {
    if (!askDel) { setAskDel(true); return; }
    setDeleting(true); await api.deleteAll(); setData(null); setDeleting(false);
  }

  if (e.protectedFlow || !d) {
    return (
      <div className="card mx-auto max-w-2xl p-8">
        <p className="eyebrow">Orientação segura</p>
        <h1 className="h2 mt-3">Vamos começar com cuidado</h1>
        <p className="mt-4 text-mist/80">Lives, presentes e TikTok Shop são recursos para adultos, por isso não recomendamos esses caminhos agora. Você pode aprender a criar vídeos com segurança, sempre com apoio de um responsável.</p>
        <ul className="mt-5 space-y-2 text-sm text-mist/80">
          <li>• Converse com seu responsável antes de publicar e combine regras de uso.</li>
          <li>• Mantenha a conta privada e não compartilhe escola, endereço ou rotina.</li>
          <li>• Peça ao responsável para ativar a Sincronização Familiar, ferramenta oficial de supervisão do TikTok.</li>
        </ul>
        <a className="btn-ghost mt-6" href="https://support.tiktok.com/pt_BR/safety-hc" target="_blank" rel="noopener noreferrer">Segurança no TikTok: pais e responsáveis</a>
        <div className="mt-8 border-t border-line pt-6"><button className="text-sm text-mist/60 underline" onClick={del} disabled={deleting}>{askDel ? 'Confirmar exclusão das respostas' : 'Apagar minhas respostas'}</button></div>
      </div>
    );
  }

  const prim = e.primary!; const sec = e.secondary;
  return (
    <div className="space-y-6">
      <section className="card relative overflow-hidden p-6 sm:p-10">
        <div className="rings pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow">Seu mapa · Bússola do Criador 360°</p>
            <h1 className="h1 mt-3">{prim.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sun px-3 py-1 text-sm font-bold text-night">{prim.score}/100</span>
              <span className="chip">{prim.bandLabel}</span>
              <span className={`chip ${ELIG[prim.eligibility].c}`}>{ELIG[prim.eligibility].t}</span>
              <span className="chip">{CONF[e.confidence]}</span>
              <span className="chip">Preparação: {READY[e.readiness]}</span>
            </div>
            <p className="mt-5 text-mist/80">{d.rota_principal.justificativa}</p>
            {sec && <p className="mt-4 text-sm text-mist/70"><strong className="text-lilac">Rota complementar: {sec.name} ({sec.score}).</strong> {d.rota_complementar.como_fortalece}</p>}
          </div>
          <RouteRadar routes={e.routes.map((r) => ({ route: r.route, score: r.score }))} primary={prim.route} />
        </div>
      </section>

      <section className="card"><h2 className="text-xl font-semibold">Seu perfil</h2><p className="mt-3 text-mist/80">{d.resumo_perfil}</p><p className="mt-3 text-sm text-mist/60"><strong className="text-mist/80">Público inicial:</strong> {d.publico_inicial}</p></section>

      <section className="card">
        <h2 className="text-xl font-semibold">As seis rotas</h2>
        <div className="mt-5 space-y-3">
          {e.routes.map((r) => (
            <div key={r.route}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><span className="font-semibold">{r.name}</span><span className="flex items-center gap-2"><span className={`chip ${ELIG[r.eligibility].c}`}>{ELIG[r.eligibility].t}</span><span className="w-10 text-right font-bold">{r.score}</span></span></div>
              <div className="mt-1 h-2 rounded-full bg-night"><div className={`h-2 rounded-full ${r.route === prim.route ? 'bg-sun' : 'bg-lilac/70'}`} style={{ width: `${r.score}%` }} /></div>
              {r.eligibilityNotes.length > 0 && <p className="mt-1 text-xs text-mist/50">{r.eligibilityNotes.join(' ')}</p>}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Nichos sugeridos</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {d.nichos_recomendados.map((n) => <div key={n.nome} className="card"><h3 className="font-semibold text-sun">{n.nome}</h3><p className="mt-2 text-sm text-mist/75">{n.justificativa}</p><p className="mt-3 text-xs text-mist/55">Público: {n.publico_inicial}</p></div>)}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="text-xl font-semibold">Modalidades mais coerentes</h2>
          <ul className="mt-4 space-y-3">
            {d.modalidades_recomendadas.map((x) => <li key={x.modalidade}><div className="flex items-center justify-between gap-2"><span className="font-semibold">{x.modalidade}</span><span className={`chip ${ELIG[x.elegibilidade].c}`}>{ELIG[x.elegibilidade].t}</span></div><p className="mt-1 text-sm text-mist/70">{x.motivo}</p></li>)}
          </ul>
        </div>
        <div className={`card ${d.melhor_live.live_adequada_agora ? 'border-sun/50' : ''}`}>
          <h2 className="text-xl font-semibold">{d.melhor_live.live_adequada_agora ? `Sua melhor live: ${d.melhor_live.modalidade}` : 'Live: ainda não é o momento'}</h2>
          <p className="mt-3 text-sm text-mist/80">{d.melhor_live.motivo}</p>
          {d.melhor_live.live_adequada_agora && <><p className="mt-3 text-sm"><strong>Formato:</strong> <span className="text-mist/75">{d.melhor_live.formato}</span></p><p className="mt-2 text-sm"><strong>Dinâmica:</strong> <span className="text-mist/75">{d.melhor_live.dinamica}</span></p></>}
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-lilac">Preparação</p>
          <ul className="mt-2 space-y-1 text-sm text-mist/75">{d.melhor_live.preparacao.map((p) => <li key={p}>• {p}</li>)}</ul>
          <p className="mt-4 text-sm text-mist/60"><strong className="text-mist/80">Alternativa:</strong> {d.melhor_live.alternativa}</p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card"><h2 className="text-lg font-semibold">Pontos fortes</h2><ul className="mt-3 space-y-2 text-sm text-mist/80">{d.pontos_fortes.map((x) => <li key={x} className="flex gap-2"><span className="text-sun">★</span>{x}</li>)}</ul></div>
        <div className="card"><h2 className="text-lg font-semibold">Para desenvolver</h2><ul className="mt-3 space-y-2 text-sm text-mist/80">{d.pontos_desenvolvimento.map((x) => <li key={x} className="flex gap-2"><span className="text-lilac">→</span>{x}</li>)}</ul></div>
      </section>

      <section className="card">
        <h2 className="text-xl font-semibold">Seu plano de 7 dias</h2>
        <ol className="mt-5 grid gap-3 md:grid-cols-7">
          {d.plano_sete_dias.map((p) => <li key={p.dia} className="rounded-xl border border-line bg-night/50 p-4"><p className="text-xs font-bold text-sun">DIA {p.dia}</p><p className="mt-1 text-sm font-semibold">{p.titulo}</p><p className="mt-2 text-xs text-mist/70">{p.acao}</p></li>)}
        </ol>
      </section>

      {(d.restricoes_elegibilidade.length > 0 || d.perguntas_pendentes.length > 0) && (
        <section className="grid gap-4 md:grid-cols-2">
          {d.restricoes_elegibilidade.length > 0 && <div className="card"><h2 className="text-lg font-semibold">Atenção</h2><ul className="mt-3 space-y-2 text-sm text-mist/75">{d.restricoes_elegibilidade.map((x) => <li key={x}>• {x}</li>)}</ul></div>}
          {d.perguntas_pendentes.length > 0 && <div className="card"><h2 className="text-lg font-semibold">Para deixar o mapa mais preciso</h2><ul className="mt-3 space-y-2 text-sm text-mist/75">{d.perguntas_pendentes.map((x) => <li key={x}>• {x}</li>)}</ul></div>}
        </section>
      )}

      <details className="card">
        <summary className="cursor-pointer text-lg font-semibold">Por que chegamos a esse resultado</summary>
        <ul className="mt-4 space-y-3 text-sm">{d.evidencias_respostas.map((x, i) => <li key={i} className="border-b border-line/50 pb-3"><span className="text-mist/60">{x.pergunta}</span><br /><span>{x.resposta}</span><span className="text-lilac"> → {x.sustenta}</span></li>)}</ul>
        <p className="mt-4 text-xs text-mist/50">Metodologia {result.methodologyVersion} · {result.source === 'ia' ? `explicação gerada por IA e validada (${result.agentVersion})` : 'explicação automática a partir das regras da metodologia'} · dados declarados, não verificados.</p>
      </details>

      <VerifiedPanel api={api} verified={data.verified} />

      {d.fontes_consultadas.length > 0 && (
        <section className="card"><h2 className="text-lg font-semibold">Fontes consultadas</h2><ul className="mt-3 space-y-1 text-sm">{d.fontes_consultadas.map((f) => <li key={f.id}>{/^https:\/\//.test(f.url) ? <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-lilac underline">{f.titulo}</a> : <span className="text-mist/70">{f.titulo} <span className="text-xs text-mist/50">(Metodologia ROTA)</span></span>}</li>)}</ul></section>
      )}

      <p className="rounded-xl border border-line p-4 text-xs text-mist/60">{d.aviso_diagnostico_preliminar}</p>

      <MentorshipCta api={api} primaryName={prim.name} />

      <div className="flex flex-wrap gap-4 pt-2 text-sm text-mist/60">
        <button className="underline" onClick={onRestart}>Refazer diagnóstico</button>
        <button className="underline" onClick={del} disabled={deleting}>{askDel ? 'Confirmar: apagar diagnóstico, respostas e contato (não dá para desfazer)' : 'Apagar meus dados'}</button>
        {askDel && <button className="underline" onClick={() => setAskDel(false)}>Cancelar</button>}
      </div>
    </div>
  );
}

function VerifiedPanel({ api, verified }: { api: DiagnosticApi; verified: unknown | null }) {
  const v = verified as { follower_count?: number; likes_count?: number; video_count?: number; recent_videos?: { view_count?: number }[]; fetched_at?: string } | null;
  if (v) {
    const views = (v.recent_videos ?? []).map((x) => x.view_count ?? 0).sort((a, b) => a - b);
    const med = views.length ? views[Math.floor(views.length / 2)] : null;
    return (
      <section className="card border-lilac/60">
        <p className="eyebrow">Dados verificados pelo TikTok</p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[['Seguidores', v.follower_count], ['Curtidas', v.likes_count], ['Vídeos', v.video_count], ['Mediana de views (últimos vídeos)', med]].map(([l, n]) => <div key={l as string}><p className="text-2xl font-bold">{n == null ? '—' : Number(n).toLocaleString('pt-BR')}</p><p className="text-xs text-mist/60">{l}</p></div>)}
        </div>
        <p className="mt-3 text-xs text-mist/50">Autorizado por você via TikTok Login Kit · consultado em {v.fetched_at ? new Date(v.fetched_at).toLocaleDateString('pt-BR') : '—'}. A equipe usa esses números na consultoria.</p>
      </section>
    );
  }
  if (!api.tiktokConnectUrl) return null;
  return (
    <section className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="text-lg font-semibold">Quer um mapa com números reais?</h2><p className="mt-1 text-sm text-mist/70">Conecte sua conta pelo login oficial do TikTok. Você vê o que será compartilhado e pode desconectar quando quiser.</p></div>
      <a className="btn-ghost shrink-0" href={api.tiktokConnectUrl}>Conectar com o TikTok</a>
    </section>
  );
}

function MentorshipCta({ api, primaryName }: { api: DiagnosticApi; primaryName: string }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ firstName: '', preferredChannel: 'whatsapp' as 'email' | 'whatsapp', email: '', whatsapp: '', interest: 'consultoria', consent: false, website: '' });
  const [st, setSt] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');
  async function send(ev: React.FormEvent) {
    ev.preventDefault(); setSt('sending');
    const r = await api.sendContact({ firstName: f.firstName, preferredChannel: f.preferredChannel, email: f.preferredChannel === 'email' ? f.email : '', whatsapp: f.preferredChannel === 'whatsapp' ? f.whatsapp : '', interest: f.interest, consentContact: true, consentVersion: CONSENT_CONTACT_VERSION, website: f.website });
    if (r.ok) setSt('ok'); else { setSt('err'); setMsg(r.error ?? 'Não foi possível enviar.'); }
  }
  return (
    <section className="card relative overflow-hidden border-sun/50 p-6 sm:p-10">
      <div className="rings pointer-events-none absolute -bottom-48 -left-48 h-[30rem] w-[30rem] rounded-full" />
      <div className="relative">
        <p className="eyebrow">Próximo passo (opcional)</p>
        <h2 className="h2 mt-3 max-w-2xl">Quer seguir a {primaryName} com acompanhamento?</h2>
        <p className="mt-4 max-w-2xl text-mist/80">Na consultoria ROTA, Sabrina e Erick revisam este mapa com seus números reais do TikTok Studio, ajustam nicho e formato e montam um plano de 30 dias. É uma conversa sem compromisso: valores e condições são apresentados antes de qualquer contratação.</p>
        {st === 'ok' ? (
          <p className="mt-6 rounded-xl border border-lilac/50 p-4 text-sm">Recebemos seu pedido. A equipe vai responder pelo canal escolhido. Você pode apagar seus dados a qualquer momento nesta página.</p>
        ) : !open ? (
          <button className="btn-sun mt-6" onClick={() => setOpen(true)}>Quero conversar com a equipe</button>
        ) : (
          <form onSubmit={send} className="mt-6 grid max-w-xl gap-3">
            <input className="field" required minLength={2} maxLength={40} placeholder="Primeiro nome" value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} aria-label="Primeiro nome" />
            <div className="flex gap-2" role="radiogroup" aria-label="Canal preferido">
              {(['whatsapp', 'email'] as const).map((c) => <button type="button" key={c} role="radio" aria-checked={f.preferredChannel === c} onClick={() => setF({ ...f, preferredChannel: c })} className={`rounded-full border px-4 py-2 text-sm ${f.preferredChannel === c ? 'border-sun bg-sun/10' : 'border-line'}`}>{c === 'whatsapp' ? 'WhatsApp' : 'E-mail'}</button>)}
            </div>
            {f.preferredChannel === 'email'
              ? <input className="field" type="email" required placeholder="seu@email.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} aria-label="E-mail" />
              : <input className="field" type="tel" required placeholder="(11) 90000-0000" value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} aria-label="WhatsApp" />}
            <select className="field" value={f.interest} onChange={(e) => setF({ ...f, interest: e.target.value })} aria-label="Interesse">
              <option value="consultoria">Consultoria individual</option><option value="mentoria">Mentoria com acompanhamento</option><option value="ebook">E-book Rota do Criador 360°</option><option value="semana-vitrine">Semana da Vitrine</option><option value="duvida">Só tirar uma dúvida</option>
            </select>
            <input tabIndex={-1} autoComplete="off" className="hidden" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} aria-hidden="true" />
            <label className="flex gap-3 text-sm text-mist/80"><input type="checkbox" className="mt-1 h-4 w-4 accent-[#FFD60A]" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} /><span>Autorizo a equipe Rota do Criador 360° a me contatar sobre este diagnóstico pelo canal escolhido. Posso pedir a exclusão quando quiser.</span></label>
            {st === 'err' && <p role="alert" className="text-sm text-sun">{msg}</p>}
            <button className="btn-sun" disabled={!f.consent || st === 'sending'}>{st === 'sending' ? 'Enviando…' : 'Enviar'}</button>
          </form>
        )}
      </div>
    </section>
  );
}
