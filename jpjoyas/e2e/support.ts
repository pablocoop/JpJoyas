import { createHmac } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect, type APIRequestContext, type Page } from '@playwright/test';

/** Cuentas creadas por DemoSeeder. */
export const ADMIN = { email: 'admin@jpjoyas.test', password: 'password', totpSecret: 'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP' };
export const CUSTOMER = { email: 'cliente@jpjoyas.test', password: 'password' };

/** Sesiones guardadas por auth.setup.ts. */
export const AUTH_DIR = path.resolve('e2e/.auth');
export const ADMIN_STATE = path.join(AUTH_DIR, 'admin.json');
export const CUSTOMER_STATE = path.join(AUTH_DIR, 'customer.json');
const TOTP_COUNTER_FILE = path.join(AUTH_DIR, 'totp-counter');

const TOTP_PERIOD_MS = 30_000;

function base32Decode(input: string): Buffer {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bits = '';
    for (const char of input.replace(/=+$/, '').toUpperCase()) {
        bits += alphabet.indexOf(char).toString(2).padStart(5, '0');
    }
    const bytes = bits.match(/.{8}/g) ?? [];
    return Buffer.from(bytes.map((b) => parseInt(b, 2)));
}

/** Código TOTP (RFC 6238, 30 s, 6 dígitos) como el de una app de autenticación. */
export function totp(secret: string, counter: number): string {
    const message = Buffer.alloc(8);
    message.writeBigUInt64BE(BigInt(counter));
    const hmac = createHmac('sha1', base32Decode(secret)).update(message).digest();
    const offset = hmac[hmac.length - 1] & 0x0f;
    const code = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
    return code.toString().padStart(6, '0');
}

/**
 * Código TOTP del admin que aún no se ha usado. Fortify rechaza reutilizar un
 * código, así que si el de esta ventana de 30 s ya se usó, espera la siguiente.
 */
export async function freshAdminCode(): Promise<string> {
    mkdirSync(AUTH_DIR, { recursive: true });
    const last = existsSync(TOTP_COUNTER_FILE) ? Number(readFileSync(TOTP_COUNTER_FILE, 'utf8')) : -1;
    let counter = Math.floor(Date.now() / TOTP_PERIOD_MS);
    if (counter <= last) {
        await new Promise((resolve) => setTimeout(resolve, (last + 1) * TOTP_PERIOD_MS - Date.now() + 500));
        counter = Math.floor(Date.now() / TOTP_PERIOD_MS);
    }
    writeFileSync(TOTP_COUNTER_FILE, String(counter));
    return totp(ADMIN.totpSecret, counter);
}

/** Código inválido con seguridad (distinto del de la ventana actual y las vecinas). */
export function wrongAdminCode(): string {
    const counter = Math.floor(Date.now() / TOTP_PERIOD_MS);
    const valid = new Set([-1, 0, 1].map((d) => totp(ADMIN.totpSecret, counter + d)));
    return ['000000', '111111', '222222'].find((c) => !valid.has(c)) ?? '333333';
}

export async function login(page: Page, email: string, password: string) {
    await page.goto('/login');
    await page.getByLabel('Correo electrónico').fill(email);
    await page.getByLabel('Contraseña').fill(password);
    await page.getByRole('button', { name: 'Ingresar' }).click();
}

export async function loginAsAdmin(page: Page) {
    await login(page, ADMIN.email, ADMIN.password);
    await page.getByLabel('Código', { exact: true }).fill(await freshAdminCode());
    await page.getByRole('button', { name: 'Verificar' }).click();
    await expect(page.getByText('Sesión iniciada.')).toBeVisible();
}

export async function loginAsCustomer(page: Page) {
    await login(page, CUSTOMER.email, CUSTOMER.password);
    await expect(page.getByText('Sesión iniciada.')).toBeVisible();
}

/** Abre el menú en pantallas pequeñas (en escritorio la navegación ya está visible). */
export async function openMenuIfCollapsed(page: Page) {
    const menu = page.getByRole('button', { name: 'Abrir menú' });
    if (await menu.isVisible()) await menu.click();
}

/** Encabezados para llamar a la API con la sesión del contexto (token CSRF de la cookie). */
export async function apiHeaders(request: APIRequestContext): Promise<Record<string, string>> {
    const state = await request.storageState();
    const token = state.cookies.find((c) => c.name === 'XSRF-TOKEN')?.value ?? '';
    const base = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8123';
    return { Accept: 'application/json', 'X-XSRF-TOKEN': decodeURIComponent(token), Referer: `${base}/` };
}
