// Navegação central (padrão EBL OS: NAV, MOBILE_TABS e isActive em src/lib/nav.ts).
export const NAV = [
  { label: 'Método', href: '/metodologia' },
  { label: 'Análise de perfil', href: '/analise-perfil' },
  { label: 'E-book', href: '/ebook' },
  { label: 'Mentorias', href: '/servicos' },
  { label: 'Diretrizes', href: '/diretrizes' },
  { label: 'Mentores', href: '/mentores' },
] as const;

export const FOOTER_NAV = [
  [{ label: 'Bússola do Criador (grátis)', href: '/diagnostico' }, { label: 'Análise de perfil', href: '/analise-perfil' }, { label: 'E-book Rota 360°', href: '/ebook' }, { label: 'Mentorias', href: '/servicos' }, { label: 'Central de Diretrizes', href: '/diretrizes' }, { label: 'ROTA Academy', href: '/academy' }, { label: 'Semana da Vitrine', href: '/semana-da-vitrine' }, { label: 'Quero participar', href: '/cadastro' }],
  [{ label: 'Privacidade', href: '/privacidade' }, { label: 'Termos de uso', href: '/termos' }, { label: 'Meu resultado', href: '/resultado' }, { label: 'Rota Viva', href: '/minha-rota' }],
] as const;

/** Painel em grupos: o dia a dia primeiro, dados e conteúdo depois. */
export const ADMIN_GROUPS = [
  ['Dia a dia', [['inicio', 'Início'], ['carteira', 'Possíveis clientes'], ['participantes', 'Participantes'], ['analises', 'Análises de perfil'], ['pedidos', 'Pedidos e Pix'], ['radar', 'Central de Diretrizes']]],
  ['Negócio', [['mentorias', 'Mentorias e preços'], ['comercial', 'Catálogo de ofertas']]],
  ['Dados', [['analytics', 'Funil e IA'], ['visao', 'Bússola em números'], ['crm', 'Sessão Zero'], ['diagnosticos', 'Diagnósticos']]],
  ['Conteúdo', [['base', 'Base de conhecimento'], ['metodologia', 'Metodologia']]],
] as const;
export const ADMIN_TABS: (readonly [string, string])[] = ADMIN_GROUPS.flatMap(([, items]) => items as readonly (readonly [string, string])[]);

export function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
}
