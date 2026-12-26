import { FreeVsPaid, OfferCards } from '@/components/site/sections';
import { getOffers } from '@/lib/commercial/offers';
export const metadata = { title: 'Serviços' };
export const dynamic = 'force-dynamic';
export default async function Page() {
  const offers = await getOffers();
  return (<><section className="wrap pt-16"><p className="eyebrow">Serviços</p><h1 className="h1 mt-3 max-w-3xl">Consultoria e mentoria ROTA</h1><p className="lead mt-6 max-w-2xl">Comece pelo diagnóstico gratuito. Se fizer sentido, a equipe aprofunda com você usando seus indicadores reais.</p><OfferCards offers={offers} kind="servico" /></section><FreeVsPaid /></>);
}
