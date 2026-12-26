import { SITE } from '@/config/site';
export const metadata = { title: 'Termos de uso' };
export default function Page() {
  return (
    <article className="wrap max-w-3xl py-16 text-mist/80 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-mist">
      <p className="chip">Rascunho para revisão jurídica</p>
      <h1 className="h2 mt-4 text-mist">Termos de uso</h1>
      <h2>Natureza do diagnóstico</h2>
      <p>A Bússola do Criador 360° é uma orientação educacional baseada em dados declarados. Não é auditoria de conta, consultoria jurídica ou financeira.</p>
      <h2>Sem garantias</h2>
      <p>{SITE.disclaimer}</p>
      <h2>Regras da plataforma</h2>
      <p>Recursos como LIVE, presentes e TikTok Shop seguem regras próprias do TikTok, que podem mudar. Confira sempre a fonte oficial.</p>
      <h2>Produtos e serviços</h2>
      <p>Valores, condições e formas de contratação são informados individualmente. A conclusão do diagnóstico não gera contratação.</p>
    </article>
  );
}
