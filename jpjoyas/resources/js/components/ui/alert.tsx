import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const tones = {
    info: 'border-line-strong bg-surface-2 text-text',
    success: 'border-success/40 bg-success/10 text-success',
    error: 'border-danger/40 bg-danger/10 text-danger',
};

export function Alert({ tone = 'info', children, className }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) {
    return (
        <div role={tone === 'error' ? 'alert' : 'status'} className={cn('rounded-card border px-4 py-3 text-sm', tones[tone], className)}>
            {children}
        </div>
    );
}
