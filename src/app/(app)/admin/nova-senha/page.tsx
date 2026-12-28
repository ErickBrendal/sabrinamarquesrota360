import { env } from '@/lib/env';
import { NovaSenha } from '@/components/admin/NovaSenha';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Nova senha', robots: { index: false } };

export default function Page() {
  return <section className="wrap py-16"><NovaSenha supabaseUrl={env.supabaseUrl} anonKey={env.supabaseAnon} /></section>;
}
