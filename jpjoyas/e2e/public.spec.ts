import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Sitio público', () => {
    test('E2E-01 el inicio muestra presentación, historia y publicaciones @smoke', async ({ page }) => {
        await page.goto('/');

        await expect(page.getByRole('heading', { name: 'JP Joyas', level: 1 })).toBeVisible();
        await expect(page.locator('#presentacion')).toContainText('Joyería online de Villarrica');
        // El texto de "Quién soy" puede cambiar (E2E-06 lo edita): basta con que exista.
        await expect(page.getByRole('heading', { name: 'Quién soy' })).toBeVisible();
        await expect(page.locator('#historia .rich-content')).not.toBeEmpty();
        await expect(page.locator('#blog article').first()).toBeVisible();
        await expect(page.getByRole('link', { name: 'WhatsApp' }).first()).toHaveAttribute('href', /wa\.me/);
    });

    test('E2E-02 la navegación no recarga la página', async ({ page }) => {
        await page.goto('/');
        await page.evaluate(() => ((window as unknown as { __spa: boolean }).__spa = true));

        const nav = page.getByRole('navigation', { name: 'Principal' });
        if (await page.getByRole('button', { name: 'Abrir menú' }).isVisible()) {
            await page.getByRole('button', { name: 'Abrir menú' }).click();
        }
        await nav.getByRole('link', { name: 'Datos' }).click();
        await expect(page).toHaveURL(/\/blog$/);
        await expect(page.getByRole('heading', { name: 'Publicaciones' })).toBeVisible();

        await page.getByRole('link', { name: /^Leer más/ }).first().click();
        await expect(page).toHaveURL(/\/blog\/[a-z0-9-]+$/);
        await expect(page.locator('article h1')).toBeVisible();

        await page.goBack();
        await expect(page).toHaveURL(/\/blog$/);
        expect(await page.evaluate(() => (window as unknown as { __spa?: boolean }).__spa)).toBe(true);
    });

    test('E2E-07 las URL antiguas del blog redirigen al slug @smoke', async ({ request }) => {
        const list = await (await request.get('/api/blog')).json();
        const post = list.data[0];

        const response = await request.get(`/blog/${post.id}`, { maxRedirects: 0 });
        expect(response.status()).toBe(301);
        expect(response.headers()['location']).toMatch(new RegExp(`/blog/${post.slug}$`));
    });

    test('las páginas inexistentes muestran "Página no encontrada" con estado 404', async ({ page }) => {
        const response = await page.goto('/esta-pagina-no-existe');
        expect(response?.status()).toBe(404);
        await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
    });

    test('inicio y login sin violaciones de accesibilidad críticas', async ({ page }) => {
        for (const path of ['/', '/login']) {
            await page.goto(path);
            await page.waitForLoadState('networkidle');
            const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
            const critical = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
            expect(critical.map((v) => `${path}: ${v.id}`)).toEqual([]);
        }
    });
});
