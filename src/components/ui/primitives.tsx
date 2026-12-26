// Primitivos de interface (mesmo conjunto do EBL OS): Button, Card, Badge, Input, Field,
// PageHeader, EmptyState, Tabs, Stat, Progress. Sem dependência de framework além do React.
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Button({ variant = 'sun', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'sun' | 'ghost' }) {
  return <button {...p} className={cx(variant === 'sun' ? 'btn-sun' : 'btn-ghost', '!py-2', className)} />;
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('card', className)}>{children}</div>;
}

export function Badge({ tone = 'default', children }: { tone?: 'default' | 'sun' | 'lilac' | 'muted'; children: ReactNode }) {
  const t = { default: '', sun: 'border-sun/60 text-sun', lilac: 'border-lilac/60 text-lilac', muted: 'border-mist/30 text-mist/60' }[tone];
  return <span className={cx('chip', t)}>{children}</span>;
}

export function Input(p: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...p} className={cx('field', p.className)} />;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="grid gap-1 text-sm"><span className="font-medium">{label}</span>{children}{hint && <span className="text-xs text-mist/50">{hint}</span>}</label>;
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1 className="mt-2 text-3xl font-bold tracking-tight">{title}</h1>{description && <div className="mt-2 text-sm text-mist/60">{description}</div>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-line p-8 text-center"><p className="font-semibold">{title}</p>{children && <div className="mt-2 text-sm text-mist/60">{children}</div>}</div>;
}

export function Tabs({ items, active, hrefFor }: { items: readonly (readonly [string, string])[]; active: string; hrefFor: (k: string) => string }) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Seções">
      {items.map(([k, l]) => <a key={k} href={hrefFor(k)} aria-current={active === k ? 'page' : undefined} className={cx('rounded-full border px-4 py-2 text-sm', active === k ? 'border-sun bg-sun/10' : 'border-line hover:border-lilac')}>{l}</a>)}
    </nav>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return <Card><p className="text-3xl font-bold">{value}</p><p className="mt-1 text-sm text-mist/60">{label}</p>{hint && <p className="mt-1 text-xs text-mist/40">{hint}</p>}</Card>;
}

export function Progress({ value, tone = 'lilac', label }: { value: number; tone?: 'lilac' | 'sun'; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 rounded-full bg-night" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={cx('h-2 rounded-full', tone === 'sun' ? 'bg-sun' : 'bg-lilac')} style={{ width: `${v}%` }} />
    </div>
  );
}
