'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import { CONSENT_PEDIDO_VERSION } from '@/lib/consultoria/types';

interface Pix { payload: string; qr: string; recebedor: string; whatsapp?: string | null }
interface Order { code: string; amount: number; status: string; pix: Pix | null }
const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const STATUS: Record<string, string> = { aguardando_pagamento: 'Aguardando pagamento', pago: 'Pagamento confirmado — o e-book será enviado ao seu e-mail', enviado: 'E-book enviado para o seu e-mail', cancelado: 'Pedido cancelado' };

export function EbookCheckout({ price, contactHandles }: { price: number; contactHandles: string }) {
  const [f, setF] = useState({ name: '', email: '', whatsapp: '', website: '' });
  const [consent, setConsent] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [copied, setCopied] = useState(false);

  useEffect(() => { try { const s = localStorage.getItem('rota-ebook-pedido'); if (s) refresh(s); } catch { /* sem armazenamento */ } }, []);
  async function refresh(code: string) {
    const r = await fetch(`/api/ebook/pedido?codigo=${encodeURIComponent(code)}`); if (r.ok) setOrder(await r.json());
  }
  async function create(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    const r = await fetch('/api/ebook/pedido', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...f, consent, consentVersion: CONSENT_PEDIDO_VERSION }) });
    const j = await r.json().catch(() => ({})); setBusy(false);
    if (!r.ok) { setErr(j.error ?? 'Não foi possível criar o pedido.'); return; }
    setOrder(j); try { localStorage.setItem('rota-ebook-pedido', j.code); } catch { /* ok */ }
  }

  if (order) return (
    <div className="card" aria-live="polite">
      <p className="eyebrow">Pedido {order.code}</p>
      <h3 className="mt-2 text-2xl font-bold">{order.status === 'aguardando_pagamento' ? `Pague ${brl(order.amount)} no Pix` : STATUS[order.status]}</h3>
      {order.status === 'aguardando_pagamento' && (order.pix ? (
        <>
          <div className="mt-5 grid items-center gap-5 sm:grid-cols-[180px_1fr]">
            <img src={order.pix.qr} alt="QR Code Pix do pedido" className="mx-auto w-44 rounded-xl bg-white p-2" />
            <div className="text-sm">
              <p className="text-mist/70">Abra o app do seu banco, escolha <b>Pix › Pagar com QR Code</b> ou <b>Pix Copia e Cola</b>.</p>
              <p className="mt-2 text-mist/70">Recebedor: <b className="text-mist">{order.pix.recebedor}</b> · Valor: <b className="text-mist">{brl(order.amount)}</b></p>
              <button className="btn-sun mt-4 w-full justify-center" onClick={async () => { await navigator.clipboard.writeText(order.pix!.payload); setCopied(true); setTimeout(() => setCopied(false), 2500); }}>{copied ? 'Código copiado ✓' : 'Copiar código Pix'}</button>
            </div>
          </div>
          <p className="mt-5 rounded-xl border border-line bg-night/60 p-3 text-xs text-mist/70">Depois de pagar, a equipe confirma o Pix e envia o PDF para <b>o e-mail informado</b>. Guarde o código <b>{order.code}</b>. Dúvidas: chame no chat do TikTok {contactHandles}.</p>
          {order.pix.whatsapp && (
            <a className="btn-ghost mt-3 w-full justify-center" target="_blank" rel="noopener noreferrer"
              href={`https://wa.me/${order.pix.whatsapp}?text=${encodeURIComponent(`Olá! Paguei o e-book Semana da Vitrine (${brl(order.amount)}). Pedido ${order.code}. Segue o comprovante:`)}`}>
              Enviar comprovante no WhatsApp
            </a>
          )}
          <button className="mt-3 text-sm text-lilac underline" onClick={() => refresh(order.code)}>Já paguei — atualizar status</button>
        </>
      ) : (
        <p className="mt-4 text-sm text-mist/75">O pagamento por Pix está sendo configurado. Seu pedido <b>{order.code}</b> foi registrado: chame no chat do TikTok {contactHandles} com esse código para concluir.</p>
      ))}
      <button className="mt-6 block text-xs text-mist/50 underline" onClick={() => { setOrder(null); try { localStorage.removeItem('rota-ebook-pedido'); } catch { /* ok */ } }}>Fazer outro pedido</button>
    </div>
  );

  return (
    <form onSubmit={create} className="card grid gap-4" noValidate>
      <div className="flex items-baseline justify-between"><h3 className="text-xl font-bold">Garanta o seu</h3><p className="text-3xl font-extrabold text-sun">{brl(price)}</p></div>
      <p className="-mt-2 text-xs text-mist/60">Pagamento único no Pix · PDF enviado para o seu e-mail após a confirmação</p>
      <label className="grid gap-1 text-sm"><span>Nome *</span><input className="field" autoComplete="name" maxLength={80} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label className="grid gap-1 text-sm"><span>E-mail para receber o PDF *</span><input className="field" type="email" inputMode="email" autoComplete="email" maxLength={120} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label className="grid gap-1 text-sm"><span>WhatsApp (opcional)</span><input className="field" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} /></label>
      <input tabIndex={-1} aria-hidden className="hidden" autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
      <label className="flex gap-3 text-xs text-mist/80"><input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#FFD60A]" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Autorizo o uso destes dados para registrar o pedido e enviar o e-book. Li a <a className="underline" href="/privacidade">política de privacidade</a>.</span></label>
      {err && <p role="alert" className="text-sm text-sun">{err}</p>}
      <button className="btn-sun justify-center !py-4" disabled={busy}>{busy ? 'Gerando Pix…' : `Comprar por ${brl(price)} no Pix`}</button>
      <p className="text-center text-[11px] text-mist/50">Material independente, sem vínculo ou endosso do TikTok. Não inclui mentoria. Não há garantia de seguidores, receita ou acesso a recursos.</p>
    </form>
  );
}
