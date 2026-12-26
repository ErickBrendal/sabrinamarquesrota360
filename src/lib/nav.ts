// Navegação central (padrão EBL OS: NAV, MOBILE_TABS e isActive em src/lib/nav.ts).
export const NAV = [
  { label: 'Metodologia', href: '/metodologia' },
  { label: 'Mentores', href: '/mentores' },
  { label: 'Serviços', href: '/servicos' },
  { label: 'Produtos', href: '/produtos' },
] as const;

export const FOOTER_NAV = [
  [{ label: 'Bússola do Criador 360°', href: '/diagnostico' }, { label: 'Metodologia ROTA', href: '/metodologia' }, { label: 'Produtos', href: '/produtos' }],
  [{ label: 'Privacidade', href: '/privacidade' }, { label: 'Termos de uso', href: '/termos' }, { label: 'Meu resultado', href: '/resultado' }],
] as const;

export const ADMIN_TABS = [
  ['visao', 'Visão geral'], ['diagnosticos', 'Diagnósticos'], ['oportunidades', 'Oportunidades'], ['radar', 'Radar TikTok'],
  ['base', 'Base de conhecimento'], ['metodologia', 'Metodologia'], ['comercial', 'Comercial'],
] as const;

export function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
}
