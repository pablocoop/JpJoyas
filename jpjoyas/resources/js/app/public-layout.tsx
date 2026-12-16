import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';

/** Desplaza a la sección (#ancla) o al inicio al cambiar de ruta. */
function ScrollManager() {
    const { pathname, hash } = useLocation();
    useEffect(() => {
        if (hash) {
            const target = document.getElementById(hash.slice(1));
            if (target) {
                target.scrollIntoView();
                return;
            }
        }
        window.scrollTo(0, 0);
    }, [pathname, hash]);
    return null;
}

export function PublicLayout() {
    return (
        <div className="flex min-h-screen flex-col bg-black/30">
            <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
                Saltar al contenido
            </a>
            <ScrollManager />
            <SiteHeader />
            <main id="contenido" className="flex-1 px-4 py-8">
                <Outlet />
            </main>
            <SiteFooter />
        </div>
    );
}
