import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { PageLoading } from '@/components/layout/page-state';
import { useMe } from './api';
import { takeDestinationAfterSignIn } from './sign-in-destination';

/** Solo para usuarios con sesión; si no, lleva al login y vuelve después. */
export function RequireAuth({ children }: { children: ReactNode }) {
    const { data: user, isPending } = useMe();
    const location = useLocation();
    if (isPending) return <PageLoading />;
    if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
    return <>{children}</>;
}

/**
 * Solo para visitantes sin sesión (login, registro, recuperación). Cuando la
 * sesión se inicia, esta guarda hace la redirección: así no compite con la
 * navegación de la propia página.
 */
export function RequireGuest({ children }: { children: ReactNode }) {
    const { data: user, isPending } = useMe();
    if (isPending) return <PageLoading />;
    if (user) {
        return <Navigate to={takeDestinationAfterSignIn()} replace />;
    }
    return <>{children}</>;
}
