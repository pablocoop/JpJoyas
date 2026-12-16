import { describe, expect, it } from 'vitest';
import { cn, formatDate } from './utils';

describe('formatDate', () => {
    it('formatea fechas ISO en español de Chile', () => {
        expect(formatDate('2025-07-14T12:00:00Z')).toMatch(/14 de julio de 2025/);
    });

    it('devuelve texto vacío si no hay fecha válida', () => {
        expect(formatDate(null)).toBe('');
        expect(formatDate('no-es-fecha')).toBe('');
    });
});

describe('cn', () => {
    it('resuelve clases de Tailwind en conflicto', () => {
        expect(cn('px-2', 'px-4')).toBe('px-4');
    });
});
