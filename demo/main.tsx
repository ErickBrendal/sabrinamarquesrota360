import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Header } from '@/components/shell/Header';
import { Footer } from '@/components/shell/Footer';
import { FaqSection, FreeVsPaid, HowItWorks, OfferCards, RadarSection, RotaSteps, SixRoutes } from '@/components/site/sections';
import { AiTransparency, Benefits, Dial, FinalCtaFaces, Founders, Hero, LiveWeek, OffersTeaser, ResultPreview } from '@/components/site/showcase';
import { Wizard } from '@/components/diagnostico/Wizard';
import { Result } from '@/components/diagnostico/Result';
import { Academy } from '@/components/academy/Academy';
import { SemanaVitrine } from '@/components/vitrine/SemanaVitrine';
import { RotaViva } from '@/components/rotaviva/RotaViva';
import { DEFAULT_OFFERS } from '@/config/site';
import { demoApi } from './demoApi';
import { DemoAdmin, demoCadastro } from './participantsDemo';
import { CadastroForm } from '@/components/participants/CadastroForm';

const views = ['inicio', 'metodologia', 'academy', 'semana-da-vitrine', 'mentores', 'servicos', 'produtos', 'diagnostico', 'resultado', 'minha-rota', 'privacidade', 'termos', 'cadastro', 'admin'];
const current = () => { const h = location.hash.slice(1); return views.includes(h) || h.startsWith('admin/') ? h : 'inicio'; };

function App() {
  const [v, setV] = useState(current());
  const [k, setK] = useState(0);
  useEffect(() => { const f = () => { setV(current()); window.scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const go = (n: string) => { location.hash = n; setK((x) => x + 1); };
  return (
    <>
      <div className="bg-sun px-4 py-2 text-center text-xs font-semibold text-night">Demonstração · motor real da Bússola v2 · IA, banco de dados, envio de contato e métricas desativados · <a href="#admin" className="underline">prévia da área restrita</a></div>
      <Header />
      <main id="conteudo" key={v + k}>
        {v === 'inicio' && <><Hero /><Benefits /><HowItWorks /><ResultPreview /><RotaSteps /><SixRoutes /><Dial /><Founders /><LiveWeek /><OffersTeaser /><RadarSection /><FaqSection /><AiTransparency /><FinalCtaFaces /></>}
        {v === 'metodologia' && <><RotaSteps /><SixRoutes /><Dial /><AiTransparency /></>}
        {v === 'academy' && <Academy />}
        {v === 'semana-da-vitrine' && <section className="wrap py-16"><p className="eyebrow">Semana da Vitrine · com Sabrina Marques</p><h1 className="h1 mt-3 max-w-3xl">Sete dias para preparar a sua vitrine com segurança.</h1><div className="mt-10"><SemanaVitrine /></div></section>}
        {v === 'mentores' && <><Founders /><LiveWeek /><FinalCtaFaces /></>}
        {v === 'servicos' && <section className="wrap pt-16"><p className="eyebrow">Serviços</p><h1 className="h1 mt-3">Consultoria e mentoria ROTA</h1><OfferCards offers={DEFAULT_OFFERS} kind="servico" /><FreeVsPaid /></section>}
        {v === 'produtos' && <section className="wrap pt-16"><p className="eyebrow">Produtos</p><h1 className="h1 mt-3">Materiais da ROTA</h1><OfferCards offers={DEFAULT_OFFERS} kind="produto" /></section>}
        {v === 'diagnostico' && <section className="wrap py-12"><Wizard api={demoApi} onDone={() => go('resultado')} /></section>}
        {v === 'resultado' && <section className="wrap py-12"><Result api={demoApi} siteUrl="https://rotadocriador360" onRestart={() => { demoApi.start(true); go('diagnostico'); }} /></section>}
        {v === 'minha-rota' && <section className="wrap py-12"><p className="eyebrow">Rota Viva · acompanhamento</p><h1 className="h2 mt-3 mb-8">Sua evolução, semana a semana</h1><RotaViva api={demoApi} /></section>}
        {v === 'cadastro' && <section className="wrap grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]"><div><p className="eyebrow">Mentoria Rota do Criador 360°</p><h1 className="h1 mt-3">Quero participar</h1><p className="mt-4 text-mist/75">Deixe seu cadastro e a Sabrina e o Erick falam com você para entender seu momento no TikTok e mostrar como a mentoria funciona.</p><ul className="mt-6 space-y-2 text-sm text-mist/70"><li>✓ Leva menos de 2 minutos</li><li>✓ Sem cobrança e sem compromisso</li><li>✓ Seus dados ficam visíveis só para os dois</li></ul><p className="mt-6 text-sm"><a href="#admin" className="text-lilac underline">Ver a prévia da área restrita (administradores)</a></p></div><CadastroForm submit={demoCadastro} demo /></section>}
        {(v === 'admin' || v.startsWith('admin/')) && <section className="wrap py-12"><DemoAdmin id={v.startsWith('admin/') ? v.slice(6) : undefined} /></section>}
        {(v === 'privacidade' || v === 'termos') && <section className="wrap py-16"><p className="text-mist/70">Na demonstração, as páginas de privacidade e termos estão no código do projeto (rascunhos para revisão jurídica).</p></section>}
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById('app')!).render(<App />);
