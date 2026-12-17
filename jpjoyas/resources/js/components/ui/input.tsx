import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const fieldClasses =
    'w-full rounded-btn border border-line-strong bg-bg-deep/60 px-3 text-sm text-text placeholder:text-muted focus:border-focus focus:outline-none focus:ring-2 focus:ring-line-strong aria-invalid:border-danger disabled:opacity-60';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
    return <input className={cn(fieldClasses, 'h-10', className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <textarea className={cn(fieldClasses, 'min-h-28 py-2', className)} {...props} />;
}
