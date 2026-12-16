import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api';

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60_000,
            refetchOnWindowFocus: false,
            // No se reintentan errores del cliente (401, 403, 404, 422).
            retry: (failureCount, error) =>
                !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failureCount < 2,
        },
    },
});
