import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn('rounded-card border border-line bg-surface p-6 shadow-card', className)}
            {...props}
        />
    );
}

/** Contenedor principal de cada página: grafito casi opaco con textura cepillada (sin desenfoque, design-system §7). */
export function Surface({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('brushed rounded-card border border-line bg-surface/90 p-5 shadow-card sm:p-8', className)} {...props} />;
}
