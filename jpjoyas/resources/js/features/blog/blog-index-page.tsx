import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { PageError, PageLoading } from '@/components/layout/page-state';
import { Button } from '@/components/ui/button';
import { Surface } from '@/components/ui/card';
import { useDocumentTitle } from '@/lib/use-document-title';
import { useBlogPosts } from './api';
import { BlogPostCard } from './blog-post-card';

export function BlogIndexPage() {
    useDocumentTitle('Datos y publicaciones');
    const { data, isPending, isError, refetch } = useBlogPosts();

    return (
        <Surface className="mx-auto max-w-4xl">
            <Button asChild variant="secondary" size="sm">
                <Link to="/#blog">
                    <ArrowLeft aria-hidden /> Volver al inicio
                </Link>
            </Button>
            <h1 className="mb-10 mt-6 text-center font-display text-4xl text-silver-900 sm:text-5xl">Publicaciones</h1>

            {isPending && <PageLoading />}
            {isError && <PageError onRetry={() => refetch()} />}
            {data && data.data.length === 0 && <p className="rounded-lg bg-silver-200 p-6 text-center text-silver-800">No hay publicaciones aún.</p>}
            {data && data.data.length > 0 && (
                <div className="space-y-8">
                    {data.data.map((post) => (
                        <BlogPostCard key={post.id} post={post} />
                    ))}
                </div>
            )}
        </Surface>
    );
}
