import { useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api';
import { useFlash } from '@/stores/flash';
import {
    confirmPassword,
    confirmTwoFactor,
    disableTwoFactor,
    enableTwoFactor,
    passwordConfirmationStatus,
    recoveryCodes,
    regenerateRecoveryCodes,
    twoFactorQrCode,
    twoFactorSecretKey,
    useRefreshMe,
} from './api';

type Step = 'idle' | 'password' | 'setup' | 'codes';
type PendingAction = 'enable' | 'disable' | 'codes';

/**
 * Activa, confirma y desactiva la verificación en dos pasos (TOTP) de Fortify.
 * Las acciones sensibles piden confirmar la contraseña si no se hizo hace poco.
 */
export function TwoFactorSettings({ enabled }: { enabled: boolean }) {
    const refreshMe = useRefreshMe();
    const flash = useFlash((s) => s.push);
    const [step, setStep] = useState<Step>('idle');
    const [pending, setPending] = useState<PendingAction | null>(null);
    const [password, setPassword] = useState('');
    const [code, setCode] = useState('');
    const [qr, setQr] = useState<{ svg: string; secret: string } | null>(null);
    const [codes, setCodes] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function run(action: PendingAction) {
        setError(null);
        setBusy(true);
        try {
            if (!(await passwordConfirmationStatus())) {
                setPending(action);
                setStep('password');
                return;
            }
            if (action === 'enable') {
                await enableTwoFactor();
                const [{ svg }, { secretKey }] = await Promise.all([twoFactorQrCode(), twoFactorSecretKey()]);
                setQr({ svg, secret: secretKey });
                setStep('setup');
            } else if (action === 'disable') {
                await disableTwoFactor();
                await refreshMe();
                setStep('idle');
                flash('Verificación en dos pasos desactivada.', 'info');
            } else {
                await regenerateRecoveryCodes();
                setCodes(await recoveryCodes());
                setStep('codes');
            }
        } catch {
            setError('No se pudo completar la acción. Intenta nuevamente.');
        } finally {
            setBusy(false);
        }
    }

    async function submitPassword(event: React.FormEvent) {
        event.preventDefault();
        setError(null);
        try {
            await confirmPassword(password);
            setPassword('');
            if (pending) await run(pending);
        } catch (e) {
            setError(e instanceof ApiError && e.status === 422 ? 'La contraseña no es correcta.' : 'No se pudo confirmar la contraseña.');
        }
    }

    async function submitCode(event: React.FormEvent) {
        event.preventDefault();
        setError(null);
        try {
            await confirmTwoFactor(code.trim());
            setCodes(await recoveryCodes());
            setCode('');
            await refreshMe();
            setStep('codes');
            flash('Verificación en dos pasos activada.');
        } catch {
            setError('El código no es válido. Revisa la hora de tu teléfono e intenta con el código actual.');
        }
    }

    return (
        <div className="space-y-4">
            {error && <Alert tone="error">{error}</Alert>}

            {step === 'password' && (
                <form onSubmit={submitPassword} className="space-y-3">
                    <FormField label="Confirma tu contraseña para continuar">
                        <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
                    </FormField>
                    <Button type="submit">Confirmar</Button>
                </form>
            )}

            {step === 'setup' && qr && (
                <form onSubmit={submitCode} className="space-y-4">
                    <p className="text-sm text-silver-800">Escanea el código con tu aplicación de autenticación (Google Authenticator, 1Password, Authy…) e ingresa el código que muestra.</p>
                    <div className="inline-block rounded-lg bg-white p-3" data-testid="two-factor-qr" dangerouslySetInnerHTML={{ __html: qr.svg }} />
                    <p className="text-sm text-silver-800">
                        Clave manual: <code data-testid="two-factor-secret" className="rounded bg-silver-100 px-1.5 py-0.5 font-mono">{qr.secret}</code>
                    </p>
                    <FormField label="Código de 6 dígitos">
                        <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
                    </FormField>
                    <Button type="submit">Activar</Button>
                </form>
            )}

            {step === 'codes' && (
                <div className="space-y-3">
                    <Alert>Guarda estos códigos de recuperación en un lugar seguro. Cada uno sirve una vez si pierdes el teléfono.</Alert>
                    <ul className="grid grid-cols-2 gap-2 rounded-lg bg-silver-100 p-4 font-mono text-sm" data-testid="recovery-codes">
                        {codes.map((c) => (
                            <li key={c}>{c}</li>
                        ))}
                    </ul>
                    <Button variant="secondary" onClick={() => setStep('idle')}>
                        Listo
                    </Button>
                </div>
            )}

            {step === 'idle' &&
                (enabled ? (
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-success/10 px-3 py-1 text-sm font-medium text-success">Activa</span>
                        <Button variant="secondary" onClick={() => run('codes')} disabled={busy}>
                            Nuevos códigos de recuperación
                        </Button>
                        <Button variant="ghost" onClick={() => run('disable')} disabled={busy}>
                            Desactivar
                        </Button>
                    </div>
                ) : (
                    <Button onClick={() => run('enable')} disabled={busy}>
                        Activar verificación en dos pasos
                    </Button>
                ))}
        </div>
    );
}
