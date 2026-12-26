import { getRepo } from '@/lib/data';
import { requireStaff } from '@/lib/supabase/server';

const esc = (v: unknown) => { const s = v == null ? '' : String(v); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

// Exportação de oportunidades (somente equipe; registrada em auditoria).
export async function GET() {
  const st = await requireStaff('admin'); if (!st) return new Response('não autorizado', { status: 401 });
  const leads = await getRepo().adminListLeads();
  const head = ['criado_em', 'primeiro_nome', 'canal', 'email', 'whatsapp', 'interesse', 'rota_principal', 'status'];
  const rows = leads.map((l) => [l.createdAt, l.firstName, l.preferredChannel, l.email, l.whatsapp, l.interest, l.primaryRoute, l.status].map(esc).join(';'));
  await getRepo().audit(st.id, 'leads.export', 'lead', undefined, { n: leads.length });
  return new Response('\ufeff' + [head.join(';'), ...rows].join('\n'), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="oportunidades-rota360.csv"', 'cache-control': 'no-store' } });
}
