import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'bg-surface-elevated text-muted-foreground ring-1 ring-border',
        success: 'bg-success/10 text-success ring-1 ring-success/25',
        warning: 'bg-warning/10 text-warning ring-1 ring-warning/25',
        danger: 'bg-danger/10 text-danger ring-1 ring-danger/25',
        primary: 'bg-primary-soft text-[#c4b5fd] ring-1 ring-primary/30',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);

export interface BadgeProps extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
