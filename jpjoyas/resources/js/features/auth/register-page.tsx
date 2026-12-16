import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { applyServerErrors } from '@/lib/forms';
import { useDocumentTitle } from '@/lib/use-document-title';
import { useFlash } from '@/stores/flash';
import { register, useCompleteSignIn } from './api';
import { AuthCard } from './auth-card';

const schema = z
    .object({
        name: z.string().trim().min(1, 'Ingresa tu nombre.').max(255),
        username: z
            .string()
            .trim()
            .min(3, 'Usa al menos 3 caracteres.')
            .max(50)
            .regex(/^[A-Za-z0-9_.-]+$/, 'Solo letras, números, punto, guion y guion bajo.'),
        email: z.email('Ingresa un correo válido.'),
        password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
        password_confirmation: z.string(),
    })
    .refine((v) => v.password === v.password_confirmation, { path: ['password_confirmation'], message: 'Las contraseñas no coinciden.' });

export function RegisterPage() {
    useDocumentTitle('Crear cuenta');
    const [formError, setFormError] = useState<string | null>(null);
    const completeSignIn = useCompleteSignIn();
    const flash = useFlash((s) => s.push);
    const form = useForm({
        resolver: zodResolver(schema),
        defaultValues: { name: '', username: '', email: '', password: '', password_confirmation: '' },
    });
    const { errors, isSubmitting } = form.formState;

    const onSubmit = form.handleSubmit(async (values) => {
        setFormError(null);
        try {
            await register(values);
            await completeSignIn('/profile');
            flash('Cuenta creada. Te enviamos un correo para verificar tu dirección.');
        } catch (error) {
            setFormError(applyServerErrors(error, form.setError));
        }
    });

    return (
        <AuthCard title="Crear cuenta" description="Con tu cuenta podrás guardar favoritos y dejar reseñas.">
            <form onSubmit={onSubmit} className="space-y-4" noValidate>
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
                <FormField label="Contraseña" error={errors.password?.message}>
                    <Input type="password" autoComplete="new-password" {...form.register('password')} />
                </FormField>
                <FormField label="Repite la contraseña" error={errors.password_confirmation?.message}>
                    <Input type="password" autoComplete="new-password" {...form.register('password_confirmation')} />
                </FormField>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                    Crear cuenta
                </Button>
                <p className="text-center text-sm">
                    <Link to="/login" className="text-silver-800 underline">
                        Ya tengo cuenta
                    </Link>
                </p>
            </form>
        </AuthCard>
    );
}
