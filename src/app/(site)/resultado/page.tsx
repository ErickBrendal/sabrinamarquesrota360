import { env, flags } from '@/lib/env';
import { ResultadoClient } from './client';
export const metadata = { title: 'Seu mapa', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default function Page() {
  return <section className="wrap py-12"><ResultadoClient tiktok={flags.tiktokLogin} rotaViva={flags.rotaViva} siteUrl={env.appUrl} /></section>;
}
