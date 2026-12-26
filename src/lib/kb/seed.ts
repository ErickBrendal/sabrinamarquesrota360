// Base de conhecimento versionada da ROTA (semente v1).
// tipo: regra_oficial (resumo de fonte oficial) · recomendacao_rota (autoral) · hipotese (diagnóstico).
// Exigências mutáveis do TikTok NÃO são verdades permanentes: cada item tem data de verificação e status,
// revisados pelo Radar de Atualizações (src/lib/radar).

import type { RouteId } from '../rota/types';

export type KbType = 'regra_oficial' | 'recomendacao_rota' | 'hipotese';
export type KbStatus = 'valido' | 'revisar' | 'expirado';

export interface KbItem {
  id: string;
  categoria: 'metodologia' | 'rotas' | 'ebook' | 'faq' | 'diretrizes' | 'live' | 'shop' | 'monetizacao' | 'studio' | 'ia' | 'seguranca' | 'comercial';
  tipo: KbType;
  titulo: string;
  conteudo: string;
  fonte: string;
  url: string;
  data_publicacao: string | null;
  data_verificacao: string;
  versao: string;
  status: KbStatus;
  rotas: RouteId[]; // recuperação estruturada por rota
}

const V = '2026-12-22'; // data de consulta registrada no e-book Rota do Criador 360° (edição dez/2026)

export const KB_SEED: KbItem[] = [
  { id: 'rota-metodo', categoria: 'metodologia', tipo: 'recomendacao_rota', titulo: 'Método ROTA',
    conteudo: 'Reconhecer (perfil, repertório, recursos, limites, linha de base), Orientar (público, promessa, nicho, formato, indicadores), Transformar (vídeos, lives, comunidade e testes com conformidade), Acelerar (analisar evidências, aprimorar, descartar experimentos fracos). Ciclo contínuo, não promessa de crescimento ou renda.',
    fonte: 'E-book Rota do Criador 360°', url: '', data_publicacao: '2026-12-22', data_verificacao: V, versao: '1', status: 'valido', rotas: ['LIVE', 'CONTENT', 'GROWTH', 'SHOP', 'IA', 'BUSINESS'] },
  { id: 'rota-seis-rotas', categoria: 'rotas', tipo: 'recomendacao_rota', titulo: 'As seis rotas',
    conteudo: 'LIVE: permanência e retorno. CONTENT: retenção e compartilhamentos. GROWTH: competência transversal, conversão em seguidores relevantes. SHOP: exige acesso, veracidade e políticas; cliques e pedidos. IA: tempo poupado com verificação. BUSINESS: oportunidades qualificadas e margem. Priorize uma rota de produção e uma competência complementar.',
    fonte: 'E-book Rota do Criador 360°', url: '', data_publicacao: '2026-12-22', data_verificacao: V, versao: '1', status: 'valido', rotas: ['LIVE', 'CONTENT', 'GROWTH', 'SHOP', 'IA', 'BUSINESS'] },
  { id: 'rota-nicho', categoria: 'ebook', tipo: 'recomendacao_rota', titulo: 'Fórmula de posicionamento',
    conteudo: 'Eu ajudo [público] a [resultado] por meio de [formato/ângulo], com [diferencial verdadeiro]. Valide três hipóteses de nicho com cinco dúvidas reais e cinco perfis de referência cada; não copie estilos.',
    fonte: 'E-book Rota do Criador 360°', url: '', data_publicacao: '2026-12-22', data_verificacao: V, versao: '1', status: 'valido', rotas: ['CONTENT', 'BUSINESS', 'GROWTH'] },
  { id: 'rota-live-roteiro', categoria: 'live', tipo: 'recomendacao_rota', titulo: 'Roteiro de LIVE de 45 minutos',
    conteudo: 'Entrada e promessa (0–5), primeiro bloco (5–15), segundo bloco (15–25), interação guiada (25–38), síntese e próximo passo (38–45). Não pressione espectadores a gastar; agradeça toda participação.',
    fonte: 'E-book Rota do Criador 360°', url: '', data_publicacao: '2026-12-22', data_verificacao: V, versao: '1', status: 'valido', rotas: ['LIVE'] },
  { id: 'ref-01', categoria: 'diretrizes', tipo: 'regra_oficial', titulo: 'Revisão das Diretrizes da Comunidade (vigência 13/09/2025)',
    conteudo: 'As Diretrizes da Comunidade foram revisadas em 2025. Consulte a versão vigente antes de ensinar regras específicas.',
    fonte: 'TikTok Newsroom', url: 'https://newsroom.tiktok.com/tiktok-atualiza-diretrizes-da-comunidade-2025?lang=pt-BR', data_publicacao: '2025-08-14', data_verificacao: V, versao: '1', status: 'valido', rotas: ['LIVE', 'CONTENT', 'GROWTH', 'SHOP', 'IA', 'BUSINESS'] },
  { id: 'ref-02', categoria: 'shop', tipo: 'regra_oficial', titulo: 'TikTok Shop Brasil: elegibilidade de criadores',
    conteudo: 'Na versão consultada: 18 anos ou mais, 1.000 seguidores, conta em conformidade e verificação de documentos; contas governamentais/políticas não se qualificam. Requisitos podem mudar: confira no painel.',
    fonte: 'TikTok Shop Brasil (Seller University)', url: 'https://seller-br.tiktok.com/university/essay?default_language=pt-BR&knowledge_id=1396756526679824', data_publicacao: '2026-07-01', data_verificacao: V, versao: '1', status: 'valido', rotas: ['SHOP'] },
  { id: 'ref-03', categoria: 'shop', tipo: 'regra_oficial', titulo: 'TikTok Shop Brasil: política de conteúdo',
    conteudo: 'Cobre vídeo, LIVE e demais formatos de comércio. Produto mostrado deve corresponder ao vinculado; reutilizar mídia alheia, imagens estáticas como transmissão e loops pré-gravados podem violar regras; não conduzir compradores para fora do fluxo de forma proibida.',
    fonte: 'TikTok Shop Brasil (Seller University)', url: 'https://seller-br.tiktok.com/university/essay?knowledge_id=1413208980588305&lang=pt-BR', data_publicacao: '2026-07-01', data_verificacao: V, versao: '1', status: 'valido', rotas: ['SHOP'] },
  { id: 'ref-07', categoria: 'shop', tipo: 'regra_oficial', titulo: 'TikTok Shop Brasil: avaliação de desempenho do criador (14/12/2026)',
    conteudo: 'Descreve medidas por gravidade e recorrência de violações (conteúdos, vínculos, permissões, comissões) e canal de recurso; confira o prazo exibido no caso.',
    fonte: 'TikTok Shop Brasil (Seller University)', url: 'https://seller-br.tiktok.com/university/essay?default_language=pt-BR&knowledge_id=3989684486358785', data_publicacao: '2026-12-14', data_verificacao: V, versao: '1', status: 'valido', rotas: ['SHOP'] },
  { id: 'ref-08', categoria: 'ia', tipo: 'regra_oficial', titulo: 'TikTok Shop: restrições e requisitos de conteúdo por IA (17/12/2026)',
    conteudo: 'Reforça divulgação de uso significativo de IA, fidelidade do produto e proibição de representação enganosa em conteúdo de comércio.',
    fonte: 'TikTok Shop Brasil (Seller University)', url: 'https://seller-br.tiktok.com/university/essay?from=policy&identity=1&knowledge_id=2324329879832321&role=2', data_publicacao: '2026-12-17', data_verificacao: V, versao: '1', status: 'valido', rotas: ['IA', 'SHOP'] },
  { id: 'ref-09', categoria: 'diretrizes', tipo: 'regra_oficial', titulo: 'Como o conteúdo é recomendado',
    conteudo: 'A recomendação considera ações das pessoas, características do conteúdo e informações de contexto; interações como tempo assistido costumam ter peso maior. Não há fórmula universal.',
    fonte: 'TikTok Central de Ajuda', url: 'https://support.tiktok.com/pt_BR/using-tiktok/exploring-videos/how-tiktok-recommends-content', data_publicacao: null, data_verificacao: V, versao: '1', status: 'valido', rotas: ['CONTENT', 'GROWTH'] },
  { id: 'ref-10', categoria: 'seguranca', tipo: 'regra_oficial', titulo: 'Violações, banimentos e recurso de elegibilidade',
    conteudo: 'Conteúdo pode ser permitido e ainda assim inelegível para recomendação; remoção e restrição de recursos são medidas diferentes. Confira a decisão exibida na conta antes de inferir punição.',
    fonte: 'TikTok Central de Ajuda', url: 'https://support.tiktok.com/en/safety-hc/account-and-user-safety/content-violations-and-bans', data_publicacao: null, data_verificacao: V, versao: '1', status: 'valido', rotas: ['GROWTH', 'LIVE', 'CONTENT'] },
  { id: 'ref-12', categoria: 'live', tipo: 'regra_oficial', titulo: 'Requisitos para iniciar LIVE',
    conteudo: 'Idade mínima de 18 anos, limite local de seguidores e critérios de segurança. Não trate um número de seguidores como regra universal: confira o acesso da conta no app.',
    fonte: 'Google Play (guia editorial TikTok)', url: 'https://play.google.com/store/apps/editorial?hl=pt&id=mc_apps_editorial_global_useredu_tiktok_feature_deep_dive_fcp', data_publicacao: null, data_verificacao: V, versao: '1', status: 'revisar', rotas: ['LIVE'] },
  { id: 'ref-13', categoria: 'live', tipo: 'regra_oficial', titulo: 'Co-host em LIVE',
    conteudo: 'O co-host permite que criadores transmitam juntos. Multi-convidados e co-host não são necessariamente a mesma função.',
    fonte: 'TikTok Central de Ajuda', url: 'https://support.tiktok.com/pt_BR/live-gifts-wallet/tiktok-live/cohost-on-tiktok-live', data_publicacao: null, data_verificacao: V, versao: '1', status: 'valido', rotas: ['LIVE'] },
  { id: 'ref-14', categoria: 'live', tipo: 'regra_oficial', titulo: 'Batalha de LIVEs',
    conteudo: 'A batalha é um modo dentro do co-host, com desafios individuais ou coletivos; curtidas e presentes podem contar conforme a modalidade.',
    fonte: 'TikTok Central de Ajuda', url: 'https://support.tiktok.com/pt_BR/live-gifts-wallet/tiktok-live/live-match', data_publicacao: null, data_verificacao: V, versao: '1', status: 'valido', rotas: ['LIVE'] },
  { id: 'ref-15', categoria: 'live', tipo: 'regra_oficial', titulo: 'Regras de segurança e monetização em LIVE (23/05/2024)',
    conteudo: 'As Diretrizes valem nas lives; regras específicas de monetização podem limitar ganhos mesmo quando a LIVE não é removida.',
    fonte: 'TikTok Newsroom', url: 'https://newsroom.tiktok.com/tiktok-apresenta-novas-regras-e-recursos-de-seguranca-para-live?lang=pt-BR', data_publicacao: '2024-05-23', data_verificacao: V, versao: '1', status: 'valido', rotas: ['LIVE'] },
  { id: 'ref-17', categoria: 'ia', tipo: 'regra_oficial', titulo: 'Conteúdo gerado por IA',
    conteudo: 'É exigido rotular conteúdo gerado por IA com imagens, áudio ou vídeo realistas; criadores podem divulgar por texto, sticker ou descrição, e o TikTok oferece rótulo próprio.',
    fonte: 'TikTok Central de Ajuda', url: 'https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content', data_publicacao: null, data_verificacao: V, versao: '1', status: 'valido', rotas: ['IA', 'CONTENT'] },
  { id: 'ref-19', categoria: 'monetizacao', tipo: 'regra_oficial', titulo: 'Presentes e moedas',
    conteudo: 'Presentes são enviados com moedas compradas pelos canais oficiais; não incentive compra fora da plataforma nem pressione espectadores.',
    fonte: 'TikTok Central de Ajuda', url: 'https://support.tiktok.com/pt_BR/live-gifts-wallet/gifts/gifts', data_publicacao: null, data_verificacao: V, versao: '1', status: 'valido', rotas: ['LIVE', 'BUSINESS'] },
  { id: 'ref-21', categoria: 'comercial', tipo: 'regra_oficial', titulo: 'Promover marca, produto ou serviço',
    conteudo: 'Identifique conteúdo comercial com o recurso de divulgação aplicável quando promover marca, produto ou serviço.',
    fonte: 'TikTok Central de Ajuda', url: 'https://support.tiktok.com/pt_BR/business-and-creator/creator-and-business-accounts/promoting-a-brand-product-or-service', data_publicacao: null, data_verificacao: V, versao: '1', status: 'valido', rotas: ['SHOP', 'BUSINESS'] },
  { id: 'ref-11', categoria: 'studio', tipo: 'regra_oficial', titulo: 'Creator Search Insights',
    conteudo: 'Ferramenta para descobrir temas buscados pelo público; use como fonte de pauta, conforme disponibilidade.',
    fonte: 'TikTok Newsroom', url: 'https://newsroom.tiktok.com/creator-search-insights/?lang=en', data_publicacao: '2024-03-13', data_verificacao: V, versao: '1', status: 'valido', rotas: ['GROWTH', 'CONTENT'] },
];

/** Recuperação estruturada (sem RAG): itens válidos ligados às rotas do diagnóstico. */
export function retrieveKb(items: KbItem[], routes: RouteId[], limit = 8): KbItem[] {
  const ok = items.filter((i) => i.status !== 'expirado');
  const scored = ok.map((i) => ({ i, s: i.rotas.filter((r) => routes.includes(r)).length * 2 + (i.tipo === 'regra_oficial' ? 1 : 0) + (i.rotas.length === 6 ? 0.5 : 0) }));
  return scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.i);
}
