import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Surface } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';

export function PageLoading() {
    return (
        <div className="flex min-h-[40vh] items-center justify-center">
            <Spinner />
        </div>
    );
}

export function PageError({ message = 'No pudimos cargar esta página.', onRetry }: { message?: string; onRetry?: () => void }) {
    return (
        <Surface className="mx-auto mt-10 max-w-xl text-center">
            <p className="text-silver-900">{message}</p>
            {onRetry && (
                <Button className="mt-4" variant="secondary" onClick={onRetry}>
                    Reintentar
                </Button>
            )}
        </Surface>
    );
}

export function NotFoundPage() {
    return (
        <Surface className="mx-auto mt-10 max-w-xl text-center">
            <h1 className="font-display text-4xl text-silver-900">Página no encontrada</h1>
            <p className="mt-3 text-silver-800">La dirección que buscas no existe o cambió.</p>
            <Button asChild className="mt-6">
                <Link to="/">Volver al inicio</Link>
            </Button>
        </Surface>
    );
}
