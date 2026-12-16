import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from './api';

/**
 * Lleva los errores de validación de Laravel (422) a los campos del
 * formulario. Devuelve un mensaje general para los demás errores.
 */
export function applyServerErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>): string | null {
    if (error instanceof ApiError && error.status === 422) {
        const fields = error.fieldErrors;
        for (const [field, message] of Object.entries(fields)) {
            setError(field as Path<T>, { type: 'server', message });
        }
        return Object.keys(fields).length > 0 ? null : error.message;
    }
    if (error instanceof ApiError && error.status === 429) {
        return 'Demasiados intentos. Espera un momento antes de volver a intentar.';
    }
    return 'Ocurrió un error inesperado. Intenta nuevamente.';
}
