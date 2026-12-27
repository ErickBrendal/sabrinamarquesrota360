import { FaqSection, RotaSteps } from '@/components/site/sections';
import { Founders, Hero, LiveWeek, FinalCtaFaces } from '@/components/site/showcase';
import { Caminhos, EbookBand, Inovacao, Portas } from '@/components/site/consultoria';
import { LandingView } from '@/components/site/LandingView';
import { getConsultoria } from '@/lib/consultoria/repo';

export const revalidate = 300;

// Home de consultoria, sem repetição: promessa → portas de entrada → caminhos de monetização → método →
// mentores → tecnologia própria (ROTA IA) → Semana da Vitrine → e-book → FAQ → chamada final.
export default async function Home() {
  let price = 9.9;
  try { price = await getConsultoria().getEbookPrice(); } catch { /* sem banco no build: usa o padrão */ }
  const brl = price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  return (<><LandingView /><Hero /><Portas ebookPrice={brl} /><Caminhos /><RotaSteps /><Founders /><Inovacao /><LiveWeek /><EbookBand price={brl} /><FaqSection /><FinalCtaFaces /></>);
}
