import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFlash } from '@/stores/flash';

const tones = {
    success: 'border-success/40 bg-white text-success',
    error: 'border-danger/40 bg-white text-danger',
    info: 'border-silver-400 bg-white text-silver-900',
};

export function FlashMessages() {
    const { messages, dismiss } = useFlash();
    return (
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-2 px-4">
            {messages.map((m) => (
                <div
                    key={m.id}
                    className={cn('pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg', tones[m.tone])}
                >
                    <p className="flex-1">{m.text}</p>
                    <button type="button" onClick={() => dismiss(m.id)} aria-label="Cerrar mensaje" className="opacity-70 hover:opacity-100">
                        <X className="size-4" />
                    </button>
                </div>
            ))}
        </div>
    );
}
