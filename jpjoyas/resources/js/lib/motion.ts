/**
 * Escala de movimiento del sistema de diseño (docs/design-system.md §5).
 *
 * Los mismos valores están como variables CSS en resources/css/app.css;
 * motion.test.ts verifica que coincidan. Los componentes que animan con la
 * Web Animations API leen de aquí en vez de escribir números sueltos.
 */

export const DURATION_MS = {
    fast: 160,
    base: 250,
    slow: 400,
    gem: 850,
    reveal: 700,
} as const;

export type DurationName = keyof typeof DURATION_MS;

/** Giro de la gema, con rebote. */
export const EASE = 'cubic-bezier(0.45, 1.3, 0.4, 1)';

/** Entradas, paneles y aparición de los capítulos. */
export const EASE_OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

/** Nombre de la variable CSS de cada duración (p. ej., `--duration-fast`). */
export function durationVar(name: DurationName): string {
    return `--duration-${name}`;
}

/** Duración efectiva: 0 cuando el usuario pide movimiento reducido. */
export function effectiveDuration(name: DurationName, reducedMotion: boolean): number {
    return reducedMotion ? 0 : DURATION_MS[name];
}
