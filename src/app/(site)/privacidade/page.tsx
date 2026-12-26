export const metadata = { title: 'Privacidade' };
export default function Page() {
  return (
    <article className="wrap max-w-3xl py-16 text-mist/80 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-mist [&_li]:mt-1 [&_ul]:list-disc [&_ul]:pl-5">
      <p className="chip">Rascunho para revisão jurídica</p>
      <h1 className="h2 mt-4 text-mist">Política de privacidade</h1>
      <h2>O que coletamos</h2>
      <ul><li>Respostas do diagnóstico (perfil criativo, interesses, disponibilidade e recursos).</li><li>Opcionalmente, ao final: primeiro nome e o canal de contato que você escolher.</li><li>Não pedimos CPF, senha, documentos ou endereço.</li></ul>
      <h2>Para que usamos</h2>
      <ul><li>Gerar o seu diagnóstico (base legal: consentimento).</li><li>Responder ao seu pedido de contato, se você fizer (base legal: consentimento).</li></ul>
      <h2>Inteligência artificial</h2>
      <p>As respostas são enviadas a um provedor de IA (OpenAI) somente para redigir a explicação do diagnóstico. Antes do envio retiramos nome, links, e-mails e telefones. Dados de contato nunca são enviados.</p>
      <h2>Por quanto tempo</h2>
      <p>Diagnósticos ficam guardados por até 180 dias. Você pode apagar o seu a qualquer momento na página do resultado.</p>
      <h2>Seus direitos</h2>
      <p>Acesso, correção, exclusão e revogação do consentimento, conforme a LGPD. Canal do encarregado: a definir antes da publicação.</p>
    </article>
  );
}
