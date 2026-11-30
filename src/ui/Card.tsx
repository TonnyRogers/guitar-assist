import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/lib/format';
import s from './Card.module.css';

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'section' | 'article' | 'div';
  padded?: boolean;
  children: ReactNode;
}

export function Card({ as: Tag = 'div', padded = true, className, children, ...rest }: CardProps) {
  return (
    <Tag className={cx(s.card, padded && s.padded, className)} {...rest}>
      {children}
    </Tag>
  );
}

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  id?: string;
}

export function SectionHeader({ eyebrow, title, description, actions, id }: SectionHeaderProps) {
  return (
    <header className={s.sectionHeader}>
      <div className={s.sectionText}>
        {eyebrow && <span className={s.eyebrow}>{eyebrow}</span>}
        <h2 id={id} className={s.sectionTitle}>
          {title}
        </h2>
        {description && <p className={s.sectionDescription}>{description}</p>}
      </div>
      {actions && <div className={s.sectionActions}>{actions}</div>}
    </header>
  );
}

export function PageHeader({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <header className={s.pageHeader}>
      <span className={s.eyebrow}>{eyebrow}</span>
      <h1 className={s.pageTitle}>{title}</h1>
      <p className={s.pageLead}>{lead}</p>
    </header>
  );
}
