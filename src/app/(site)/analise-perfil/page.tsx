import { AnaliseForm } from '@/components/consultoria/AnaliseForm';

export const metadata = { title: 'Análise de perfil', description: 'Responda 31 perguntas e receba a análise do seu perfil de TikTok feita por Sabrina Marques e Erick Almeida, do Método ROTA.' };

export default function Page() {
  return (
    <section className="wrap grid gap-10 py-14 lg:grid-cols-[0.8fr_1.4fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="eyebrow">Análise de perfil · Método ROTA</p>
        <h1 className="h1 mt-3 !text-[clamp(2.2rem,4.6vw,3.6rem)]">Seu perfil lido por quem vive o TikTok.</h1>
        <p className="mt-4 text-mist/75">31 perguntas em 7 etapas (6 a 10 minutos). Sabrina e Erick avaliam suas respostas pessoalmente e voltam com direcionamento de nicho, formato de LIVE e caminho de monetização.</p>
        <ol className="mt-6 space-y-3 text-sm">
          {[['1', 'Você responde', 'Quem é você, como se comunica, objetivos, recursos, ponto de partida, crescimento pago (compra de seguidores e impulsionamento) e limites.'], ['2', 'A IA organiza', 'A ROTA IA prepara uma leitura inicial para os mentores. Ela não decide nada sozinha.'], ['3', 'Os mentores analisam', 'Sabrina e Erick revisam e falam com você com o próximo passo.']].map(([n, t, d]) => (
            <li key={n} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sun text-xs font-extrabold text-night">{n}</span><span><b>{t}</b><br /><span className="text-mist/65">{d}</span></span></li>))}
        </ol>
        <p className="mt-6 text-xs text-mist/50">Sem cobrança para enviar. Quer um resultado automático na hora? <a href="/diagnostico" className="text-lilac underline">Faça a Bússola gratuita</a>.</p>
      </aside>
      <AnaliseForm />
    </section>
  );
}
