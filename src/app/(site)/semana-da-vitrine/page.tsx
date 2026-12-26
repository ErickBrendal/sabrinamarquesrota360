import Link from 'next/link';
import { VitrineClient } from './client';
export const metadata = { title: 'Semana da Vitrine' };
export default function Page() {
  return (
    <section className="wrap py-16">
      <p className="eyebrow">Semana da Vitrine · com Sabrina Marques</p>
      <h1 className="h1 mt-3 max-w-3xl">Sete dias para preparar a sua vitrine com segurança.</h1>
      <p className="lead mt-6 max-w-2xl">A regra de ensino da Sabrina, dia a dia: uma missão curta, um checklist e um indicador. Escolha a trilha que cabe na sua rotina. Sem acesso ao Shop? Você se prepara sem simular vendas nem tentar contornar requisitos.</p>
      <div className="mt-10"><VitrineClient /></div>
      <p className="mt-8 text-sm text-mist/60">Quer saber se a Rota SHOP é a sua? <Link href="/diagnostico" className="text-lilac underline">Faça a Bússola gratuita</Link>.</p>
    </section>
  );
}
