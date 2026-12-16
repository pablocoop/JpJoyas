import type { ReactNode } from 'react';
import { Surface } from '@/components/ui/card';

export function AuthCard({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
    return (
        <Surface className="mx-auto mt-6 max-w-md">
            <h1 className="text-center font-display text-4xl text-silver-900">{title}</h1>
            {description && <p className="mt-2 text-center text-sm text-silver-800">{description}</p>}
            <div className="mt-6">{children}</div>
        </Surface>
    );
}
