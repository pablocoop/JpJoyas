import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-silver-700 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                primary: 'bg-silver-900 text-silver-50 hover:bg-silver-800',
                secondary: 'border border-silver-400 bg-silver-100 text-silver-900 hover:bg-silver-200',
                ghost: 'text-silver-800 hover:bg-silver-200',
                danger: 'bg-danger text-white hover:bg-danger/90',
                link: 'text-silver-900 underline underline-offset-4 hover:text-silver-700',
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
