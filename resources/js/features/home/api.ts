import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { SiteContent } from '@/lib/types';

export const siteContentQueryKey = ['site-content'] as const;

export function useSiteContent() {
    return useQuery({
        queryKey: siteContentQueryKey,
        queryFn: () => api<{ data: SiteContent }>('/api/content').then((r) => r.data),
    });
}
