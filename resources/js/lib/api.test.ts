import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from './api';

function jsonResponse(status: number, body: unknown) {
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('api', () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        vi.stubGlobal('fetch', fetchMock);
        document.cookie = 'XSRF-TOKEN=token%3D123';
    });

    afterEach(() => {
        fetchMock.mockReset();
        vi.unstubAllGlobals();
        document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    });

    it('envía la cookie de sesión y el token CSRF decodificado', async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse(200, { ok: true }));

        await api('/api/admin/content/historia', { method: 'PUT', body: { html: '<p>x</p>' } });

        const [, init] = fetchMock.mock.calls[0];
        expect(init.credentials).toBe('same-origin');
        expect(init.headers['X-XSRF-TOKEN']).toBe('token=123');
        expect(init.headers['Content-Type']).toBe('application/json');
        expect(init.body).toBe(JSON.stringify({ html: '<p>x</p>' }));
    });

    it('renueva el token y reintenta una vez si recibe 419', async () => {
        fetchMock
            .mockResolvedValueOnce(new Response(null, { status: 419 }))
            .mockResolvedValueOnce(new Response(null, { status: 204 }))
            .mockResolvedValueOnce(jsonResponse(200, { saved: true }));

        const result = await api('/api/admin/blog', { method: 'POST', body: {} });

        expect(fetchMock.mock.calls.map((c) => c[0])).toEqual(['/api/admin/blog', '/sanctum/csrf-cookie', '/api/admin/blog']);
        expect(result).toEqual({ saved: true });
    });

    it('expone los errores de validación por campo', async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse(422, { message: 'Datos inválidos', errors: { title: ['El título es obligatorio.', 'Otro'] } }));

        const error = (await api('/api/admin/blog', { method: 'POST', body: {} }).catch((e: unknown) => e)) as ApiError;

        expect(error).toBeInstanceOf(ApiError);
        expect(error.status).toBe(422);
        expect(error.fieldErrors).toEqual({ title: 'El título es obligatorio.' });
    });

    it('no envía cuerpo ni Content-Type en GET', async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse(200, []));
        await api('/api/blog');
        const [, init] = fetchMock.mock.calls[0];
        expect(init.body).toBeUndefined();
        expect(init.headers['Content-Type']).toBeUndefined();
    });
});
