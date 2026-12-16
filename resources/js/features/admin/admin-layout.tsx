import { ArrowLeft, FileText, History, LayoutDashboard, PenLine } from 'lucide-react';
import { Link, NavLink, Navigate, Outlet } from 'react-router';
import { PageLoading } from '@/components/layout/page-state';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Surface } from '@/components/ui/card';
import { useMe } from '@/features/auth/api';
import { cn } from '@/lib/utils';

const NAV = [
    { to: '/admin', label: 'Inicio', icon: LayoutDashboard, end: true },
    { to: '/admin/contenido/descripcion', label: 'Presentación', icon: PenLine },
    { to: '/admin/contenido/historia', label: 'Quién soy', icon: PenLine },
    { to: '/admin/blog', label: 'Publicaciones', icon: FileText },
    { to: '/admin/actividad', label: 'Actividad', icon: History },
];

/**
 * Marco del dashboard. Solo el administrador entra, y solo con la
 * verificación en dos pasos activa (el servidor también lo exige).
 */
export default function AdminLayout() {
    const { data: user, isPending } = useMe();

    if (isPending) return <PageLoading />;
    if (!user) return <Navigate to="/login" replace state={{ from: '/admin' }} />;
    if (!user.is_admin) {
        return (
            <Surface className="mx-auto mt-10 max-w-xl text-center">
                <h1 className="font-display text-4xl text-silver-900">Sin acceso</h1>
                <p className="mt-3 text-silver-800">Esta sección es solo para la administración del sitio.</p>
                <Button asChild className="mt-6">
                    <Link to="/">Volver al inicio</Link>
                </Button>
            </Surface>
        );
    }
    if (!user.two_factor_enabled) {
        return (
            <Surface className="mx-auto mt-10 max-w-xl space-y-4 text-center">
                <h1 className="font-display text-4xl text-silver-900">Activa la verificación en dos pasos</h1>
                <Alert>Para proteger el sitio, el dashboard requiere un código de tu teléfono al iniciar sesión.</Alert>
                <Button asChild>
                    <Link to="/profile#seguridad">Configurar ahora</Link>
                </Button>
            </Surface>
        );
    }

    return (
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
            <aside>
                <nav aria-label="Dashboard" className="rounded-2xl bg-silver-100/95 p-3">
                    <ul className="flex gap-1 overflow-x-auto md:flex-col">
                        {NAV.map(({ to, label, icon: Icon, end }) => (
                            <li key={to}>
                                <NavLink
                                    to={to}
                                    end={end}
                                    className={({ isActive }) =>
                                        cn(
                                            'flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-silver-800 hover:bg-silver-200',
                                            isActive && 'bg-silver-900 text-silver-50 hover:bg-silver-900',
                                        )
                                    }
                                >
                                    <Icon className="size-4" aria-hidden /> {label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                    <Link to="/" className="mt-3 hidden items-center gap-2 px-3 text-xs text-silver-700 hover:underline md:flex">
                        <ArrowLeft className="size-3" aria-hidden /> Ver el sitio
                    </Link>
                </nav>
            </aside>
            <Surface className="min-w-0">
                <Outlet />
            </Surface>
        </div>
    );
}
