export const metadata = { title: 'Privacidade' };
export default function Page() {
  return (
    <article className="wrap max-w-3xl py-16 text-mist/80 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-mist [&_li]:mt-1 [&_ul]:list-disc [&_ul]:pl-5 [&_td]:border-t [&_td]:border-line [&_td]:p-2 [&_th]:p-2 [&_th]:text-left">
      <p className="chip">Rascunho para revisão jurídica · versão 2026-12</p>
      <h1 className="h2 mt-4 text-mist">Política de privacidade</h1>
      <p className="mt-4">A Bússola do Criador 360° é pensada para maiores de 18 anos e coleta o mínimo necessário. Nunca pedimos CPF, senha, documentos, endereço ou dados financeiros.</p>
      <h2>Finalidades separadas</h2>
      <div className="overflow-x-auto"><table className="mt-3 w-full text-sm">
        <thead><tr><th>Finalidade</th><th>Dados</th><th>Base legal (a validar)</th><th>Quando</th></tr></thead>
        <tbody>
          <tr><td>1. Gerar o diagnóstico</td><td>Respostas do questionário</td><td>Consentimento</td><td>Ao iniciar a Bússola</td></tr>
          <tr><td>2. Acompanhamento (Rota Viva)</td><td>Missões e check-ins que você registrar</td><td>Consentimento</td><td>Só se você usar</td></tr>
          <tr><td>3. Contato com a equipe</td><td>Primeiro nome e o canal escolhido</td><td>Consentimento</td><td>Só se você pedir, depois do resultado</td></tr>
          <tr><td>4. Compartilhar o diagnóstico com a equipe</td><td>Seu resultado</td><td>Consentimento específico</td><td>Opcional, no pedido de contato</td></tr>
          <tr><td>5. Comunicação promocional</td><td>Canal de contato</td><td>Consentimento específico</td><td>Opcional, desmarcado por padrão</td></tr>
          <tr><td>6. Métricas de uso</td><td>Eventos sem dados pessoais (etapa, dispositivo, origem)</td><td>Legítimo interesse (a validar)</td><td>Durante a navegação</td></tr>
          <tr><td>7. Cadastro de participante e gestão da mentoria</td><td>Nome, e-mail, WhatsApp e @ do TikTok (opcionais), momento, objetivo e interesse; se virar cliente, plano, turma e datas</td><td>Consentimento; execução de contrato para clientes (a validar)</td><td>Só se você se cadastrar em “Quero participar”. Visível apenas para Sabrina e Erick</td></tr>
        </tbody>
      </table></div>
      <h2>Inteligência artificial e fornecedores</h2>
      <ul>
        <li>As respostas são enviadas à OpenAI somente para redigir a explicação do diagnóstico. Antes do envio retiramos nome, links, e-mails, telefones e @. Dados de contato nunca são enviados.</li>
        <li>A OpenAI processa dados fora do Brasil (transferência internacional). Retenção e segurança seguem os termos do fornecedor para uso via API; avaliar cláusulas contratuais com o jurídico antes do lançamento.</li>
        <li>Banco de dados: Supabase. Hospedagem: Vercel. Ambos processam dados fora do Brasil.</li>
      </ul>
      <h2>Por quanto tempo</h2>
      <p>Diagnósticos, missões e check-ins: até 180 dias. Contatos: enquanto durar o atendimento ou até você pedir a exclusão.</p>
      <h2>Seus direitos (LGPD)</h2>
      <p>Acesso, correção, exclusão, portabilidade e revogação do consentimento. Você apaga seu diagnóstico, missões, check-ins e contato a qualquer momento pela página do resultado. Outros pedidos: canal do encarregado a definir antes da publicação.</p>
    </article>
  );
}
