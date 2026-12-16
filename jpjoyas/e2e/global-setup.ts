import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { E2E_ENV } from './env';

/** Recrea la base de datos de pruebas con los datos de ejemplo (DemoSeeder). */
export default function globalSetup() {
    writeFileSync(E2E_ENV.DB_DATABASE, '');
    const env = { ...process.env, ...E2E_ENV };
    execFileSync('php', ['artisan', 'migrate:fresh', '--seed', '--force', '--no-interaction'], { env, stdio: 'inherit' });
    execFileSync('php', ['artisan', 'cache:clear', '--no-interaction'], { env, stdio: 'inherit' });
}
