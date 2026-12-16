import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const fieldClasses =
    'w-full rounded-lg border border-silver-300 bg-white px-3 text-sm text-ink placeholder:text-silver-400 focus:border-silver-700 focus:outline-none focus:ring-2 focus:ring-silver-300 aria-invalid:border-danger disabled:opacity-60';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
    return <input className={cn(fieldClasses, 'h-10', className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <textarea className={cn(fieldClasses, 'min-h-28 py-2', className)} {...props} />;
}
