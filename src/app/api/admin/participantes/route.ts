import { requireStaff } from '@/lib/supabase/server';
import { getRepo } from '@/lib/data';
import { getParticipants } from '@/lib/participants/repo';
import { GOALS, INTERESTS, STAGES, STATUS_LABEL, labelOf } from '@/lib/participants/types';

// Exportação CSV dos participantes (só administradores; registrada em auditoria; protegida contra injeção de fórmula).
const esc = (v: unknown) => { let s = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export async function GET() {
  const st = await requireStaff('admin'); if (!st) return new Response('não autorizado', { status: 401 });
  const list = await getParticipants().list();
  const head = ['cadastro', 'nome', 'email', 'whatsapp', 'tiktok', 'status', 'responsavel', 'plano', 'turma', 'inicio', 'termino', 'momento', 'objetivo', 'interesse', 'origem', 'proximo_passo', 'comunicacao_promocional'];
  const rows = list.map((p) => [p.createdAt, p.name, p.email, p.whatsapp, p.tiktok, STATUS_LABEL[p.status], p.owner, p.plan, p.cohort, p.startDate, p.endDate, labelOf(STAGES, p.stage), labelOf(GOALS, p.goal), labelOf(INTERESTS, p.interest), p.origin, p.nextStep, p.promoConsent ? 'sim' : 'nao'].map(esc).join(';'));
  await getRepo().audit(st.id, 'participants.export', 'participant', undefined, { n: list.length });
  return new Response('\ufeff' + [head.join(';'), ...rows].join('\n'), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="participantes-rota360.csv"', 'cache-control': 'no-store' } });
}
