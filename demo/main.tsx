import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Header } from '@/components/shell/Header';
import { Footer } from '@/components/shell/Footer';
import { FaqSection, FinalCta, FreeVsPaid, HowItWorks, OfferCards, RadarSection, RotaSteps, SixRoutes } from '@/components/site/sections';
import { Dial, FinalCtaFaces, Founders, Hero, LiveWeek } from '@/components/site/showcase';
import { Wizard } from '@/components/diagnostico/Wizard';
import { Result } from '@/components/diagnostico/Result';
import { DEFAULT_OFFERS } from '@/config/site';
import { demoApi } from './demoApi';

const views = ['inicio', 'metodologia', 'mentores', 'servicos', 'produtos', 'diagnostico', 'resultado', 'privacidade', 'termos'];
const current = () => { const h = location.hash.slice(1); return views.includes(h) ? h : 'inicio'; };

function App() {
  const [v, setV] = useState(current());
  const [k, setK] = useState(0);
  useEffect(() => { const f = () => { setV(current()); window.scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const go = (n: string) => { location.hash = n; setK((x) => x + 1); };
  return (
    <>
      <div className="bg-sun px-4 py-2 text-center text-xs font-semibold text-night">Demonstração do site · motor real da Bússola · IA, banco de dados e envio de contato desativados</div>
      <Header />
      <main id="conteudo" key={v + k}>
        {v === 'inicio' && <><Hero /><RotaSteps /><SixRoutes /><Founders /><HowItWorks /><LiveWeek /><Dial /><FreeVsPaid /><RadarSection /><FaqSection /><FinalCtaFaces /></>}
        {v === 'metodologia' && <><RotaSteps /><SixRoutes /><FinalCta /></>}
        {v === 'mentores' && <><Founders /><LiveWeek /><FinalCtaFaces /></>}
        {v === 'servicos' && <section className="wrap pt-16"><p className="eyebrow">Serviços</p><h1 className="h1 mt-3">Consultoria e mentoria ROTA</h1><OfferCards offers={DEFAULT_OFFERS} kind="servico" /><FreeVsPaid /></section>}
        {v === 'produtos' && <section className="wrap pt-16"><p className="eyebrow">Produtos</p><h1 className="h1 mt-3">Materiais da ROTA</h1><OfferCards offers={DEFAULT_OFFERS} kind="produto" /></section>}
        {v === 'diagnostico' && <section className="wrap py-12"><Wizard api={demoApi} onDone={() => go('resultado')} /></section>}
        {v === 'resultado' && <section className="wrap py-12"><Result api={demoApi} onRestart={() => { demoApi.start(true); go('diagnostico'); }} /></section>}
        {(v === 'privacidade' || v === 'termos') && <section className="wrap py-16"><p className="text-mist/70">Na demonstração, as páginas de privacidade e termos estão no código do projeto (rascunhos para revisão jurídica).</p></section>}
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById('app')!).render(<App />);
