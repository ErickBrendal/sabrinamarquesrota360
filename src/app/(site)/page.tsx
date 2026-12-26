import { FaqSection, HowItWorks, RadarSection, RotaSteps, SixRoutes } from '@/components/site/sections';
import { AiTransparency, Benefits, Dial, FinalCtaFaces, Founders, Hero, LiveWeek, OffersTeaser, ResultPreview } from '@/components/site/showcase';
import { LandingView } from '@/components/site/LandingView';

// Ordem do briefing (§5): valor → benefícios → Bússola → prévia → ROTA → 6 rotas → mentores → serviços → FAQ → IA → privacidade → CTA.
export default function Home() {
  return (<><LandingView /><Hero /><Benefits /><HowItWorks /><ResultPreview /><RotaSteps /><SixRoutes /><Dial /><Founders /><LiveWeek /><OffersTeaser /><RadarSection /><FaqSection /><AiTransparency /><FinalCtaFaces /></>);
}
