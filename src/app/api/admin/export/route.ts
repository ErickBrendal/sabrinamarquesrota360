import { getRepo } from '@/lib/data';
import { requireStaff } from '@/lib/supabase/server';
import { pipelineOf } from '@/lib/data/types';

// Proteção contra injeção de fórmula em planilhas (=, +, -, @ no início).
const esc = (v: unknown) => { let s = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

// Exportação de oportunidades (somente equipe; registrada em auditoria).
export async function GET() {
  const st = await requireStaff('admin'); if (!st) return new Response('não autorizado', { status: 401 });
  const leads = await getRepo().adminListLeads();
  const head = ['criado_em', 'primeiro_nome', 'canal', 'email', 'whatsapp', 'interesse', 'necessidade', 'rota_interesse', 'origem', 'etapa', 'proximo_passo', 'motivo_perda', 'comunicacao_promocional'];
  const rows = leads.map((l) => [l.createdAt, l.firstName, l.preferredChannel, l.email, l.whatsapp, l.interest, l.need, l.routeInterest ?? l.primaryRoute, l.origin, pipelineOf(l.status), l.nextStep, l.lostReason, l.promoConsent ? 'sim' : 'nao'].map(esc).join(';'));
  await getRepo().audit(st.id, 'leads.export', 'lead', undefined, { n: leads.length });
  return new Response('\ufeff' + [head.join(';'), ...rows].join('\n'), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="oportunidades-rota360.csv"', 'cache-control': 'no-store' } });
}
