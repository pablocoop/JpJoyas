import { cn } from '@/lib/utils';

/**
 * Muestra HTML que el servidor ya saneó (symfony/html-sanitizer) antes de
 * entregarlo por la API. No usar con HTML que no venga de la API.
 */
export function RichContent({ html, className }: { html: string; className?: string }) {
    return <div className={cn('rich-content prose prose-invert max-w-none break-words', className)} dangerouslySetInnerHTML={{ __html: html }} />;
}
