import { OfferCards } from '@/components/site/sections';
import { getOffers } from '@/lib/commercial/offers';
import { getConsultoria } from '@/lib/consultoria/repo';
export const metadata = { title: 'Produtos' };
export const dynamic = 'force-dynamic';
export default async function Page() {
  const offers = await getOffers();
  let ebookPrice = 9.9; try { ebookPrice = await getConsultoria().getEbookPrice(); } catch { /* padrão */ }
  return (<section className="wrap pt-16"><p className="eyebrow">Produtos</p><h1 className="h1 mt-3 max-w-3xl">Materiais da ROTA</h1><p className="lead mt-6 max-w-2xl">Guias e cursos para estudar no seu ritmo. Material independente, sem vínculo ou endosso do TikTok.</p><OfferCards offers={offers} kind="produto" ebookPrice={ebookPrice} /></section>);
}
