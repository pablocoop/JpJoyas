import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn('rounded-(--radius-card) border border-silver-400/60 bg-silver-200 p-6 shadow-(--shadow-card)', className)}
            {...props}
        />
    );
}

/** Contenedor translúcido principal de cada página (mantiene la estética del sitio). */
export function Surface({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('rounded-2xl bg-silver-300/75 p-5 backdrop-blur sm:p-8', className)} {...props} />;
}
