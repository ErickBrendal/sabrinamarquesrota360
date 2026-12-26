import { flags } from '@/lib/env';
import { RotaVivaClient } from './client';
export const metadata = { title: 'Rota Viva', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default function Page() {
  return (
    <section className="wrap py-12">
      <p className="eyebrow">Rota Viva · acompanhamento</p>
      <h1 className="h2 mt-3 mb-8">Sua evolução, semana a semana</h1>
      <RotaVivaClient tiktok={flags.tiktokLogin} rotaViva={flags.rotaViva} />
    </section>
  );
}
