import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '@/lib/format';
import { Icon, type IconName } from './Icon';
import s from './Button.module.css';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
  icon?: IconName;
  iconOnly?: boolean;
  children?: ReactNode;
}

export function Button({ variant = 'secondary', size = 'md', icon, iconOnly, className, children, ...rest }: Props) {
  return (
    <button type="button" className={cx(s.button, s[variant], s[size], iconOnly && s.iconOnly, className)} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {iconOnly ? <span className="visually-hidden">{children}</span> : children}
    </button>
  );
}
