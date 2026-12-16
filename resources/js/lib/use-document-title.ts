import { useEffect } from 'react';

const SITE = 'JP Joyas';

/** Título de la pestaña: "Página · JP Joyas". */
export function useDocumentTitle(title?: string) {
    useEffect(() => {
        document.title = title ? `${title} · ${SITE}` : `${SITE} · Joyería online de Villarrica`;
    }, [title]);
}
