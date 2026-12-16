import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { z } from 'zod';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { applyServerErrors } from '@/lib/forms';
import { useDocumentTitle } from '@/lib/use-document-title';
import { useFlash } from '@/stores/flash';
import { login, twoFactorChallenge, useCompleteSignIn } from './api';
import { AuthCard } from './auth-card';

const credentialsSchema = z.object({
    email: z.email('Ingresa un correo válido.'),
    password: z.string().min(1, 'Ingresa tu contraseña.'),
    remember: z.boolean(),
});

const challengeSchema = z.object({
    code: z.string().trim(),
    recovery_code: z.string().trim(),
});

export function LoginPage() {
    useDocumentTitle('Iniciar sesión');
    const [step, setStep] = useState<'credentials' | 'two-factor'>('credentials');
    const [useRecovery, setUseRecovery] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const completeSignIn = useCompleteSignIn();
    const location = useLocation();
    const flash = useFlash((s) => s.push);
    const redirectTo = (location.state as { from?: string } | null)?.from ?? '/';

    const credentials = useForm({ resolver: zodResolver(credentialsSchema), defaultValues: { email: '', password: '', remember: false } });
    const challenge = useForm({ resolver: zodResolver(challengeSchema), defaultValues: { code: '', recovery_code: '' } });

    async function finish() {
        await completeSignIn(redirectTo);
        flash('Sesión iniciada.');
    }

    const submitCredentials = credentials.handleSubmit(async (values) => {
        setFormError(null);
        try {
            const needsCode = await login(values);
            if (needsCode) setStep('two-factor');
            else await finish();
        } catch (error) {
            setFormError(applyServerErrors(error, credentials.setError));
        }
    });

    const submitChallenge = challenge.handleSubmit(async (values) => {
        setFormError(null);
        try {
            await twoFactorChallenge(useRecovery ? { recovery_code: values.recovery_code } : { code: values.code });
            await finish();
        } catch (error) {
            setFormError(applyServerErrors(error, challenge.setError));
        }
    });

    if (step === 'two-factor') {
        return (
            <AuthCard
                title="Verificación"
                description={useRecovery ? 'Ingresa uno de tus códigos de recuperación.' : 'Ingresa el código de 6 dígitos de tu aplicación de autenticación.'}
            >
                <form onSubmit={submitChallenge} className="space-y-4" noValidate>
                    {formError && <Alert tone="error">{formError}</Alert>}
                    {useRecovery ? (
                        <FormField label="Código de recuperación" error={challenge.formState.errors.recovery_code?.message}>
                            <Input autoComplete="one-time-code" {...challenge.register('recovery_code')} />
                        </FormField>
                    ) : (
                        <FormField label="Código" error={challenge.formState.errors.code?.message}>
                            <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus {...challenge.register('code')} />
                        </FormField>
                    )}
                    <Button type="submit" className="w-full" disabled={challenge.formState.isSubmitting}>
                        Verificar
                    </Button>
                    <button type="button" className="w-full text-sm text-silver-800 underline" onClick={() => setUseRecovery((v) => !v)}>
                        {useRecovery ? 'Usar el código de la aplicación' : 'Usar un código de recuperación'}
                    </button>
                </form>
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Iniciar sesión">
            <form onSubmit={submitCredentials} className="space-y-4" noValidate>
                {formError && <Alert tone="error">{formError}</Alert>}
                <FormField label="Correo electrónico" error={credentials.formState.errors.email?.message}>
                    <Input type="email" autoComplete="email" autoFocus {...credentials.register('email')} />
                </FormField>
                <FormField label="Contraseña" error={credentials.formState.errors.password?.message}>
                    <Input type="password" autoComplete="current-password" {...credentials.register('password')} />
                </FormField>
                <label className="flex items-center gap-2 text-sm text-silver-800">
                    <input type="checkbox" className="size-4 rounded border-silver-400" {...credentials.register('remember')} />
                    Recordarme
                </label>
                <Button type="submit" className="w-full" disabled={credentials.formState.isSubmitting}>
                    Ingresar
                </Button>
                <div className="flex justify-between text-sm">
                    <Link to="/forgot-password" className="text-silver-800 underline">
                        ¿Olvidaste tu contraseña?
                    </Link>
                    <Link to="/register" className="text-silver-800 underline">
                        Crear cuenta
                    </Link>
                </div>
            </form>
        </AuthCard>
    );
}
