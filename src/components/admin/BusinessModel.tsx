// Visível apenas no painel administrativo (rota protegida por requireStaff('admin') + ADMIN_EMAILS).
// Recomendação estratégica — não contém resultados, clientes ou números de vendas.
const LADDER = [
  { step: '1', name: 'Bússola do Criador 360°', role: 'Porta de entrada gratuita', how: 'Gera o primeiro diagnóstico e o cadastro no CRM. Objetivo: volume de leads qualificados.' },
  { step: '2', name: 'E-book Semana da Vitrine — R$ 9,90 no Pix', role: 'Produto de entrada (tripwire)', how: 'Transforma o lead em comprador. Não é para dar lucro: é para separar quem paga de quem só olha e abrir conversa.' },
  { step: '3', name: 'Análise de Perfil', role: 'Primeira entrega paga com vocês', how: 'Formulário de 31 perguntas + rascunho da IA + revisão humana. Ofereçam abater o valor se a pessoa fechar uma mentoria em até 7 dias.' },
  { step: '4', name: 'Sessão Estratégica / Mentoria Essencial', role: 'Produto principal (volume)', how: 'Formato em grupo pequeno (turmas de 6 a 12) para escalar o tempo de vocês. Ciclo fechado de 4 semanas com a Semana da Vitrine como trilho.' },
  { step: '5', name: 'Mentoria Acelera / Business 360°', role: 'Produto premium (margem)', how: 'Individual, vagas limitadas por mês. Inclui acompanhamento de LIVE e Shop e os painéis da plataforma.' },
];
const RULES = [
  'Vendam por turma com data de início (escassez real), não por fluxo contínuo: facilita a entrega e a comunicação nas LIVEs.',
  'Preço final por nível: comecem perto do preço médio de referência e só subam com resultados documentados de alunos reais (com autorização).',
  'Parcelamento e cartão só depois de configurar um gateway (ex.: Mercado Pago, Asaas, Stripe) — hoje o site só gera Pix manual.',
  'Recorrência: depois da mentoria, um clube mensal (comunidade + LIVE semanal de revisão) mantém o aluno e gera receita previsível.',
  'Divisão Erick × Sabrina: formalizem por escrito a divisão de receita por produto e quem entrega o quê (Sabrina: TikTok/LIVE; Erick: IA/dados/plataforma).',
  'Emitam nota fiscal (MEI ou ME com CNAE de treinamento/consultoria) antes de escalar as vendas.',
];
export function BusinessModel() {
  return (
    <div className="card space-y-4 text-sm text-mist/75">
      <div>
        <p className="text-xs uppercase tracking-widest text-neon">Somente Erick e Sabrina</p>
        <h3 className="mt-1 font-display text-lg text-mist">Modelo de negócio recomendado — escada de valor</h3>
        <p className="mt-1">Cada degrau leva ao próximo. O site já cobre os degraus 1 a 3; os degraus 4 e 5 são vendidos em conversa (chat do TikTok, WhatsApp ou ligação) depois da Análise de Perfil.</p>
      </div>
      <ol className="space-y-2">
        {LADDER.map((l) => (
          <li key={l.step} className="flex gap-3 rounded-xl border border-white/10 p-3">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-neon/15 font-bold text-neon">{l.step}</span>
            <div><p className="font-semibold text-mist">{l.name} <span className="font-normal text-mist/50">· {l.role}</span></p><p>{l.how}</p></div>
          </li>
        ))}
      </ol>
      <div>
        <p className="font-semibold text-mist">Regras para aplicar</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      </div>
      <p className="text-xs text-mist/50">Indicadores a acompanhar no painel: leads da Bússola → pedidos do e-book pagos → análises recebidas → mentorias fechadas. A conversão de cada etapa diz onde agir. Recomendação estratégica, não é consultoria contábil ou jurídica.</p>
    </div>
  );
}
