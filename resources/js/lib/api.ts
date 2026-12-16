/**
 * Cliente HTTP de la SPA.
 *
 * La SPA y la API comparten dominio: la sesión vive en una cookie de Laravel y
 * cada petición que modifica datos envía el token CSRF que Laravel deja en la
 * cookie XSRF-TOKEN (protección "double submit" de Sanctum).
 */

export class ApiError extends Error {
    constructor(
        public readonly status: number,
        public readonly data: { message?: string; errors?: Record<string, string[]>; code?: string } | null,
        message: string,
    ) {
        super(message);
        this.name = 'ApiError';
    }

    /** Primer mensaje de validación por campo, listo para mostrar en formularios. */
    get fieldErrors(): Record<string, string> {
        const out: Record<string, string> = {};
        for (const [field, messages] of Object.entries(this.data?.errors ?? {})) {
            if (messages.length > 0) out[field] = messages[0];
        }
        return out;
    }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions {
    method?: Method;
    body?: unknown;
    signal?: AbortSignal;
}

export function readCookie(name: string): string | null {
    const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

async function refreshCsrfCookie(): Promise<void> {
    await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
}

async function send(path: string, { method = 'GET', body, signal }: RequestOptions): Promise<Response> {
    const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    };
    let payload: BodyInit | undefined;

    if (body instanceof FormData) {
        payload = body;
    } else if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        payload = JSON.stringify(body);
    }

    const token = readCookie('XSRF-TOKEN');
    if (token) headers['X-XSRF-TOKEN'] = token;

    return fetch(path, { method, headers, body: payload, credentials: 'same-origin', signal });
}

export async function api<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
    const method = options.method ?? 'GET';

    if (method !== 'GET' && !readCookie('XSRF-TOKEN')) {
        await refreshCsrfCookie();
    }

    let response = await send(path, options);

    // 419: el token CSRF expiró (p. ej., la pestaña quedó abierta). Se renueva una vez.
    if (response.status === 419) {
        await refreshCsrfCookie();
        response = await send(path, options);
    }

    if (response.status === 204) return undefined as T;

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
        throw new ApiError(response.status, data, data?.message ?? response.statusText);
    }

    return data as T;
}
