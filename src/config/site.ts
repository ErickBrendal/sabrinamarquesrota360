// Conteúdo institucional e configuração comercial PADRÃO.
// Valores, disponibilidade e condições são parametrizáveis no painel (commercial_config).
// Nenhum preço é inventado: price = null aparece como "sob consulta". Nenhum pagamento está ativo.

/** Caminho dos arquivos estáticos (na demonstração, relativo). */
export const asset = (p: string) => (process.env.NEXT_PUBLIC_ASSET_BASE ?? '/') + p;

export const SITE = {
  name: 'Rota do Criador 360°',
  slogan: 'Seu potencial. Sua direção. Sua evolução.',
  purpose: 'Orientar criadores que desejam encontrar seu nicho, desenvolver competências, construir presença digital e explorar oportunidades de monetização com responsabilidade.',
  disclaimer: 'Material e serviços independentes, sem vínculo ou endosso do TikTok. Não há garantia de seguidores, presentes, vendas ou renda.',
};

export const MENTORS = [
  {
    id: 'sabrina', name: 'Sabrina Marques', role: 'Idealizadora da Rota do Criador 360°',
    photo: asset('brand/sabrina-rota.webp'),
    bio: 'Streamer no TikTok, ao vivo todos os dias, ensina criadores a fazer lives, ativar a vitrine e vender com responsabilidade. Criou a Rota para ajudar cada criador a decidir por onde começar.',
  },
  {
    id: 'erick', name: 'Erick Almeida', role: 'Tecnologia e inteligência artificial · Papo Tech',
    photo: asset('brand/erick-rota.webp'),
    bio: 'Especialista em CRM, dados e IA. Convidado por Sabrina para cuidar da tecnologia da ROTA: ferramentas, automação responsável e leitura de indicadores.',
  },
];

export type Offer = { id: string; kind: 'servico' | 'produto'; name: string; summary: string; includes: string[]; price: number | null; available: boolean; checkoutUrl: string | null };

export const DEFAULT_OFFERS: Offer[] = [
  { id: 'consultoria', kind: 'servico', name: 'Consultoria Rota do Criador 360°', summary: 'Sessão individual para aprofundar o diagnóstico, revisar o perfil e montar o plano de 30 dias.', includes: ['Leitura do diagnóstico com um mentor', 'Revisão do perfil com seus prints do TikTok Studio', 'Plano de 30 dias com indicadores'], price: null, available: true, checkoutUrl: null },
  { id: 'mentoria', kind: 'servico', name: 'Mentoria ROTA (acompanhamento)', summary: 'Acompanhamento contínuo pelas quatro etapas: Reconhecer, Orientar, Transformar e Acelerar.', includes: ['Encontros periódicos', 'Revisão de conteúdos e lives', 'Plano 7, 15, 30, 60 e 90 dias', 'Ajuste de rota com base em evidências'], price: null, available: true, checkoutUrl: null },
  { id: 'ebook-rota', kind: 'produto', name: 'E-book Rota do Criador 360°', summary: 'Guia digital de 48 páginas com a Bússola do Criador, as seis rotas, roteiros, prompts e planos de ação.', includes: ['48 páginas em PDF', 'Bússola do Criador', 'Planos de 7 a 90 dias'], price: null, available: true, checkoutUrl: null },
  { id: 'semana-vitrine', kind: 'produto', name: 'Semana da Vitrine', summary: 'Método de 7 dias da Sabrina para abrir a Rota Shop: vitrine, produtos, saúde da conta, Live Shop e IA.', includes: ['Cronograma semanal', '30 aulas em 6 módulos', '10 prompts de IA'], price: null, available: true, checkoutUrl: null },
];

export const FREE_VS_PAID = {
  free: ['Rota principal e complementar com pontuação', 'Mapa das seis rotas', 'Até 3 nichos e modalidades de LIVE sugeridas', 'Pontos fortes e de desenvolvimento', 'Plano inicial de 7 dias'],
  paid: ['Análise com seus indicadores reais (prints ou conexão oficial com o TikTok)', 'Revisão de perfil, conteúdos e lives por mentores', 'Plano de 30 a 90 dias com acompanhamento', 'Ajustes de rota com base em evidências'],
};
