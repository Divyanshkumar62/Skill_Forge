import React from 'react';
import { cn } from '../../lib/cn';

export type BadgeVariant =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'gold'
  | 'warning'
  | 'danger'
  | 'info'
  | 'outline'
  | 'rarity-common'
  | 'rarity-rare'
  | 'rarity-epic'
  | 'rarity-legendary'
  | 'rarity-mythic'
  | 'rarity-divine';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'border-border bg-surface-2 text-muted',
  accent: 'border-accent/40 bg-accent/15 text-accent-bright',
  success: 'border-success/30 bg-success/10 text-success',
  gold: 'border-gold/30 bg-gold/10 text-gold',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  info: 'border-info/30 bg-info/10 text-info',
  outline: 'border-border-strong bg-transparent text-foreground-secondary',
  'rarity-common': 'border-rarity-common/30 bg-rarity-common/10 text-rarity-common',
  'rarity-rare': 'border-rarity-rare/30 bg-rarity-rare/10 text-rarity-rare',
  'rarity-epic': 'border-rarity-epic/30 bg-rarity-epic/10 text-rarity-epic',
  'rarity-legendary': 'border-rarity-legendary/30 bg-rarity-legendary/10 text-rarity-legendary',
  'rarity-mythic': 'border-rarity-mythic/30 bg-rarity-mythic/10 text-rarity-mythic',
  'rarity-divine': 'border-rarity-divine/30 bg-rarity-divine/10 text-rarity-divine',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-2xs font-semibold leading-4',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}
