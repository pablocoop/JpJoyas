import { useState } from 'react';
import { PageError, PageLoading } from '@/components/layout/page-state';
import { Button } from '@/components/ui/button';
import { useDocumentTitle } from '@/lib/use-document-title';
import { useActivity } from './api';

const timeFormatter = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' });

export default function ActivityPage() {
    useDocumentTitle('Actividad');
    const [page, setPage] = useState(1);
    const { data, isPending, isError, refetch } = useActivity(page);

    return (
        <div>
            <h1 className="font-display text-4xl text-silver-900">Actividad</h1>
            <p className="mt-2 text-sm text-silver-800">Cambios hechos desde el dashboard, del más reciente al más antiguo.</p>
            {isPending && <PageLoading />}
            {isError && <PageError onRetry={() => refetch()} />}
            {data && (
                <>
                    <ol className="mt-6 divide-y divide-silver-200 rounded-lg border border-silver-300 bg-white" data-testid="activity-list">
                        {data.data.length === 0 && <li className="px-4 py-6 text-center text-silver-700">Sin actividad registrada.</li>}
                        {data.data.map((entry) => (
                            <li key={entry.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                                <span className="text-silver-900">{entry.description}</span>
                                <span className="text-xs text-silver-600">
                                    {entry.causer ?? 'Sistema'} · <time dateTime={entry.created_at}>{timeFormatter.format(new Date(entry.created_at))}</time>
                                </span>
                            </li>
                        ))}
                    </ol>
                    {data.meta.last_page > 1 && (
                        <div className="mt-4 flex items-center justify-between">
                            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Anterior</Button>
                            <span className="text-sm text-silver-700">Página {data.meta.current_page} de {data.meta.last_page}</span>
                            <Button variant="secondary" size="sm" disabled={page >= data.meta.last_page} onClick={() => setPage((p) => p + 1)}>Siguiente</Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
