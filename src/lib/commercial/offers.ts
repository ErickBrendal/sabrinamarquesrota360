import 'server-only';
import { DEFAULT_OFFERS, type Offer } from '@/config/site';
import { getRepo } from '../data';

/** Ofertas configuradas no painel; sem configuração, o catálogo padrão (preço sob consulta). */
export async function getOffers(): Promise<Offer[]> {
  try {
    const c = await getRepo().getCommercial();
    if (Array.isArray(c.offers) && c.offers.length) return c.offers as Offer[];
  } catch { /* padrão */ }
  return DEFAULT_OFFERS;
}
