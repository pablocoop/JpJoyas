import { LayoutDashboard, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { logout, meQueryKey, useMe } from '@/features/auth/api';
import { cn } from '@/lib/utils';
import { useFlash } from '@/stores/flash';

const NAV = [
    { to: '/', label: 'Inicio', end: true },
    { to: '/#presentacion', label: 'Presentación' },
    { to: '/#historia', label: 'Quién soy' },
    { to: '/blog', label: 'Datos' },
];

export function SiteHeader() {
    const [open, setOpen] = useState(false);
    const { data: user } = useMe();
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const flash = useFlash((s) => s.push);

    async function handleLogout() {
        setOpen(false);
        // Se sale primero de la página actual: si es protegida y la sesión se
        // cierra antes, redirigiría al login en vez de al inicio.
        await navigate('/');
        await logout();
        queryClient.setQueryData(meQueryKey, null);
        queryClient.removeQueries({ predicate: (q) => q.queryKey[0] === 'admin' });
        flash('Sesión cerrada.');
    }

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        cn('rounded-md px-3 py-2 text-sm font-medium text-text hover:bg-surface-2', isActive && 'bg-surface-2 text-text');

    return (
        <header className="sticky top-0 z-40 border-b border-line bg-bg-deep/95">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
                <Link to="/" className="flex items-center gap-3" aria-label="JP Joyas, inicio">
                    <span className="jp-logo w-14" aria-hidden />
                    <span className="font-display text-2xl text-text">JP Joyas</span>
                </Link>

                <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
                    {NAV.map((item) => (
                        <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="hidden items-center gap-2 md:flex">
                    {user ? (
                        <>
                            {user.is_admin && (
                                <NavLink to="/admin" className={linkClass}>
                                    <span className="inline-flex items-center gap-1.5">
                                        <LayoutDashboard className="size-4" aria-hidden /> Dashboard
                                    </span>
                                </NavLink>
                            )}
                            <NavLink to="/profile" className={linkClass}>
                                <span className="inline-flex items-center gap-1.5">
                                    <UserIcon className="size-4" aria-hidden /> {user.name}
                                </span>
                            </NavLink>
                            <button type="button" onClick={handleLogout} className="rounded-md p-2 text-muted hover:bg-surface-2" aria-label="Cerrar sesión">
                                <LogOut className="size-4" />
                            </button>
                        </>
                    ) : (
                        <NavLink to="/login" className={linkClass}>
                            Iniciar sesión
                        </NavLink>
                    )}
                </div>

                <button
                    type="button"
                    className="rounded-md p-2 text-text hover:bg-surface-2 md:hidden"
                    aria-expanded={open}
                    aria-controls="mobile-nav"
                    aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
                    onClick={() => setOpen((v) => !v)}
                >
                    {open ? <X className="size-5" /> : <Menu className="size-5" />}
                </button>
            </div>

            {open && (
                <nav id="mobile-nav" aria-label="Principal" className="border-t border-line px-4 pb-4 md:hidden">
                    <ul className="flex flex-col gap-1 pt-2">
                        {NAV.map((item) => (
                            <li key={item.to}>
                                <NavLink to={item.to} end={item.end} className={linkClass} onClick={() => setOpen(false)}>
                                    {item.label}
                                </NavLink>
                            </li>
                        ))}
                        {user?.is_admin && (
                            <li>
                                <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>
                                    Dashboard
                                </NavLink>
                            </li>
                        )}
                        {user ? (
                            <>
                                <li>
                                    <NavLink to="/profile" className={linkClass} onClick={() => setOpen(false)}>
                                        Mi perfil
                                    </NavLink>
                                </li>
                                <li>
                                    <button type="button" onClick={handleLogout} className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-text hover:bg-surface-2">
                                        Cerrar sesión
                                    </button>
                                </li>
                            </>
                        ) : (
                            <li>
                                <NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>
                                    Iniciar sesión
                                </NavLink>
                            </li>
                        )}
                    </ul>
                </nav>
            )}
        </header>
    );
}
