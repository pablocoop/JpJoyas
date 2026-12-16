import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ActivityEntry, BlogPost, ContentSection, Paginated } from '@/lib/types';

export interface BlogPostInput {
    title: string;
    html: string;
}

export const adminBlogKey = ['admin', 'blog'] as const;

export function useAdminBlogPosts() {
    return useQuery({
        queryKey: adminBlogKey,
        queryFn: () => api<Paginated<BlogPost>>('/api/admin/blog?per_page=50'),
    });
}

export function useAdminBlogPost(id: number | null) {
    return useQuery({
        queryKey: [...adminBlogKey, id],
        queryFn: () => api<{ data: BlogPost }>(`/api/admin/blog/${id}`).then((r) => r.data),
        enabled: id !== null,
    });
}

export const createBlogPost = (input: BlogPostInput) => api<{ data: BlogPost }>('/api/admin/blog', { method: 'POST', body: input });

export const updateBlogPost = (id: number, input: BlogPostInput) =>
    api<{ data: BlogPost }>(`/api/admin/blog/${id}`, { method: 'PUT', body: input });

export const deleteBlogPost = (id: number) => api(`/api/admin/blog/${id}`, { method: 'DELETE' });

export const updateContent = (section: ContentSection, html: string) =>
    api(`/api/admin/content/${section}`, { method: 'PUT', body: { html } });

export function uploadImage(file: File) {
    const body = new FormData();
    body.append('image', file);
    return api<{ url: string }>('/api/admin/uploads/images', { method: 'POST', body });
}

export function useActivity(page: number) {
    return useQuery({
        queryKey: ['admin', 'activity', page],
        queryFn: () => api<Paginated<ActivityEntry>>(`/api/admin/activity?page=${page}`),
    });
}
