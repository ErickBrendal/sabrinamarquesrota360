import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepo } from '@/lib/data';
import { flags } from '@/lib/env';
import { bad, limited, noStore, visitor } from '@/lib/http/session';
import { trackServerEvent } from '@/lib/analytics/server';
import { scrubText } from '@/lib/ai/minimize';

// Rota Viva: missões e check-ins semanais, ligados à sessão do navegador (feature flag ROTA_VIVA).
// A evolução vem só de registros feitos pela pessoa; nada sobe "sozinho" por visitar o site.
const QUADRO_KEYS = ['posicionamento', 'conteudo', 'live', 'relacionamento', 'dados', 'conformidade'] as const;
const pct = z.union([z.literal(0), z.literal(25), z.literal(50), z.literal(75), z.literal(100)]);
const Checkin = z.object({
  kind: z.literal('checkin'),
  executed: z.string().trim().min(2).max(500), difficulty: z.string().trim().max(500).optional(), availabilityChange: z.string().trim().max(300).optional(),
  observed: z.string().trim().max(500).optional(), nextStep: z.string().trim().max(300).optional(),
  quadro: z.object(Object.fromEntries(QUADRO_KEYS.map((k) => [k, pct.optional()])) as Record<(typeof QUADRO_KEYS)[number], z.ZodOptional<typeof pct>>),
});
const Mission = z.object({ kind: z.literal('mission'), missionId: z.string().regex(/^[a-z_]{3,40}$/), status: z.enum(['iniciada', 'concluida']) });

export async function GET() {
  if (!flags.rotaViva) return bad('Rota Viva ainda não está disponível', 404);
  const v = await visitor(); if (!v) return bad('Sem diagnóstico neste navegador', 404);
  const repo = getRepo();
  const [missions, checkins] = await Promise.all([repo.listMissions(v.id, v.token), repo.listCheckins(v.id, v.token)]);
  if (missions === null) return bad('Sessão não encontrada', 404);
  return NextResponse.json({ missions, checkins }, { headers: noStore });
}

export async function POST(req: Request) {
  if (!flags.rotaViva) return bad('Rota Viva ainda não está disponível', 404);
  const rl = await limited('rotaviva', 30, 60 * 60 * 1000); if (rl) return rl;
  const v = await visitor(); if (!v) return bad('Sem diagnóstico neste navegador', 404);
  const body = await req.json().catch(() => null);
  const repo = getRepo();
  if (!(await repo.getResult(v.id, v.token))) return bad('Conclua o diagnóstico antes', 409);
  const m = Mission.safeParse(body);
  if (m.success) {
    const ok = await repo.setMission(v.id, v.token, m.data.missionId, m.data.status);
    if (ok) await trackServerEvent(req, { name: m.data.status === 'concluida' ? 'mission_completed' : 'mission_started', sessionId: v.id, props: { mission: m.data.missionId } });
    return NextResponse.json({ ok }, { headers: noStore });
  }
  const c = Checkin.safeParse(body);
  if (!c.success) return bad(c.error.issues[0]?.message ?? 'Dados inválidos');
  const d = c.data;
  const quadro = Object.fromEntries(Object.entries(d.quadro).filter(([, x]) => x !== undefined)) as Record<string, number>;
  const ok = await repo.addCheckin(v.id, v.token, {
    executed: scrubText(d.executed), difficulty: d.difficulty ? scrubText(d.difficulty) : null, availabilityChange: d.availabilityChange ? scrubText(d.availabilityChange) : null,
    observed: d.observed ? scrubText(d.observed) : null, nextStep: d.nextStep ? scrubText(d.nextStep) : null, quadro,
  });
  if (ok) await trackServerEvent(req, { name: 'weekly_checkin_completed', sessionId: v.id });
  return NextResponse.json({ ok }, { headers: noStore });
}
