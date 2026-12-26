'use client';
import { useState } from 'react';
import { CONSENT_CONTACT_VERSION, type DiagnosticApi } from './api';
import { sourceFromUrl } from '@/lib/analytics/client';

// Sessão Zero: ponte opcional entre a Bússola e a mentoria, mostrada só DEPOIS do diagnóstico completo.
// Mensagem personalizada pela dificuldade. Sem preço, sem urgência, sem vagas limitadas.

export type Need = 'posicionamento' | 'comunicacao_live' | 'shop_preparacao' | 'tecnologia_ia' | 'constancia' | 'outro';
const NEED_FROM_CHALLENGE: Record<string, Need> = {
  nicho: 'posicionamento', posicionamento: 'posicionamento', vergonha: 'comunicacao_live', interacao: 'comunicacao_live', audiencia_live: 'comunicacao_live',
  produtos: 'shop_preparacao', monetizar: 'shop_preparacao', diretrizes: 'shop_preparacao', ia: 'tecnologia_ia', estrutura: 'tecnologia_ia', edicao: 'tecnologia_ia',
  indicadores: 'tecnologia_ia', frequencia: 'constancia',
};
const COPY: Record<Need, { title: string; body: string }> = {
  posicionamento: { title: 'Quer ajuda para fechar seu nicho e posicionamento?', body: 'Na Sessão Zero, a equipe olha seus temas e seu público com você e transforma as hipóteses de nicho em uma promessa clara.' },
  comunicacao_live: { title: 'Quer ganhar segurança para falar e conduzir lives?', body: 'Na Sessão Zero, a Sabrina ajuda a escolher o formato de LIVE que combina com você e a montar a primeira transmissão.' },
  shop_preparacao: { title: 'Quer preparar sua Rota SHOP do jeito certo?', body: 'Na Sessão Zero, a equipe revisa com você elegibilidade, produtos e regras de conteúdo, sem atalhos e sem prometer vendas.' },
  tecnologia_ia: { title: 'Quer apoio com tecnologia, dados e IA?', body: 'Na Sessão Zero, o Erick mostra como usar ferramentas, indicadores e automações permitidas para ganhar tempo com responsabilidade.' },
  constancia: { title: 'Quer um plano que caiba na sua rotina?', body: 'Na Sessão Zero, a equipe ajusta o plano de 7 dias ao seu tempo real para você manter a constância.' },
  outro: { title: 'Quer ajuda para transformar sua rota em uma estratégia personalizada?', body: 'Na Sessão Zero, a equipe revisa seu mapa com você e define os próximos passos.' },
};

export const needFrom = (challenges: string[] | undefined, startRoute: string | null): Need => {
  for (const c of challenges ?? []) if (NEED_FROM_CHALLENGE[c]) return NEED_FROM_CHALLENGE[c];
  return startRoute === 'LIVE' ? 'comunicacao_live' : startRoute === 'SHOP' ? 'shop_preparacao' : startRoute === 'IA' ? 'tecnologia_ia' : 'outro';
};

export function SessaoZero({ api, need }: { api: DiagnosticApi; need: Need }) {
  const c = COPY[need];
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ firstName: '', preferredChannel: 'whatsapp' as 'email' | 'whatsapp', email: '', whatsapp: '', interest: 'consultoria', consent: false, share: false, promo: false, website: '' });
  const [st, setSt] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');
  async function send(ev: React.FormEvent) {
    ev.preventDefault(); setSt('sending');
    const r = await api.sendContact({
      firstName: f.firstName, preferredChannel: f.preferredChannel, email: f.preferredChannel === 'email' ? f.email : '', whatsapp: f.preferredChannel === 'whatsapp' ? f.whatsapp : '',
      interest: f.interest, need, consentContact: true, consentVersion: CONSENT_CONTACT_VERSION, shareDiagnosis: f.share, promoConsent: f.promo, origin: sourceFromUrl(), website: f.website,
    });
    if (r.ok) { setSt('ok'); setF((x) => ({ ...x, firstName: '', email: '', whatsapp: '' })); } else { setSt('err'); setMsg(r.error ?? 'Não foi possível enviar.'); }
  }
  return (
    <section className="card relative overflow-hidden border-sun/50 p-6 sm:p-10" aria-labelledby="sz-title">
      <div className="rings pointer-events-none absolute -bottom-48 -left-48 h-[30rem] w-[30rem] rounded-full" />
      <div className="relative">
        <p className="eyebrow">Sessão Zero · opcional</p>
        <h2 id="sz-title" className="h2 mt-3 max-w-2xl">{c.title}</h2>
        <p className="mt-4 max-w-2xl text-mist/80">{c.body} Seu diagnóstico gratuito continua completo de qualquer jeito. Valores e condições, se houver interesse, são apresentados antes de qualquer contratação.</p>
        {st === 'ok' ? (
          <p className="mt-6 rounded-xl border border-lilac/50 p-4 text-sm" role="status">Pedido recebido. A equipe responde pelo canal escolhido. Você pode apagar seus dados a qualquer momento nesta página.</p>
        ) : !open ? (
          <button className="btn-sun mt-6" onClick={() => setOpen(true)}>Quero conversar com a equipe</button>
        ) : (
          <form onSubmit={send} className="mt-6 grid max-w-xl gap-3">
            <input id="sz-nome" className="field" required minLength={2} maxLength={40} placeholder="Primeiro nome" value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} aria-label="Primeiro nome" />
            <div className="flex gap-2" role="radiogroup" aria-label="Canal preferido">
              {(['whatsapp', 'email'] as const).map((ch) => <button type="button" key={ch} role="radio" aria-checked={f.preferredChannel === ch} onClick={() => setF({ ...f, preferredChannel: ch })} className={`rounded-full border px-4 py-2 text-sm ${f.preferredChannel === ch ? 'border-sun bg-sun/10' : 'border-line'}`}>{ch === 'whatsapp' ? 'WhatsApp' : 'E-mail'}</button>)}
            </div>
            {f.preferredChannel === 'email'
              ? <input id="sz-email" className="field" type="email" required placeholder="seu@email.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} aria-label="E-mail" />
              : <input id="sz-whats" className="field" type="tel" required placeholder="(11) 90000-0000" value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} aria-label="WhatsApp" />}
            <select id="sz-interesse" className="field" value={f.interest} onChange={(e) => setF({ ...f, interest: e.target.value })} aria-label="Interesse">
              <option value="consultoria">Consultoria individual</option><option value="mentoria">Mentoria com acompanhamento</option><option value="ebook">E-book Rota do Criador 360°</option><option value="semana-vitrine">Semana da Vitrine</option><option value="duvida">Só tirar uma dúvida</option>
            </select>
            <input tabIndex={-1} autoComplete="off" className="hidden" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} aria-hidden="true" />
            <label className="flex gap-3 text-sm text-mist/80"><input id="sz-c1" type="checkbox" className="mt-1 h-4 w-4 accent-[#FFD60A]" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} /><span>Autorizo a equipe Rota do Criador 360° a me contatar sobre este pedido pelo canal escolhido. <strong>Obrigatório para enviar.</strong></span></label>
            <label className="flex gap-3 text-sm text-mist/80"><input id="sz-c2" type="checkbox" className="mt-1 h-4 w-4 accent-[#FFD60A]" checked={f.share} onChange={(e) => setF({ ...f, share: e.target.checked })} /><span>Autorizo a equipe a ver meu diagnóstico (rotas, plano e dificuldades) para preparar o atendimento. <em>Opcional.</em></span></label>
            <label className="flex gap-3 text-sm text-mist/80"><input id="sz-c3" type="checkbox" className="mt-1 h-4 w-4 accent-[#FFD60A]" checked={f.promo} onChange={(e) => setF({ ...f, promo: e.target.checked })} /><span>Quero receber novidades e conteúdos da Rota do Criador 360°. <em>Opcional.</em></span></label>
            {st === 'err' && <p role="alert" className="text-sm text-sun">{msg}</p>}
            <button className="btn-sun" disabled={!f.consent || st === 'sending'}>{st === 'sending' ? 'Enviando…' : 'Enviar pedido'}</button>
          </form>
        )}
      </div>
    </section>
  );
}
