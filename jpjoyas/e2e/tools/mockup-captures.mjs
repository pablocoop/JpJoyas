/**
 * Capturas de referencia del mockup final (slice 2, sub-slice 2.0).
 *
 * No es parte de la suite de Playwright: se ejecuta a mano cuando cambia el mockup.
 *
 *   node e2e/tools/mockup-captures.mjs
 *   E2E_CHROMIUM_PATH=/usr/bin/chromium node e2e/tools/mockup-captures.mjs
 *
 * Lee ../docs/mockup_final.html (raíz del repositorio) y guarda JPEG en ../docs/capturas-mockup/.
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '../../..');
const mockup = pathToFileURL(resolve(repoRoot, 'docs/mockup_final.html')).href;
const outDir = resolve(repoRoot, 'docs/capturas-mockup');

const VIEWPORTS = [
    { name: '390', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
    { name: '1280', width: 1280, height: 800, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
];

/** Vistas que se capturan: selector al que se desplaza (null = arriba) y espera para animaciones. */
const SHOTS = [
    { file: '01-portada', target: null },
    { file: '02-gema-en-vuelo', target: null, heroFraction: 0.3 },
    { file: '03-vitrina', target: '#vitrina' },
    { file: '04-elegir', target: '#elegir' },
    { file: '05-datos', target: '#datos' },
    { file: '06-historia', target: '#historia' },
    { file: '07-fin-del-recorrido', target: '.loop-end' },
];

const browser = await chromium.launch(process.env.E2E_CHROMIUM_PATH ? { executablePath: process.env.E2E_CHROMIUM_PATH } : {});
await mkdir(outDir, { recursive: true });

for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: vp.deviceScaleFactor,
        isMobile: vp.isMobile,
        hasTouch: vp.hasTouch,
        reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    await page.goto(mockup);
    // El panel «Notas de la propuesta» es solo del mockup.
    await page.addStyleTag({ content: '.jp-notes { display: none !important; }' });
    await page.waitForTimeout(800);

    for (const shot of SHOTS) {
        await page.evaluate(({ target, heroFraction }) => {
            const bar = document.querySelector('.topbar').offsetHeight;
            const hero = document.querySelector('#inicio').offsetHeight;
            const top = target ? document.querySelector(target).getBoundingClientRect().top + window.scrollY - bar : hero * (heroFraction ?? 0);
            window.scrollTo({ top, behavior: 'instant' });
        }, shot);
        // Acople, giro de la gema y aparición de los capítulos (0,7 s) más margen.
        await page.waitForTimeout(1400);
        await page.screenshot({ path: resolve(outDir, `${vp.name}-${shot.file}.jpg`), type: 'jpeg', quality: 80 });
    }

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(600);
    // Página completa: todos los capítulos ya aparecieron al recorrerlos.
    await page.screenshot({ path: resolve(outDir, `${vp.name}-00-pagina-completa.jpg`), type: 'jpeg', quality: 70, fullPage: true });
    await context.close();
}

await browser.close();
console.log(`Capturas guardadas en ${outDir}`);
