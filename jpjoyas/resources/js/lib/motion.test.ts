import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DURATION_MS, EASE, EASE_OUT, durationVar, effectiveDuration, type DurationName } from './motion';

// Vitest se ejecuta desde jpjoyas/ (raíz del proyecto).
const css = readFileSync(resolve(process.cwd(), 'resources/css/app.css'), 'utf8');

/** Valor de una variable CSS declarada en app.css (primera aparición). */
function cssVar(name: string): string {
    const match = css.match(new RegExp(`${name}:\\s*([^;]+);`));
    if (!match) throw new Error(`No se encontró ${name} en app.css`);
    return match[1].trim();
}

const normalize = (value: string) => value.replace(/\s+/g, '');

describe('tokens de movimiento', () => {
    it.each(Object.keys(DURATION_MS) as DurationName[])('la duración %s coincide con app.css', (name) => {
        expect(cssVar(durationVar(name))).toBe(`${DURATION_MS[name]}ms`);
    });

    it('las curvas coinciden con app.css', () => {
        expect(normalize(cssVar('--ease-jewel'))).toBe(normalize(EASE));
        expect(normalize(cssVar('--ease-soft'))).toBe(normalize(EASE_OUT));
    });

    it('con movimiento reducido la duración efectiva es 0', () => {
        expect(effectiveDuration('gem', true)).toBe(0);
        expect(effectiveDuration('gem', false)).toBe(850);
    });
});
