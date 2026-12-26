import { FaqSection, FreeVsPaid, HowItWorks, RadarSection, RotaSteps, SixRoutes } from '@/components/site/sections';
import { Dial, FinalCtaFaces, Founders, Hero, LiveWeek } from '@/components/site/showcase';

export default function Home() {
  return (<><Hero /><RotaSteps /><SixRoutes /><Founders /><HowItWorks /><LiveWeek /><Dial /><FreeVsPaid /><RadarSection /><FaqSection /><FinalCtaFaces /></>);
}
