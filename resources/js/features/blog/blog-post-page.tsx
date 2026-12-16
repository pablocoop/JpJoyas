import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { NotFoundPage, PageError, PageLoading } from '@/components/layout/page-state';
import { RichContent } from '@/components/rich-content';
import { Button } from '@/components/ui/button';
import { Surface } from '@/components/ui/card';
import { ApiError } from '@/lib/api';
import { useDocumentTitle } from '@/lib/use-document-title';
import { formatDate } from '@/lib/utils';
import { useBlogPost } from './api';

export function BlogPostPage() {
    const { slug = '' } = useParams();
    const { data: post, isPending, error, refetch } = useBlogPost(slug);
    useDocumentTitle(post?.title);

    if (isPending) return <PageLoading />;
    if (error instanceof ApiError && error.status === 404) return <NotFoundPage />;
    if (error || !post) return <PageError onRetry={() => refetch()} />;

    return (
        <Surface className="mx-auto max-w-4xl">
            <Button asChild variant="secondary" size="sm">
                <Link to="/blog">
                    <ArrowLeft aria-hidden /> Volver a publicaciones
                </Link>
            </Button>
            <article className="mt-6">
                <header className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-silver-900 sm:text-4xl">{post.title}</h1>
                    <p className="mt-2 text-sm text-silver-700">
                        por {post.author} · <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                    </p>
                </header>
                {post.image_url && <img src={post.image_url} alt="" className="mb-6 max-h-96 w-full rounded-md object-cover shadow" />}
                <RichContent html={post.html} className="prose-lg text-silver-900" />
                {post.video_url && (
                    <video controls className="mt-6 w-full rounded-md" preload="metadata">
                        <source src={post.video_url} />
                    </video>
                )}
            </article>
        </Surface>
    );
}
