import { useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import { PageError, PageLoading } from '@/components/layout/page-state';
import { Button } from '@/components/ui/button';
import { useDocumentTitle } from '@/lib/use-document-title';
import { formatDate } from '@/lib/utils';
import { useFlash } from '@/stores/flash';
import { adminBlogKey, deleteBlogPost, useAdminBlogPosts } from '../api';

export default function BlogListPage() {
    useDocumentTitle('Publicaciones');
    const { data, isPending, isError, refetch } = useAdminBlogPosts();
    const queryClient = useQueryClient();
    const flash = useFlash((s) => s.push);

    async function remove(id: number, title: string) {
        if (!window.confirm(`¿Eliminar "${title}"? Esta acción no se puede deshacer.`)) return;
        await deleteBlogPost(id);
        await queryClient.invalidateQueries({ queryKey: adminBlogKey });
        await queryClient.invalidateQueries({ queryKey: ['blog'] });
        flash('Publicación eliminada.');
    }

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-4xl text-silver-900">Publicaciones</h1>
                <Button asChild>
                    <Link to="/admin/blog/nuevo">
                        <Plus aria-hidden /> Nueva publicación
                    </Link>
                </Button>
            </div>
            {isPending && <PageLoading />}
            {isError && <PageError onRetry={() => refetch()} />}
            {data && (
                <div className="mt-6 overflow-x-auto rounded-lg border border-silver-300 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-silver-50 text-silver-700">
                            <tr>
                                <th scope="col" className="px-4 py-3 font-medium">Título</th>
                                <th scope="col" className="px-4 py-3 font-medium">Fecha</th>
                                <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Acciones</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.data.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="px-4 py-6 text-center text-silver-700">Aún no hay publicaciones.</td>
                                </tr>
                            )}
                            {data.data.map((post) => (
                                <tr key={post.id} className="border-t border-silver-200">
                                    <td className="px-4 py-3 font-medium text-silver-900">{post.title}</td>
                                    <td className="whitespace-nowrap px-4 py-3 text-silver-700">{formatDate(post.published_at)}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-1">
                                            <Button asChild variant="ghost" size="icon">
                                                <Link to={`/blog/${post.slug}`} aria-label={`Ver "${post.title}"`}><ExternalLink /></Link>
                                            </Button>
                                            <Button asChild variant="ghost" size="icon">
                                                <Link to={`/admin/blog/${post.id}/editar`} aria-label={`Editar "${post.title}"`}><Pencil /></Link>
                                            </Button>
                                            <Button variant="ghost" size="icon" aria-label={`Eliminar "${post.title}"`} onClick={() => remove(post.id, post.title)}>
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
