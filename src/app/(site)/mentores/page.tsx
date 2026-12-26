import { FinalCtaFaces, Founders, LiveWeek } from '@/components/site/showcase';
export const metadata = { title: 'Mentores' };
export default function Page() {
  return (<><section className="wrap pt-16"><p className="eyebrow">Mentores</p><h1 className="h1 mt-3 max-w-3xl">Criadora na prática, tecnologia ao lado.</h1><p className="lead mt-6 max-w-2xl">Sabrina idealizou a Rota do Criador 360° a partir da rotina de lives diárias e do ensino de TikTok Shop. Erick cuida da tecnologia: dados, ferramentas e uso responsável de IA.</p></section><Founders /><LiveWeek /><FinalCtaFaces /></>);
}
