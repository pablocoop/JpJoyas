import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Spinner({ className, label = 'Cargando…' }: { className?: string; label?: string }) {
    return (
        <span role="status" className={cn('inline-flex items-center gap-2 text-silver-700', className)}>
            <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
            <span className="sr-only">{label}</span>
        </span>
    );
}
