import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react';

interface FormFieldProps {
    label: string;
    error?: string;
    hint?: ReactNode;
    children: ReactElement<Record<string, unknown>>;
}

/** Etiqueta, control y mensaje de error enlazados para lectores de pantalla. */
export function FormField({ label, error, hint, children }: FormFieldProps) {
    const id = useId();
    const errorId = `${id}-error`;
    const control = isValidElement(children)
        ? cloneElement(children, {
              id,
              'aria-invalid': error ? true : undefined,
              'aria-describedby': error ? errorId : undefined,
          })
        : children;

    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium text-silver-900">
                {label}
            </label>
            {control}
            {hint && !error && <p className="text-xs text-silver-600">{hint}</p>}
            {error && (
                <p id={errorId} role="alert" className="text-xs text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}
