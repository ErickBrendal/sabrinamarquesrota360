import { CadastroForm } from '@/components/participants/CadastroForm';
import { INTERESTS, OFFER_TO_INTEREST } from '@/lib/participants/types';

export const metadata = { title: 'Quero participar', description: 'Cadastre-se para participar da mentoria Rota do Criador 360° com Sabrina Marques e Erick Almeida.' };

export default async function Page({ searchParams }: { searchParams: Promise<{ oferta?: string; interesse?: string }> }) {
  const sp = await searchParams;
  const pre = OFFER_TO_INTEREST[sp.oferta ?? ''] ?? sp.interesse;
  const initialInterest = INTERESTS.some(([k]) => k === pre) ? pre! : 'mentoria';
  return (
    <section className="wrap grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <p className="eyebrow">Mentoria Rota do Criador 360°</p>
        <h1 className="h1 mt-3">Quero participar</h1>
        <p className="mt-4 text-mist/75">Deixe seu cadastro e a Sabrina e o Erick falam com você para entender seu momento no TikTok e mostrar como a mentoria funciona.</p>
        <ul className="mt-6 space-y-2 text-sm text-mist/70">
          <li>✓ Leva menos de 2 minutos</li><li>✓ Sem cobrança e sem compromisso</li><li>✓ Seus dados ficam visíveis só para os dois</li>
        </ul>
        <p className="mt-6 text-sm text-mist/60">Ainda não sabe por onde começar? <a href="/diagnostico" className="text-lilac underline">Faça antes a Bússola do Criador</a>, gratuita.</p>
      </div>
      <CadastroForm initialInterest={initialInterest} />
    </section>
  );
}
