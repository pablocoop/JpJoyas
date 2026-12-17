import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void): () => void {
    if (typeof window === 'undefined' || !window.matchMedia) return () => {};
    const media = window.matchMedia(QUERY);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
}

/** Si el usuario pidió movimiento reducido (se actualiza si cambia la preferencia). */
export function prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' && !!window.matchMedia?.(QUERY).matches;
}

/** Hook para componentes que animan con JavaScript (la regla CSS global cubre el resto). */
export function usePrefersReducedMotion(): boolean {
    return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}
