import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { z } from 'zod';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { applyServerErrors } from '@/lib/forms';
import { useDocumentTitle } from '@/lib/use-document-title';
import { useFlash } from '@/stores/flash';
import { requestPasswordReset, resetPassword } from './api';
import { AuthCard } from './auth-card';

export function ForgotPasswordPage() {
    useDocumentTitle('Recuperar contraseña');
    const [sent, setSent] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const form = useForm({ resolver: zodResolver(z.object({ email: z.email('Ingresa un correo válido.') })), defaultValues: { email: '' } });

    const onSubmit = form.handleSubmit(async ({ email }) => {
        setFormError(null);
        try {
            const result = await requestPasswordReset(email);
            setSent(result?.message ?? 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.');
        } catch (error) {
            setFormError(applyServerErrors(error, form.setError));
        }
    });

    return (
        <AuthCard title="Recuperar contraseña" description="Te enviaremos un enlace para crear una nueva contraseña.">
            {sent ? (
                <Alert tone="success">{sent}</Alert>
            ) : (
                <form onSubmit={onSubmit} className="space-y-4" noValidate>
                    {formError && <Alert tone="error">{formError}</Alert>}
                    <FormField label="Correo electrónico" error={form.formState.errors.email?.message}>
                        <Input type="email" autoComplete="email" {...form.register('email')} />
                    </FormField>
                    <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                        Enviar enlace
                    </Button>
                </form>
            )}
            <p className="mt-4 text-center text-sm">
                <Link to="/login" className="text-silver-800 underline">
                    Volver a iniciar sesión
                </Link>
            </p>
        </AuthCard>
    );
}

const resetSchema = z
    .object({
        email: z.email('Ingresa un correo válido.'),
        password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
        password_confirmation: z.string(),
    })
    .refine((v) => v.password === v.password_confirmation, { path: ['password_confirmation'], message: 'Las contraseñas no coinciden.' });

export function ResetPasswordPage() {
    useDocumentTitle('Nueva contraseña');
    const { token = '' } = useParams();
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const flash = useFlash((s) => s.push);
    const [formError, setFormError] = useState<string | null>(null);
    const form = useForm({
        resolver: zodResolver(resetSchema),
        defaultValues: { email: params.get('email') ?? '', password: '', password_confirmation: '' },
    });
    const { errors, isSubmitting } = form.formState;

    const onSubmit = form.handleSubmit(async (values) => {
        setFormError(null);
        try {
            await resetPassword({ ...values, token });
            flash('Contraseña actualizada. Ya puedes iniciar sesión.');
            navigate('/login', { replace: true });
        } catch (error) {
            setFormError(applyServerErrors(error, form.setError));
        }
    });

    return (
        <AuthCard title="Nueva contraseña">
            <form onSubmit={onSubmit} className="space-y-4" noValidate>
                {formError && <Alert tone="error">{formError}</Alert>}
                <FormField label="Correo electrónico" error={errors.email?.message}>
                    <Input type="email" autoComplete="email" {...form.register('email')} />
                </FormField>
                <FormField label="Nueva contraseña" error={errors.password?.message}>
                    <Input type="password" autoComplete="new-password" {...form.register('password')} />
                </FormField>
                <FormField label="Repite la contraseña" error={errors.password_confirmation?.message}>
                    <Input type="password" autoComplete="new-password" {...form.register('password_confirmation')} />
                </FormField>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                    Guardar contraseña
                </Button>
            </form>
        </AuthCard>
    );
}
