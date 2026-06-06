import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em]',
  {
    variants: {
      variant: {
        neutral: 'bg-stone text-slate',
        dark: 'bg-ink text-white',
        issue: 'bg-coral/15 text-[#a43d26]',
        opportunity: 'bg-pale-green text-deep-green',
        competitor: 'bg-pale-blue text-action-blue',
        outline: 'border border-border bg-white text-slate',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
