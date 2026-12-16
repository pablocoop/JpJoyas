import { test as setup } from '@playwright/test';
import { ADMIN_STATE, CUSTOMER_STATE, loginAsAdmin, loginAsCustomer } from './support';

setup('sesión de administrador', async ({ page }) => {
    await loginAsAdmin(page);
    await page.context().storageState({ path: ADMIN_STATE });
});

setup('sesión de cliente', async ({ page }) => {
    await loginAsCustomer(page);
    await page.context().storageState({ path: CUSTOMER_STATE });
});
