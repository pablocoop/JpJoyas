let destination: string | null = null;

/** Indica a dónde ir cuando el visitante termine de iniciar sesión o registrarse. */
export function setDestinationAfterSignIn(path: string) {
    destination = path;
}

/** Devuelve (y olvida) el destino pendiente. */
export function takeDestinationAfterSignIn(): string {
    const to = destination ?? '/';
    destination = null;
    return to;
}
