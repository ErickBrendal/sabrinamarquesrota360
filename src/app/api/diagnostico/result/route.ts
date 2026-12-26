import { NextResponse } from 'next/server';
import { getRepo } from '@/lib/data';
import { bad, clearVisitor, limited, noStore, visitor } from '@/lib/http/session';

// Só o dono do cookie (id + token secreto) acessa o próprio resultado (HU12).
export async function GET() {
  const rl = await limited('result', 60, 60 * 1000); if (rl) return rl;
  const v = await visitor(); if (!v) return bad('Sem diagnóstico neste navegador', 404);
  const r = await getRepo().getResult(v.id, v.token);
  if (!r) return bad('Resultado não encontrado', 404);
  const tiktok = await getRepo().getTikTokStats(v.id, v.token);
  return NextResponse.json({ result: r, verified: tiktok ?? null }, { headers: noStore });
}

// Exclusão a pedido do titular (LGPD): apaga respostas, resultado, contato e conexão TikTok.
export async function DELETE() {
  const v = await visitor(); if (!v) return bad('Sem diagnóstico neste navegador', 404);
  const ok = await getRepo().deleteSession(v.id, v.token);
  await clearVisitor();
  if (ok) await getRepo().audit('visitor', 'session.delete', 'diagnostic_session', v.id);
  return NextResponse.json({ ok }, { headers: noStore });
}
