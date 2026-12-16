import { defineConfig, devices } from '@playwright/test';
import { E2E_ENV, E2E_PORT } from './e2e/env';

/**
 * Pruebas end-to-end. Levantan la aplicación con PHP (servidor embebido) y
 * una base SQLite propia, recreada en cada ejecución (e2e/global-setup.ts).
 *
 *   npm run build && npm run e2e         suite completa
 *   npm run e2e:smoke                    solo @smoke
 *   E2E_BASE_URL=https://jpjoyas.cl npm run e2e:smoke        contra el sitio publicado (solo lectura)
 *
 * E2E_CHROMIUM_PATH permite usar un Chromium ya instalado.
 */
const remote = process.env.E2E_BASE_URL;
const baseURL = remote ?? `http://127.0.0.1:${E2E_PORT}`;
const chromiumPath = process.env.E2E_CHROMIUM_PATH;
const chromiumLaunch = chromiumPath ? { launchOptions: { executablePath: chromiumPath } } : {};

export default defineConfig({
    testDir: './e2e',
    fullyParallel: false,
    workers: 1,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
    globalSetup: remote ? undefined : './e2e/global-setup.ts',
    use: {
        baseURL,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        locale: 'es-CL',
        timezoneId: 'America/Santiago',
    },
    // Contra un entorno desplegado (E2E_BASE_URL) no hay cuentas de ejemplo:
    // se omite el inicio de sesión previo y solo corren pruebas de lectura (@smoke).
    projects: [
        ...(remote ? [] : [{ name: 'setup', testMatch: /auth\.setup\.ts/, use: { ...devices['Desktop Chrome'], ...chromiumLaunch } }]),
        { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], ...chromiumLaunch }, dependencies: remote ? [] : ['setup'] },
        { name: 'mobile-chrome', use: { ...devices['Pixel 7'], ...chromiumLaunch }, dependencies: remote ? [] : ['setup'] },
        { name: 'mobile-webkit', use: { ...devices['iPhone 14'] }, dependencies: remote ? [] : ['setup'] },
    ],
    webServer: remote
        ? undefined
        : {
              // El router de Laravel para el servidor embebido usa el directorio actual como raíz pública.
              command: `php -S 127.0.0.1:${E2E_PORT} ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php`,
              cwd: 'public',
              url: `http://127.0.0.1:${E2E_PORT}/up`,
              reuseExistingServer: !process.env.CI,
              env: E2E_ENV,
              stdout: 'ignore',
              stderr: 'pipe',
          },
});
