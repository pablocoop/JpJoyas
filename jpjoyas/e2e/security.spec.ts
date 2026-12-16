import { expect, test } from '@playwright/test';

test.describe('Seguridad', () => {
    // Nunca contra producción: si una de estas rutas volviera a existir, la
    // prueba la ejecutaría. Usar solo en local o beta.
    test('E2E-08 las rutas de mantenimiento ya no existen', async ({ request }) => {
        test.skip(Boolean(process.env.E2E_BASE_URL?.includes('://jpjoyas.cl')), 'No se ejecuta contra producción');

        const before = (await (await request.get('/api/blog')).json()).meta.total;
        for (const path of ['/run-migrations', '/artisan-cache-clear', '/log-test', '/crear-symlink']) {
            expect((await request.get(path)).status(), path).toBe(404);
        }
        const after = (await (await request.get('/api/blog')).json()).meta.total;
        expect(after).toBe(before);
    });

    test('E2E-10 cabeceras de seguridad @smoke', async ({ request }) => {
        const response = await request.get('/');
        const headers = response.headers();

        expect(headers['content-security-policy']).toContain("default-src 'self'");
        expect(headers['x-frame-options']).toBe('DENY');
        expect(headers['x-content-type-options']).toBe('nosniff');
        if (response.url().startsWith('https://')) {
            expect(headers['strict-transport-security']).toContain('max-age=');
        }
    });
});
