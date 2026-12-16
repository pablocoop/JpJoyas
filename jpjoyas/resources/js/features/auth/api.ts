import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';
import { setDestinationAfterSignIn } from './sign-in-destination';

/**
 * Autenticación con Laravel Fortify (endpoints JSON, sin vistas) sobre la
 * sesión de Laravel. Las rutas siguen la convención de Fortify.
 */

export const meQueryKey = ['me'] as const;

export function useMe() {
    return useQuery({
        queryKey: meQueryKey,
        queryFn: () => fetchMe(),
        staleTime: 5 * 60_000,
    });
}

const fetchMe = () => api<{ user: User | null }>('/api/me').then((r) => r.user);

/**
 * Después de iniciar sesión o registrarse: carga el usuario y deja que la
 * guarda de la página (RequireGuest) lleve al destino indicado.
 */
export function useCompleteSignIn() {
    const queryClient = useQueryClient();
    return async (to: string) => {
        const user = await fetchMe();
        setDestinationAfterSignIn(to);
        queryClient.setQueryData(meQueryKey, user);
    };
}

export function useRefreshMe() {
    const queryClient = useQueryClient();
    return () => queryClient.invalidateQueries({ queryKey: meQueryKey });
}

export interface LoginInput {
    email: string;
    password: string;
    remember: boolean;
}

/** Devuelve true si la cuenta exige el código de verificación en dos pasos. */
export async function login(input: LoginInput): Promise<boolean> {
    const result = await api<{ two_factor?: boolean } | undefined>('/login', { method: 'POST', body: input });
    return Boolean(result?.two_factor);
}

export const twoFactorChallenge = (input: { code: string } | { recovery_code: string }) =>
    api('/two-factor-challenge', { method: 'POST', body: input });

export const logout = () => api('/logout', { method: 'POST' });

export interface RegisterInput {
    name: string;
    username: string;
    email: string;
    password: string;
    password_confirmation: string;
}

export const register = (input: RegisterInput) => api('/register', { method: 'POST', body: input });

export const requestPasswordReset = (email: string) =>
    api<{ message: string }>('/forgot-password', { method: 'POST', body: { email } });

export const resetPassword = (input: { token: string; email: string; password: string; password_confirmation: string }) =>
    api<{ message: string }>('/reset-password', { method: 'POST', body: input });

export const resendVerificationEmail = () => api('/email/verification-notification', { method: 'POST' });

export const updateProfile = (input: { name: string; username: string; email: string }) =>
    api('/user/profile-information', { method: 'PUT', body: input });

export const updatePassword = (input: { current_password: string; password: string; password_confirmation: string }) =>
    api('/user/password', { method: 'PUT', body: input });

export const confirmPassword = (password: string) => api('/user/confirm-password', { method: 'POST', body: { password } });

export const passwordConfirmationStatus = () =>
    api<{ confirmed: boolean }>('/user/confirmed-password-status').then((r) => r.confirmed);

export const enableTwoFactor = () => api('/user/two-factor-authentication', { method: 'POST' });

export const disableTwoFactor = () => api('/user/two-factor-authentication', { method: 'DELETE' });

export const confirmTwoFactor = (code: string) =>
    api('/user/confirmed-two-factor-authentication', { method: 'POST', body: { code } });

export const twoFactorQrCode = () => api<{ svg: string; url: string }>('/user/two-factor-qr-code');

export const twoFactorSecretKey = () => api<{ secretKey: string }>('/user/two-factor-secret-key');

export const recoveryCodes = () => api<string[]>('/user/two-factor-recovery-codes');

export const regenerateRecoveryCodes = () => api('/user/two-factor-recovery-codes', { method: 'POST' });

export const deleteAccount = (password: string) => api('/api/me', { method: 'DELETE', body: { password } });
