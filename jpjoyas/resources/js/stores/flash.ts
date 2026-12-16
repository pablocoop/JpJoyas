import { create } from 'zustand';

export type FlashTone = 'success' | 'error' | 'info';

interface FlashMessage {
    id: number;
    tone: FlashTone;
    text: string;
}

interface FlashState {
    messages: FlashMessage[];
    push: (text: string, tone?: FlashTone) => void;
    dismiss: (id: number) => void;
}

let nextId = 1;

/** Mensajes breves de confirmación o error que se muestran sobre cualquier página. */
export const useFlash = create<FlashState>((set, get) => ({
    messages: [],
    push: (text, tone = 'success') => {
        const id = nextId++;
        set({ messages: [...get().messages, { id, tone, text }] });
        setTimeout(() => get().dismiss(id), 5000);
    },
    dismiss: (id) => set({ messages: get().messages.filter((m) => m.id !== id) }),
}));
