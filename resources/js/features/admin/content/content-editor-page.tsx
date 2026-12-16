import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { PageError, PageLoading } from '@/components/layout/page-state';
import { RichContent } from '@/components/rich-content';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { siteContentQueryKey, useSiteContent } from '@/features/home/api';
import { ApiError } from '@/lib/api';
import type { ContentSection } from '@/lib/types';
import { useDocumentTitle } from '@/lib/use-document-title';
import { useFlash } from '@/stores/flash';
import { updateContent } from '../api';
import { RichTextEditor } from '../rich-text-editor';

const SECTIONS: Record<ContentSection, string> = {
    descripcion: 'Presentación',
    historia: 'Quién soy',
};

function isSection(value: string | undefined): value is ContentSection {
    return value !== undefined && value in SECTIONS;
}

export default function ContentEditorPage() {
    const { section } = useParams();
    if (!isSection(section)) return <Navigate to="/admin" replace />;
    return <ContentEditor key={section} section={section} />;
}

function ContentEditor({ section }: { section: ContentSection }) {
    const title = SECTIONS[section];
    useDocumentTitle(`Editar ${title}`);
    const { data, isPending, isError, refetch } = useSiteContent();
    const queryClient = useQueryClient();
    const flash = useFlash((s) => s.push);
    const [html, setHtml] = useState<string | null>(null);
    const [preview, setPreview] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (data && html === null) setHtml(data[section]);
    }, [data, section, html]);

    if (isPending || html === null) return isError ? <PageError onRetry={() => refetch()} /> : <PageLoading />;

    async function save() {
        setError(null);
        setSaving(true);
        try {
            await updateContent(section, html ?? '');
            await queryClient.invalidateQueries({ queryKey: siteContentQueryKey });
            flash(`"${title}" actualizado.`);
        } catch (e) {
            setError(e instanceof ApiError && e.status === 422 ? (Object.values(e.fieldErrors)[0] ?? e.message) : 'No se pudo guardar. Intenta nuevamente.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="space-y-4">
            <h1 className="font-display text-4xl text-silver-900">{title}</h1>
            {error && <Alert tone="error">{error}</Alert>}
            <div className="flex gap-2" role="tablist" aria-label="Modo">
                <Button role="tab" aria-selected={!preview} variant={preview ? 'ghost' : 'secondary'} size="sm" onClick={() => setPreview(false)}>
                    Editar
                </Button>
                <Button role="tab" aria-selected={preview} variant={preview ? 'secondary' : 'ghost'} size="sm" onClick={() => setPreview(true)}>
                    Vista previa
                </Button>
            </div>
            {preview ? (
                <Card>
                    <RichContent html={html} className="text-lg leading-relaxed text-silver-800" />
                </Card>
            ) : (
                <RichTextEditor label={title} value={html} onChange={setHtml} />
            )}
            <Button onClick={save} disabled={saving || html.trim() === ''}>
                {saving ? 'Guardando…' : 'Guardar'}
            </Button>
        </div>
    );
}
