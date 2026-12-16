import { expect, test } from '@playwright/test';
import { ADMIN, freshAdminCode, login, openMenuIfCollapsed, wrongAdminCode } from './support';

test.describe('Cuentas', () => {
    test('E2E-03 registro, cierre de sesión e inicio de sesión', async ({ page }, testInfo) => {
        const id = `${testInfo.project.name}${Date.now()}`.replace(/[^a-z0-9]/gi, '').toLowerCase();
        const email = `${id}@example.com`;

        await page.goto('/register');
        await page.getByLabel('Nombre', { exact: true }).fill('Cliente E2E');
        await page.getByLabel('Nombre de usuario').fill(id.slice(0, 40));
        await page.getByLabel('Correo electrónico').fill(email);
        await page.getByLabel('Contraseña', { exact: true }).fill('clave-segura-123');
        await page.getByLabel('Repite la contraseña').fill('clave-segura-123');
        await page.getByRole('button', { name: 'Crear cuenta' }).click();

        await expect(page).toHaveURL(/\/profile$/);
        await expect(page.getByRole('heading', { name: 'Mi perfil' })).toBeVisible();

        await openMenuIfCollapsed(page);
        await page.getByRole('button', { name: 'Cerrar sesión' }).click();
        await expect(page).toHaveURL(/\/$/);
        await expect(page.getByText('Sesión cerrada.')).toBeVisible();

        await login(page, email, 'clave-segura-123');
        await expect(page.getByText('Sesión iniciada.')).toBeVisible();
        await expect(page).toHaveURL(/\/$/);
        await page.goto('/profile');
        await expect(page.getByLabel('Correo electrónico')).toHaveValue(email);
    });

    test('E2E-04 el admin necesita el código de verificación en dos pasos', async ({ page }) => {
        await login(page, ADMIN.email, ADMIN.password);
        await expect(page.getByRole('heading', { name: 'Verificación' })).toBeVisible();

        await page.getByLabel('Código', { exact: true }).fill(wrongAdminCode());
        await page.getByRole('button', { name: 'Verificar' }).click();
        await expect(page.getByText('El código de verificación no es válido.')).toBeVisible();

        await page.getByLabel('Código', { exact: true }).fill(await freshAdminCode());
        await page.getByRole('button', { name: 'Verificar' }).click();
        await expect(page.getByText('Sesión iniciada.')).toBeVisible();

        await page.goto('/admin');
        await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    });
});
