import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { NotFoundPage, PageLoading } from '@/components/layout/page-state';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api';
import { useDocumentTitle } from '@/lib/use-document-title';
import { useFlash } from '@/stores/flash';
import { adminBlogKey, createBlogPost, updateBlogPost, useAdminBlogPost } from '../api';
import { RichTextEditor } from '../rich-text-editor';

export default function BlogEditorPage() {
    const { id } = useParams();
    const postId = id ? Number(id) : null;
    const isNew = postId === null;
    useDocumentTitle(isNew ? 'Nueva publicación' : 'Editar publicación');

    const { data: post, isPending, error } = useAdminBlogPost(postId);
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const flash = useFlash((s) => s.push);
    const [title, setTitle] = useState('');
    const [html, setHtml] = useState<string | null>(isNew ? '' : null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (post && html === null) {
            setTitle(post.title);
            setHtml(post.html);
        }
    }, [post, html]);

    if (!isNew && error instanceof ApiError && error.status === 404) return <NotFoundPage />;
    if (!isNew && (isPending || html === null)) return <PageLoading />;

    async function submit(event: React.FormEvent) {
        event.preventDefault();
        setErrors({});
        setFormError(null);
        setSaving(true);
        try {
            const input = { title, html: html ?? '' };
            const saved = isNew ? await createBlogPost(input) : await updateBlogPost(postId, input);
            await queryClient.invalidateQueries({ queryKey: adminBlogKey });
            await queryClient.invalidateQueries({ queryKey: ['blog'] });
            flash(isNew ? 'Publicación creada.' : 'Publicación actualizada.');
            navigate(`/blog/${saved.data.slug}`);
        } catch (e) {
            if (e instanceof ApiError && e.status === 422) setErrors(e.fieldErrors);
            else setFormError('No se pudo guardar. Intenta nuevamente.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-4" noValidate>
            <h1 className="font-display text-4xl text-silver-900">{isNew ? 'Nueva publicación' : 'Editar publicación'}</h1>
            {formError && <Alert tone="error">{formError}</Alert>}
            <FormField label="Título" error={errors.title}>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} required />
            </FormField>
            <div className="space-y-1.5">
                <span className="block text-sm font-medium text-silver-900">Contenido</span>
                <RichTextEditor label="Contenido" value={html ?? ''} onChange={setHtml} allowImages placeholder="Escribe la publicación…" />
                {errors.html && <p role="alert" className="text-xs text-danger">{errors.html}</p>}
            </div>
            <div className="flex gap-2">
                <Button type="submit" disabled={saving}>
                    {saving ? 'Guardando…' : isNew ? 'Publicar' : 'Guardar cambios'}
                </Button>
                <Button variant="ghost" onClick={() => navigate('/admin/blog')}>
                    Cancelar
                </Button>
            </div>
        </form>
    );
}
