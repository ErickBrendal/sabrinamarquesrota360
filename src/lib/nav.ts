// Navegação central (padrão EBL OS: NAV, MOBILE_TABS e isActive em src/lib/nav.ts).
export const NAV = [
  { label: 'Metodologia', href: '/metodologia' },
  { label: 'Academy', href: '/academy' },
  { label: 'Semana da Vitrine', href: '/semana-da-vitrine' },
  { label: 'Mentores', href: '/mentores' },
  { label: 'Serviços', href: '/servicos' },
  { label: 'Produtos', href: '/produtos' },
  { label: 'Participar', href: '/cadastro' },
] as const;

export const FOOTER_NAV = [
  [{ label: 'Quero participar', href: '/cadastro' }, { label: 'Bússola do Criador 360°', href: '/diagnostico' }, { label: 'Metodologia ROTA', href: '/metodologia' }, { label: 'ROTA Academy', href: '/academy' }, { label: 'Semana da Vitrine', href: '/semana-da-vitrine' }, { label: 'Produtos', href: '/produtos' }],
  [{ label: 'Privacidade', href: '/privacidade' }, { label: 'Termos de uso', href: '/termos' }, { label: 'Meu resultado', href: '/resultado' }, { label: 'Rota Viva', href: '/minha-rota' }],
] as const;

export const ADMIN_TABS = [
  ['participantes', 'Participantes'], ['visao', 'Visão geral'], ['analytics', 'ROTA Analytics'], ['crm', 'ROTA CRM'], ['diagnosticos', 'Diagnósticos'], ['radar', 'Radar 360°'],
  ['base', 'Base de conhecimento'], ['metodologia', 'Metodologia'], ['comercial', 'Comercial'],
] as const;

export function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
}
