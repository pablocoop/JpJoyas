import { expect, test } from '@playwright/test';
import { ADMIN_STATE, CUSTOMER_STATE, apiHeaders } from './support';

test.describe('Dashboard: acceso', () => {
    test('E2E-05 los visitantes van al login', async ({ page }) => {
        await page.goto('/admin');
        await expect(page).toHaveURL(/\/login$/);
    });

    test.describe('como cliente', () => {
        test.use({ storageState: CUSTOMER_STATE });

        test('E2E-05 los clientes no tienen acceso', async ({ page }) => {
            await page.goto('/admin');
            await expect(page.getByRole('heading', { name: 'Sin acceso' })).toBeVisible();
        });

        test('E2E-09 un cliente no puede publicar ni subir archivos', async ({ page }) => {
            await page.goto('/admin/blog/nuevo');
            await expect(page.getByRole('heading', { name: 'Sin acceso' })).toBeVisible();

            const headers = await apiHeaders(page.request);
            const create = await page.request.post('/api/admin/blog', { headers, data: { title: 'Intruso', html: '<p>x</p>' } });
            expect(create.status()).toBe(403);

            const upload = await page.request.post('/api/admin/uploads/images', {
                headers,
                multipart: { image: { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('89504e470d0a1a0a', 'hex') } },
            });
            expect(upload.status()).toBe(403);

            const posts = await (await page.request.get('/api/blog?per_page=50')).json();
            expect(posts.data.map((p: { title: string }) => p.title)).not.toContain('Intruso');
        });
    });
});

test.describe('Dashboard: administrador', () => {
    test.use({ storageState: ADMIN_STATE });

    test('E2E-06 el admin edita "Quién soy" y queda en la actividad', async ({ page }, testInfo) => {
        const text = `Historia actualizada desde ${testInfo.project.name} ${Date.now()}`;

        await page.goto('/admin/contenido/historia');
        const editor = page.getByRole('textbox', { name: 'Quién soy' });
        await editor.click();
        await page.keyboard.press('ControlOrMeta+a');
        await page.keyboard.type(text);
        await page.getByRole('button', { name: 'Guardar' }).click();
        await expect(page.getByText('"Quién soy" actualizado.')).toBeVisible();

        await page.goto('/#historia');
        await expect(page.locator('#historia')).toContainText(text);

        await page.goto('/admin/actividad');
        await expect(page.getByTestId('activity-list')).toContainText('Actualizó "Quién soy"');
    });

    test('el admin crea una publicación con el editor', async ({ page }, testInfo) => {
        const title = `Publicación ${testInfo.project.name} ${Date.now()}`;

        await page.goto('/admin/blog/nuevo');
        await page.getByRole('textbox', { name: 'Título' }).fill(title);
        await page.getByRole('textbox', { name: 'Contenido' }).click();
        await page.keyboard.type('Contenido de prueba con plata 950.');
        await page.getByRole('button', { name: 'Publicar' }).click();

        await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();
        await expect(page.getByText('Contenido de prueba con plata 950.')).toBeVisible();
    });
});
