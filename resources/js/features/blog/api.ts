import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { BlogPost, BlogPostSummary, Paginated } from '@/lib/types';

export function useBlogPosts(limit?: number) {
    return useQuery({
        queryKey: ['blog', 'list', limit ?? 'all'],
        queryFn: () => api<Paginated<BlogPostSummary>>(`/api/blog${limit ? `?per_page=${limit}` : ''}`),
    });
}

export function useBlogPost(slug: string) {
    return useQuery({
        queryKey: ['blog', 'post', slug],
        queryFn: () => api<{ data: BlogPost }>(`/api/blog/${encodeURIComponent(slug)}`).then((r) => r.data),
    });
}
