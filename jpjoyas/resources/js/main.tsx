import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { router } from '@/app/router';
import { FlashMessages } from '@/components/layout/flash-messages';
import { queryClient } from '@/lib/query-client';

const root = document.getElementById('root');
if (!root) throw new Error('No se encontró el elemento #root.');

createRoot(root).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <FlashMessages />
            <RouterProvider router={router} />
        </QueryClientProvider>
    </StrictMode>,
);
