import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { meQueryKey } from '@/features/auth/api';
import type { User } from '@/lib/types';
import AdminLayout from './admin-layout';

const baseUser: User = {
    id: 1,
    name: 'JP',
    username: 'jp',
    email: 'jp@example.com',
    is_admin: true,
    email_verified: true,
    two_factor_enabled: true,
};

function renderWithUser(user: User | null) {
    const client = new QueryClient();
    client.setQueryData(meQueryKey, user);
    const router = createMemoryRouter(
        [
            { path: '/admin', element: <AdminLayout />, children: [{ index: true, element: <p>Panel</p> }] },
            { path: '/login', element: <p>Login</p> },
        ],
        { initialEntries: ['/admin'] },
    );
    render(
        <QueryClientProvider client={client}>
            <RouterProvider router={router} />
        </QueryClientProvider>,
    );
}

describe('AdminLayout', () => {
    it('envía a los visitantes al login', () => {
        renderWithUser(null);
        expect(screen.getByText('Login')).toBeInTheDocument();
    });

    it('niega el acceso a clientes', () => {
        renderWithUser({ ...baseUser, is_admin: false });
        expect(screen.getByRole('heading', { name: 'Sin acceso' })).toBeInTheDocument();
        expect(screen.queryByText('Panel')).not.toBeInTheDocument();
    });

    it('exige la verificación en dos pasos al administrador', () => {
        renderWithUser({ ...baseUser, two_factor_enabled: false });
        expect(screen.getByRole('link', { name: 'Configurar ahora' })).toHaveAttribute('href', '/profile#seguridad');
        expect(screen.queryByText('Panel')).not.toBeInTheDocument();
    });

    it('muestra el dashboard al administrador con 2FA', () => {
        renderWithUser(baseUser);
        expect(screen.getByText('Panel')).toBeInTheDocument();
        expect(screen.getByRole('navigation', { name: 'Dashboard' })).toBeInTheDocument();
    });
});
