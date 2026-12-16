import { Navigate, createBrowserRouter, useParams, useRouteError } from 'react-router';
import { NotFoundPage, PageError } from '@/components/layout/page-state';
import { RequireAuth, RequireGuest } from '@/features/auth/guards';
import { BlogIndexPage } from '@/features/blog/blog-index-page';
import { BlogPostPage } from '@/features/blog/blog-post-page';
import { HomePage } from '@/features/home/home-page';
import { PublicLayout } from './public-layout';

function RouteError() {
    const error = useRouteError();
    console.error(error);
    return <PageError message="Algo salió mal al mostrar esta página." onRetry={() => window.location.reload()} />;
}

/** Dirección antigua del editor de contenido → dashboard. */
function LegacyContentRedirect() {
    const { section } = useParams();
    return <Navigate to={`/admin/contenido/${section ?? ''}`} replace />;
}

// Las pantallas de cuenta y el dashboard se descargan solo cuando se visitan,
// para que el sitio público cargue rápido en el teléfono.
const lazyDefault = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default });

function lazyPage<M extends Record<string, unknown>>(load: () => Promise<M>, name: keyof M, guard?: 'auth' | 'guest') {
    return async () => {
        const Page = (await load())[name] as React.ComponentType;
        const Guard = guard === 'auth' ? RequireAuth : guard === 'guest' ? RequireGuest : null;
        return { Component: Guard ? () => <Guard><Page /></Guard> : Page };
    };
}

export const router = createBrowserRouter([
    {
        element: <PublicLayout />,
        errorElement: <RouteError />,
        children: [
            { index: true, element: <HomePage /> },
            { path: 'blog', element: <BlogIndexPage /> },
            { path: 'blog/:slug', element: <BlogPostPage /> },
            { path: 'login', lazy: lazyPage(() => import('@/features/auth/login-page'), 'LoginPage', 'guest') },
            { path: 'register', lazy: lazyPage(() => import('@/features/auth/register-page'), 'RegisterPage', 'guest') },
            { path: 'forgot-password', lazy: lazyPage(() => import('@/features/auth/password-reset-pages'), 'ForgotPasswordPage', 'guest') },
            { path: 'reset-password/:token', lazy: lazyPage(() => import('@/features/auth/password-reset-pages'), 'ResetPasswordPage') },
            { path: 'profile', lazy: lazyPage(() => import('@/features/auth/profile-page'), 'ProfilePage', 'auth') },
            { path: 'dashboard', element: <Navigate to="/" replace /> },
            { path: 'contenido/:section/editar', element: <LegacyContentRedirect /> },
            {
                path: 'admin',
                lazy: lazyDefault(() => import('@/features/admin/admin-layout')),
                children: [
                    { index: true, lazy: lazyDefault(() => import('@/features/admin/admin-home-page')) },
                    { path: 'contenido/:section', lazy: lazyDefault(() => import('@/features/admin/content/content-editor-page')) },
                    { path: 'blog', lazy: lazyDefault(() => import('@/features/admin/blog/blog-list-page')) },
                    { path: 'blog/nuevo', lazy: lazyDefault(() => import('@/features/admin/blog/blog-editor-page')) },
                    { path: 'blog/:id/editar', lazy: lazyDefault(() => import('@/features/admin/blog/blog-editor-page')) },
                    { path: 'actividad', lazy: lazyDefault(() => import('@/features/admin/activity-page')) },
                ],
            },
            { path: '*', element: <NotFoundPage /> },
        ],
    },
]);
