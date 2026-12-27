import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { getRepo } from '@/lib/data';
import { getConsultoria } from '@/lib/consultoria/repo';
import { OrderSchema } from '@/lib/consultoria/types';
import { pixPayload } from '@/lib/consultoria/pix';
import { bad, limited, noStore } from '@/lib/http/session';

// Pedido do e-book: gera o Pix copia-e-cola com valor e código do pedido. A confirmação é manual no painel.
async function pixFor(code: string, amount: number) {
  const pix = await getConsultoria().getPix();
  if (!pix) return null;
  const payload = pixPayload({ ...pix, valor: amount, txid: code });
  return { payload, qr: await QRCode.toDataURL(payload, { margin: 1, width: 360, color: { dark: '#120c2b', light: '#ffffff' } }), recebedor: pix.nome, whatsapp: pix.whatsapp || null };
}

export async function POST(req: Request) {
  const rl = await limited('pedido', 5, 60 * 60 * 1000); if (rl) return rl;
  const p = OrderSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? 'Dados inválidos');
  const repo = getConsultoria();
  const amount = await repo.getEbookPrice();
  const order = await repo.createOrder({ name: p.data.name, email: p.data.email, whatsapp: p.data.whatsapp || null, amount, consentVersion: p.data.consentVersion });
  await getRepo().audit('visitor', 'ebook.order', 'ebook_order', order.id);
  return NextResponse.json({ code: order.code, amount, status: order.status, pix: await pixFor(order.code, amount) }, { headers: noStore });
}

export async function GET(req: Request) {
  const rl = await limited('pedido-ver', 60, 60 * 60 * 1000); if (rl) return rl;
  const code = new URL(req.url).searchParams.get('codigo')?.toUpperCase() ?? '';
  if (!/^ROTA[A-Z0-9]{6}$/.test(code)) return bad('Código inválido', 404);
  const order = await getConsultoria().getOrderByCode(code);
  if (!order) return bad('Pedido não encontrado', 404);
  return NextResponse.json({ code: order.code, amount: order.amount, status: order.status, pix: order.status === 'aguardando_pagamento' ? await pixFor(order.code, order.amount) : null }, { headers: noStore });
}
