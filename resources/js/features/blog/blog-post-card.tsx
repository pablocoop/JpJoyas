import { Eye } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import type { BlogPostSummary } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export function BlogPostCard({ post }: { post: BlogPostSummary }) {
    return (
        <article className="rounded-(--radius-card) bg-silver-200 p-6 shadow-(--shadow-card)">
            <div className="flex flex-col gap-6 md:flex-row md:items-start">
                <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="text-2xl font-bold text-silver-900">
                        <Link to={`/blog/${post.slug}`} className="hover:underline">
                            {post.title}
                        </Link>
                    </h3>
                    <p className="mb-3 mt-1 text-sm text-silver-600">
                        por {post.author} · <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                    </p>
                    <p className="mb-4 break-words text-silver-800">{post.excerpt}</p>
                    <div>
                        <Button asChild variant="secondary" size="sm">
                            <Link to={`/blog/${post.slug}`} aria-label={`Leer más: ${post.title}`}>
                                <Eye aria-hidden /> Leer más
                            </Link>
                        </Button>
                    </div>
                </div>
                {post.cover_image_url && (
                    <div className="w-full md:max-w-[200px]">
                        <img src={post.cover_image_url} alt="" loading="lazy" className="max-h-48 w-full rounded-md object-cover shadow-sm" />
                    </div>
                )}
            </div>
        </article>
    );
}
