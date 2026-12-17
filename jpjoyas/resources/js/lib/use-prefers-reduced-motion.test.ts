import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

function mockMatchMedia(initial: boolean) {
    let matches = initial;
    const listeners = new Set<() => void>();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        get matches() {
            return matches;
        },
        media: query,
        addEventListener: (_: string, cb: () => void) => listeners.add(cb),
        removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
    }));
    return (next: boolean) => {
        matches = next;
        listeners.forEach((cb) => cb());
    };
}

describe('usePrefersReducedMotion', () => {
    const original = window.matchMedia;
    afterEach(() => {
        window.matchMedia = original;
    });

    it('refleja la preferencia y sus cambios', () => {
        const change = mockMatchMedia(false);
        const { result } = renderHook(() => usePrefersReducedMotion());
        expect(result.current).toBe(false);
        act(() => change(true));
        expect(result.current).toBe(true);
    });
});
