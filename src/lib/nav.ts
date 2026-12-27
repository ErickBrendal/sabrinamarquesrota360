// Navegação central (padrão EBL OS: NAV, MOBILE_TABS e isActive em src/lib/nav.ts).
export const NAV = [
  { label: 'Método', href: '/metodologia' },
  { label: 'Análise de perfil', href: '/analise-perfil' },
  { label: 'E-book', href: '/ebook' },
  { label: 'Mentorias', href: '/servicos' },
  { label: 'Academy', href: '/academy' },
  { label: 'Mentores', href: '/mentores' },
] as const;

export const FOOTER_NAV = [
  [{ label: 'Bússola do Criador (grátis)', href: '/diagnostico' }, { label: 'Análise de perfil', href: '/analise-perfil' }, { label: 'E-book Rota 360°', href: '/ebook' }, { label: 'Mentorias', href: '/servicos' }, { label: 'ROTA Academy', href: '/academy' }, { label: 'Semana da Vitrine', href: '/semana-da-vitrine' }, { label: 'Quero participar', href: '/cadastro' }],
  [{ label: 'Privacidade', href: '/privacidade' }, { label: 'Termos de uso', href: '/termos' }, { label: 'Meu resultado', href: '/resultado' }, { label: 'Rota Viva', href: '/minha-rota' }],
] as const;

export const ADMIN_TABS = [
  ['participantes', 'Participantes'], ['analises', 'Análises de perfil'], ['pedidos', 'Pedidos e Pix'], ['mentorias', 'Mentorias'], ['visao', 'Visão geral'], ['analytics', 'ROTA Analytics'], ['crm', 'ROTA CRM'], ['diagnosticos', 'Diagnósticos'], ['radar', 'Radar 360°'],
  ['base', 'Base de conhecimento'], ['metodologia', 'Metodologia'], ['comercial', 'Comercial'],
] as const;

export function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
}
