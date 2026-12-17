import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 rounded-btn text-sm font-semibold tracking-[0.01em] transition-[filter,background-color,border-color] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                primary: 'btn-metal',
                secondary: 'border border-line-strong bg-transparent font-medium text-text hover:bg-surface-2',
                ghost: 'font-medium text-text hover:bg-surface-2',
                danger: 'bg-danger text-bg-deep hover:brightness-105',
                link: 'font-medium text-text underline underline-offset-4 hover:text-muted',
            },
            size: {
                sm: 'h-8 px-3',
                md: 'h-10 px-4',
                lg: 'h-12 px-6 text-base',
                icon: 'size-9',
            },
        },
        defaultVariants: { variant: 'primary', size: 'md' },
    },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
    /** Renderiza el hijo (p. ej., un Link) con los estilos del botón. */
    asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, type = 'button', ...props }: ButtonProps) {
    const Component = asChild ? Slot : 'button';
    return (
        <Component
            className={cn(buttonVariants({ variant, size }), className)}
            {...(asChild ? {} : { type })}
            {...props}
        />
    );
}
