import type { AnchorHTMLAttributes, ReactNode } from 'react';
// Na demonstração, rotas viram âncoras simples (#metodologia, #diagnostico...).
export default function Link({ href, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode }) {
  const [path] = href.split(/[?#]/);
  const name = path === '/' ? 'inicio' : path.replace(/^\//, '').replace(/\//g, '-');
  return <a href={`#${name}`} {...rest}>{children}</a>;
}
