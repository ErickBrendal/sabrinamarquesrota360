import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepo } from '@/lib/data';
import { getConsultoria } from '@/lib/consultoria/repo';
import { assistantReply } from '@/lib/ai/consultoria';
import { bad, limited, noStore } from '@/lib/http/session';

// ROTA IA: assistente do site. Conversa não é gravada; só contamos uso e custo (sem texto).
const Body = z.object({ messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(600) })).min(1).max(12) });
const scrub = (t: string) => t.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[e-mail removido]').replace(/\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}/g, '[telefone removido]').replace(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g, '[documento removido]');
const startOfDay = () => { const d = new Date(); d.setUTCHours(3, 0, 0, 0); if (d > new Date()) d.setUTCDate(d.getUTCDate() - 1); return d.toISOString(); };

export async function POST(req: Request) {
  const rl = await limited('assistente', 25, 60 * 60 * 1000); if (rl) return rl;
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success || p.data.messages.at(-1)?.role !== 'user') return bad('Mensagem inválida');
  const repo = getRepo();
  if (await repo.countAiCalls(startOfDay(), 'assistente') >= Number(process.env.ASSISTANT_DAILY_LIMIT ?? 400)) {
    return NextResponse.json({ resposta: 'Estou com muitas conversas agora. Enquanto isso, a Bússola gratuita já te mostra por onde começar.', acao: 'bussola', limitado: true }, { headers: noStore });
  }
  const price = (await getConsultoria().getEbookPrice()).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const t0 = Date.now();
  const r = await assistantReply(p.data.messages.slice(-8).map((m) => ({ role: m.role, content: scrub(m.content) })), price);
  await repo.recordUsage({ source: 'assistente', model: 'model' in r ? r.model : undefined, fallbackReason: 'error' in r ? r.error : undefined, inputTokens: 'usage' in r ? r.usage?.input_tokens : undefined, outputTokens: 'usage' in r ? r.usage?.output_tokens : undefined, latencyMs: Date.now() - t0 }).catch(() => undefined);
  if ('error' in r) return NextResponse.json({ resposta: 'Não consegui responder agora. Você pode começar pela Bússola gratuita ou pedir uma análise de perfil.', acao: 'bussola', erro: true }, { headers: noStore });
  return NextResponse.json({ resposta: r.resposta, acao: r.acao }, { headers: noStore });
}
