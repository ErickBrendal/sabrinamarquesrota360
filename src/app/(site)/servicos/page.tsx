import Link from 'next/link';
import { getConsultoria } from '@/lib/consultoria/repo';
import { DEFAULT_TIERS } from '@/lib/consultoria/types';

export const metadata = { title: 'Mentorias e consultoria', description: 'Da análise de perfil à mentoria de monetização: formatos do Método ROTA com Sabrina Marques e Erick Almeida.' };
export const dynamic = 'force-dynamic';

// Formatos públicos (sem preço): o valor é combinado depois da análise de perfil.
export default async function Page() {
  let tiers = DEFAULT_TIERS;
  try { tiers = (await getConsultoria().listTiers()).filter((t) => t.active); } catch { /* usa padrão */ }
  return (
    <>
      <section className="wrap pt-16">
        <p className="eyebrow">Mentorias e consultoria</p>
        <h1 className="h1 mt-3 max-w-3xl">Do primeiro direcionamento à monetização.</h1>
        <p className="lead mt-6 max-w-2xl">Cada formato tem uma profundidade diferente. O ponto de partida é sempre a análise do seu perfil: assim indicamos o formato certo — e você só contrata se fizer sentido.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tiers.map((t) => (
            <div key={t.id} className="card flex flex-col">
              <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-sun text-sm font-extrabold text-night">{t.level}</span><span className="text-xs font-semibold uppercase tracking-wider text-lilac">{t.difficulty} · {t.magnitude}</span></div>
              <h2 className="mt-4 text-xl font-bold">{t.name}</h2>
              <p className="mt-2 text-sm text-mist/70">{t.description}</p>
              <ul className="mt-4 space-y-1 text-sm text-mist/80">{t.deliverables.map((d) => <li key={d}>• {d}</li>)}</ul>
              <div className="mt-auto flex items-center justify-between pt-6"><span className="text-sm font-semibold text-sun">Valor sob consulta</span><Link href={`/cadastro?interesse=${t.level <= 2 ? 'consultoria' : 'mentoria'}`} className="btn-ghost shrink-0 whitespace-nowrap !py-2">Tenho interesse</Link></div>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap py-16">
        <div className="card grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div><h2 className="text-2xl font-bold">Não sabe qual formato é o seu?</h2><p className="mt-2 text-mist/70">Responda a análise de perfil. Sabrina e Erick avaliam e indicam o caminho — sem compromisso.</p></div>
          <Link href="/analise-perfil" className="btn-sun justify-center">Pedir análise de perfil →</Link>
        </div>
      </section>
    </>
  );
}
