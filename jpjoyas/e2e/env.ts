import path from 'node:path';

export const E2E_PORT = 8123;

/** Entorno de la aplicación durante las pruebas end-to-end. */
export const E2E_ENV: Record<string, string> = {
    APP_ENV: 'e2e',
    APP_DEBUG: 'true',
    APP_URL: `http://127.0.0.1:${E2E_PORT}`,
    DB_CONNECTION: 'sqlite',
    DB_DATABASE: path.resolve('database/e2e.sqlite'),
    SESSION_DRIVER: 'database',
    CACHE_STORE: 'file',
    QUEUE_CONNECTION: 'sync',
    MAIL_MAILER: 'log',
    SANCTUM_STATEFUL_DOMAINS: `127.0.0.1:${E2E_PORT},localhost:${E2E_PORT}`,
    GOOGLE_ANALYTICS_ID: '',
    APP_LOCALE: 'es',
};
