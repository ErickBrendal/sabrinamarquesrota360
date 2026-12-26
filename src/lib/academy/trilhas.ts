import type { RouteId } from '../rota/types';

// ROTA Academy: trilhas organizadas a partir do e-book oficial "Rota do Criador 360°" (48 p., edição 2026).
// Cada aula indica as páginas do e-book. O conteúdo completo continua no e-book (produto), respeitando o acesso configurado.

export interface Aula {
  id: string;
  titulo: string;
  objetivo: string;
  conteudo: string; // resumo autoral da aula
  exercicio: string;
  concluiQuando: string;
  paginas: string; // referência no e-book
}
export interface Trilha {
  id: string;
  rota: RouteId | 'BASE';
  etapa: 'R' | 'O' | 'T' | 'A';
  titulo: string;
  paraQuem: string;
  nivel: 'inicial' | 'intermediario';
  aulas: Aula[];
  proximoPasso: string;
}

export const TRILHAS: Trilha[] = [
  {
    id: 'base-reconhecer', rota: 'BASE', etapa: 'R', titulo: 'Reconhecer: seu ponto de partida', paraQuem: 'Todo mundo, antes de escolher uma rota', nivel: 'inicial',
    proximoPasso: 'Escolha a trilha da sua rota para começar agora.',
    aulas: [
      { id: 'inventario', titulo: 'Inventário pessoal', objetivo: 'Mapear repertório, recursos e limites.', conteudo: 'Liste o que você sabe, o que gosta de fazer, o tempo real disponível e o que não quer expor.', exercicio: 'Preencha 10 linhas: 5 assuntos que domina e 5 situações que já resolveu para alguém.', concluiQuando: 'Inventário com pelo menos 10 itens.', paginas: '7' },
      { id: 'bussola', titulo: 'Bússola do Criador', objetivo: 'Identificar afinidade com as seis rotas.', conteudo: 'Responda os 18 itens de 0 a 4 e some por rota (0 a 12). A maior nota é a hipótese principal.', exercicio: 'Compare a nota do e-book com o mapa da Bússola online.', concluiQuando: 'Rota principal e complementar anotadas.', paginas: '8–9' },
      { id: 'auditoria', titulo: 'Auditoria do perfil e segurança', objetivo: 'Revisar perfil, tipo de conta e saúde da conta.', conteudo: 'Bio, foto, nome, tipo de conta, privacidade e avisos de violação antes de qualquer rota.', exercicio: 'Pontue seu perfil no Quadro ROTA de 100 pontos.', concluiQuando: 'Linha de base registrada.', paginas: '10–11' },
    ],
  },
  {
    id: 'content-sistema', rota: 'CONTENT', etapa: 'T', titulo: 'Rota CONTENT: nicho, ganchos e produção', paraQuem: 'Quem vai começar por vídeos', nivel: 'inicial',
    proximoPasso: 'Depois de 2 semanas publicando, siga para a trilha GROWTH.',
    aulas: [
      { id: 'nicho', titulo: 'Defina seu nicho', objetivo: 'Escrever uma promessa editorial de uma linha.', conteudo: 'Nicho = público + problema + ângulo. Comece estreito e amplie com evidência.', exercicio: 'Complete: ajudo [público] a [resultado] por meio de [formato].', concluiQuando: 'Promessa escrita e 10 ideias listadas.', paginas: '13' },
      { id: 'sistema', titulo: 'Sistema de produção', objetivo: 'Produzir em lote sem depender de inspiração.', conteudo: 'Pauta, gravação em lote, edição simples e calendário semanal.', exercicio: 'Grave 3 vídeos em uma única sessão.', concluiQuando: '3 vídeos prontos para publicar.', paginas: '16' },
      { id: 'ganchos', titulo: '12 ganchos que entregam valor', objetivo: 'Prender atenção sem enganar.', conteudo: 'Ganchos de pergunta, erro comum, resultado, bastidor e comparação, sempre cumprindo a promessa.', exercicio: 'Reescreva o início de 3 vídeos com ganchos diferentes.', concluiQuando: '3 versões de gancho testadas.', paginas: '17' },
    ],
  },
  {
    id: 'live-preparo', rota: 'LIVE', etapa: 'T', titulo: 'Rota LIVE: comunicação, roteiro e moderação', paraQuem: 'Quem quer fazer lives com segurança', nivel: 'inicial',
    proximoPasso: 'Use o simulador da primeira LIVE e registre a sessão na Rota Viva.',
    aulas: [
      { id: 'preparo', titulo: 'Prepare a transmissão', objetivo: 'Checar acesso, ambiente e proposta.', conteudo: 'Confira o acesso no app, teste conexão, luz e som e defina a promessa da LIVE.', exercicio: 'Faça a checagem técnica em 10 minutos.', concluiQuando: 'Checklist técnico completo.', paginas: '18' },
      { id: 'roteiro45', titulo: 'Roteiro de LIVE · 45 minutos', objetivo: 'Conduzir uma LIVE com começo, meio e fim.', conteudo: 'Entrada e promessa, dois blocos, interação guiada e síntese com próximo passo.', exercicio: 'Adapte o roteiro ao seu tema no simulador.', concluiQuando: 'Roteiro personalizado salvo.', paginas: '19' },
      { id: 'moderacao', titulo: 'Janelas, batalhas e moderação', objetivo: 'Interagir com outros criadores com segurança.', conteudo: 'Combinados com convidados, regras de batalhas, palavras filtradas e conduta com presentes.', exercicio: 'Escreva as 5 regras de convivência da sua LIVE.', concluiQuando: 'Regras fixadas e moderador definido.', paginas: '20–21' },
    ],
  },
  {
    id: 'shop-conformidade', rota: 'SHOP', etapa: 'T', titulo: 'Rota SHOP: elegibilidade, demonstração e conformidade', paraQuem: 'Quem quer vender como afiliado', nivel: 'inicial',
    proximoPasso: 'Com acesso liberado, siga a Semana da Vitrine (trilha intensiva).',
    aulas: [
      { id: 'elegibilidade', titulo: 'Elegibilidade e ética', objetivo: 'Entender requisitos sem tentar contorná-los.', conteudo: 'Confira os requisitos vigentes no app. Sem acesso, prepare com conteúdo educativo.', exercicio: 'Anote seu status de acesso e o que falta, segundo o app.', concluiQuando: 'Status registrado.', paginas: '22' },
      { id: 'regras', titulo: 'Regras de conteúdo do Shop', objetivo: 'Publicar demonstrações dentro das políticas.', conteudo: 'Produto real, sem promessas de resultado, preço enganoso ou escassez falsa; rótulo comercial quando aplicável.', exercicio: 'Revise uma demonstração com o checklist de conformidade.', concluiQuando: 'Checklist aprovado.', paginas: '23–24' },
      { id: 'roteiro-shop', titulo: 'Roteiro Shop · vídeo e LIVE', objetivo: 'Demonstrar com honestidade.', conteudo: 'Para quem é, teste real, prós, contras e para quem não serve.', exercicio: 'Grave uma demonstração de 30 a 45 segundos.', concluiQuando: 'Demonstração gravada.', paginas: '25' },
    ],
  },
  {
    id: 'growth-dados', rota: 'GROWTH', etapa: 'A', titulo: 'Rota GROWTH: métricas, testes e evolução', paraQuem: 'Quem já publica e quer melhorar com método', nivel: 'intermediario',
    proximoPasso: 'Faça o check-in semanal na Rota Viva com seus números.',
    aulas: [
      { id: 'studio', titulo: 'TikTok Studio: painel de decisão', objetivo: 'Ler retenção, alcance e origem do tráfego.', conteudo: 'Quais números olhar toda semana e o que cada um sugere.', exercicio: 'Anote os números dos últimos 10 vídeos.', concluiQuando: 'Linha de base registrada.', paginas: '32–33' },
      { id: 'baixa-audiencia', titulo: 'Baixa audiência não é diagnóstico', objetivo: 'Evitar conclusões precipitadas.', conteudo: 'Amostra pequena, sazonalidade e formato antes de mudar tudo.', exercicio: 'Liste 3 explicações alternativas para um vídeo fraco.', concluiQuando: 'Hipóteses escritas.', paginas: '34' },
      { id: 'experimentos', titulo: 'Experimentos e matriz de decisão', objetivo: 'Testar uma variável por vez.', conteudo: 'Hipótese, variável, período, métrica e decisão (repetir, ajustar ou descartar).', exercicio: 'Rode um teste A/B de gancho em 2 vídeos.', concluiQuando: 'Decisão registrada.', paginas: '35–36' },
    ],
  },
  {
    id: 'ia-responsavel', rota: 'IA', etapa: 'T', titulo: 'Rota IA: produtividade com responsabilidade', paraQuem: 'Quem quer usar IA para criar melhor', nivel: 'inicial',
    proximoPasso: 'Monte seu kit de prompts e meça o tempo poupado por 2 semanas.',
    aulas: [
      { id: 'producao', titulo: 'Produção responsável com IA', objetivo: 'Usar IA sem perder verdade nem voz.', conteudo: 'IA para ideias, roteiro e edição; humano para fatos, opinião e responsabilidade.', exercicio: 'Gere um roteiro e marque o que precisou corrigir.', concluiQuando: 'Roteiro revisado com fontes.', paginas: '26' },
      { id: 'prompts', titulo: 'Prompts prontos para criadores', objetivo: 'Ter modelos reutilizáveis.', conteudo: 'Prompts de ideias, roteiros, ganchos e legendas com contexto do seu público.', exercicio: 'Adapte 3 prompts ao seu nicho.', concluiQuando: '3 prompts salvos.', paginas: '27' },
      { id: 'transparencia', titulo: 'Publicação transparente', objetivo: 'Rotular conteúdo comercial e de IA quando aplicável.', conteudo: 'Quando e como sinalizar publicidade e conteúdo realista gerado por IA.', exercicio: 'Revise suas 5 últimas publicações.', concluiQuando: 'Rótulos conferidos.', paginas: '28' },
    ],
  },
  {
    id: 'business-oferta', rota: 'BUSINESS', etapa: 'O', titulo: 'Rota BUSINESS: oferta, posicionamento e relacionamento', paraQuem: 'Quem tem produto, serviço ou quer construir autoridade', nivel: 'intermediario',
    proximoPasso: 'Converse com 3 pessoas do público e ajuste a oferta.',
    aulas: [
      { id: 'monetizacao', titulo: 'Caminhos de monetização', objetivo: 'Escolher o caminho compatível com o seu momento.', conteudo: 'Serviços, produtos digitais, parcerias e afiliados, sem promessa de renda.', exercicio: 'Liste 2 caminhos e o que cada um exige.', concluiQuando: 'Caminho escolhido.', paginas: '29' },
      { id: 'oferta', titulo: 'Oferta, funil e comunidade', objetivo: 'Desenhar uma oferta mínima honesta.', conteudo: 'O que inclui, o que não inclui, para quem é e como a comunidade participa.', exercicio: 'Escreva a página de uma oferta mínima em 10 linhas.', concluiQuando: 'Oferta escrita.', paginas: '30' },
      { id: 'risco', titulo: 'Diretrizes: mapa de risco', objetivo: 'Evitar práticas que derrubam a conta.', conteudo: 'Riscos comuns em publicidade, saúde, finanças e direitos autorais.', exercicio: 'Classifique 5 ideias de conteúdo pelo risco.', concluiQuando: 'Mapa de risco preenchido.', paginas: '31' },
    ],
  },
];

/** Recomendação a partir do diagnóstico: base + rota para começar + competência complementar. */
export function recommendTrilhas(start: RouteId | null, complementary: RouteId | null, top: RouteId | null): Trilha[] {
  const ids = ['BASE', start, top, complementary].filter(Boolean) as (RouteId | 'BASE')[];
  const seen = new Set<string>();
  const out: Trilha[] = [];
  for (const r of ids) for (const t of TRILHAS) if (t.rota === r && !seen.has(t.id)) { seen.add(t.id); out.push(t); }
  return out.slice(0, 4);
}
