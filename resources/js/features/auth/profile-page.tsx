import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, Surface } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { applyServerErrors } from '@/lib/forms';
import type { User } from '@/lib/types';
import { useDocumentTitle } from '@/lib/use-document-title';
import { useFlash } from '@/stores/flash';
import { deleteAccount, meQueryKey, resendVerificationEmail, updatePassword, updateProfile, useMe, useRefreshMe } from './api';
import { TwoFactorSettings } from './two-factor-settings';

export function ProfilePage() {
    useDocumentTitle('Mi perfil');
    const { data: user } = useMe();
    const [params] = useSearchParams();
    if (!user) return null;

    return (
        <Surface className="mx-auto max-w-3xl space-y-8">
            <h1 className="font-display text-4xl text-silver-900">Mi perfil</h1>
            {params.get('verified') === '1' && <Alert tone="success">Tu correo quedó verificado.</Alert>}
            <ProfileInformation user={user} />
            <PasswordForm />
            <section id="seguridad" aria-labelledby="seguridad-title" className="scroll-mt-24">
                <Card>
                    <h2 id="seguridad-title" className="flex items-center gap-2 text-xl font-semibold text-silver-900">
                        <ShieldCheck className="size-5" aria-hidden /> Verificación en dos pasos
                    </h2>
                    <p className="mt-1 text-sm text-silver-700">
                        Agrega un código de tu teléfono al iniciar sesión.{user.is_admin && ' Es obligatoria para administrar el sitio.'}
                    </p>
                    <div className="mt-4">
                        <TwoFactorSettings enabled={user.two_factor_enabled} />
                    </div>
                </Card>
            </section>
            <DeleteAccount />
        </Surface>
    );
}

const profileSchema = z.object({
    name: z.string().trim().min(1, 'Ingresa tu nombre.').max(255),
    username: z.string().trim().min(3, 'Usa al menos 3 caracteres.').max(50),
    email: z.email('Ingresa un correo válido.'),
});

function ProfileInformation({ user }: { user: User }) {
    const refreshMe = useRefreshMe();
    const flash = useFlash((s) => s.push);
    const [formError, setFormError] = useState<string | null>(null);
    const [resent, setResent] = useState(false);
    const form = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name, username: user.username, email: user.email } });
    const { errors, isSubmitting } = form.formState;

    const onSubmit = form.handleSubmit(async (values) => {
        setFormError(null);
        try {
            await updateProfile(values);
            await refreshMe();
            flash('Datos actualizados.');
        } catch (error) {
            setFormError(applyServerErrors(error, form.setError));
        }
    });

    return (
        <Card>
            <h2 className="text-xl font-semibold text-silver-900">Datos de la cuenta</h2>
            {!user.email_verified && (
                <Alert className="mt-4">
                    Tu correo aún no está verificado.{' '}
                    {resent ? (
                        'Te enviamos un nuevo enlace.'
                    ) : (
                        <button
                            type="button"
                            className="underline"
                            onClick={async () => {
                                await resendVerificationEmail();
                                setResent(true);
                            }}
                        >
                            Reenviar enlace de verificación
                        </button>
                    )}
                </Alert>
            )}
            <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
                {formError && <Alert tone="error">{formError}</Alert>}
                <FormField label="Nombre" error={errors.name?.message}>
                    <Input autoComplete="name" {...form.register('name')} />
                </FormField>
                <FormField label="Nombre de usuario" error={errors.username?.message}>
                    <Input autoComplete="username" {...form.register('username')} />
                </FormField>
                <FormField label="Correo electrónico" error={errors.email?.message}>
                    <Input type="email" autoComplete="email" {...form.register('email')} />
                </FormField>
                <Button type="submit" disabled={isSubmitting}>
                    Guardar
                </Button>
            </form>
        </Card>
    );
}

const passwordSchema = z
    .object({
        current_password: z.string().min(1, 'Ingresa tu contraseña actual.'),
        password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
        password_confirmation: z.string(),
    })
    .refine((v) => v.password === v.password_confirmation, { path: ['password_confirmation'], message: 'Las contraseñas no coinciden.' });

function PasswordForm() {
    const flash = useFlash((s) => s.push);
    const [formError, setFormError] = useState<string | null>(null);
    const form = useForm({ resolver: zodResolver(passwordSchema), defaultValues: { current_password: '', password: '', password_confirmation: '' } });
    const { errors, isSubmitting } = form.formState;

    const onSubmit = form.handleSubmit(async (values) => {
        setFormError(null);
        try {
            await updatePassword(values);
            form.reset();
            flash('Contraseña actualizada.');
        } catch (error) {
            setFormError(applyServerErrors(error, form.setError));
        }
    });

    return (
        <Card>
            <h2 className="text-xl font-semibold text-silver-900">Contraseña</h2>
            <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
                {formError && <Alert tone="error">{formError}</Alert>}
                <FormField label="Contraseña actual" error={errors.current_password?.message}>
                    <Input type="password" autoComplete="current-password" {...form.register('current_password')} />
                </FormField>
                <FormField label="Nueva contraseña" error={errors.password?.message}>
                    <Input type="password" autoComplete="new-password" {...form.register('password')} />
                </FormField>
                <FormField label="Repite la nueva contraseña" error={errors.password_confirmation?.message}>
                    <Input type="password" autoComplete="new-password" {...form.register('password_confirmation')} />
                </FormField>
                <Button type="submit" disabled={isSubmitting}>
                    Cambiar contraseña
                </Button>
            </form>
        </Card>
    );
}

function DeleteAccount() {
    const [open, setOpen] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const flash = useFlash((s) => s.push);
    const form = useForm({ resolver: zodResolver(z.object({ password: z.string().min(1, 'Ingresa tu contraseña.') })), defaultValues: { password: '' } });

    const onSubmit = form.handleSubmit(async ({ password }) => {
        setFormError(null);
        try {
            await deleteAccount(password);
            await navigate('/', { replace: true });
            queryClient.setQueryData(meQueryKey, null);
            flash('Tu cuenta fue eliminada.');
        } catch (error) {
            setFormError(applyServerErrors(error, form.setError));
        }
    });

    return (
        <Card className="border-danger/30">
            <h2 className="text-xl font-semibold text-silver-900">Eliminar cuenta</h2>
            <p className="mt-1 text-sm text-silver-700">Se borrarán tu cuenta y tus datos. Esta acción no se puede deshacer.</p>
            {open ? (
                <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
                    {formError && <Alert tone="error">{formError}</Alert>}
                    <FormField label="Confirma con tu contraseña" error={form.formState.errors.password?.message}>
                        <Input type="password" autoComplete="current-password" {...form.register('password')} />
                    </FormField>
                    <div className="flex gap-2">
                        <Button type="submit" variant="danger" disabled={form.formState.isSubmitting}>
                            Eliminar definitivamente
                        </Button>
                        <Button variant="ghost" onClick={() => setOpen(false)}>
                            Cancelar
                        </Button>
                    </div>
                </form>
            ) : (
                <Button variant="danger" className="mt-4" onClick={() => setOpen(true)}>
                    Eliminar mi cuenta
                </Button>
            )}
        </Card>
    );
}
