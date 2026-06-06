import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';

import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-colors outline-none disabled:pointer-events-none disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-4',
  {
    variants: {
      variant: {
        default: 'rounded-full bg-ink px-5 text-white hover:bg-black',
        inverse: 'rounded-full border border-white bg-white px-5 text-[#17171c] hover:border-stone hover:bg-stone',
        outline: 'rounded-full border border-border bg-transparent px-5 text-ink hover:border-ink hover:bg-stone/70',
        ghost: 'rounded-md px-3 text-ink hover:bg-stone',
        coral: 'rounded-full bg-coral px-5 text-ink hover:bg-coral-soft',
        link: 'rounded-none px-0 text-ink underline decoration-border underline-offset-4 hover:decoration-ink',
      },
      size: {
        default: 'h-11',
        sm: 'h-9 px-4 text-xs',
        lg: 'h-13 px-7 text-base',
        icon: 'size-11 rounded-full p-0',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props} />;
  },
);
Button.displayName = 'Button';

export { buttonVariants };
