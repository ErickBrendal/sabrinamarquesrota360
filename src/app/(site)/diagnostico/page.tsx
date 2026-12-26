import { flags } from '@/lib/env';
import { DiagnosticoClient } from './client';
export const metadata = { title: 'Bússola do Criador 360°' };
export const dynamic = 'force-dynamic';
export default function Page() {
  return <section className="wrap py-12"><DiagnosticoClient tiktok={flags.tiktokLogin} rotaViva={flags.rotaViva} /></section>;
}
