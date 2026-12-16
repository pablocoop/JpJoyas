/**
 * Tipos de las respuestas de la API.
 *
 * Los recursos principales vienen de la especificación OpenAPI que genera
 * Scramble (`php artisan scramble:export` + `npm run api:types`). Aquí solo se
 * completan los casos que el generador no infiere (campos condicionales y
 * respuestas armadas a mano).
 */
import type { components } from './api-schema';

type Schemas = components['schemas'];

export type User = Schemas['UserResource'];

export type ContentSection = Schemas['ContentSection'];

export type SiteContent = Record<ContentSection, string>;

export type BlogPostSummary = Schemas['BlogPostResource'];

/** Detalle de una publicación (BlogPostResource con `withContent()`). */
export interface BlogPost extends BlogPostSummary {
    html: string;
    image_url: string | null;
    video_url: string | null;
}

export interface Paginated<T> {
    data: T[];
    meta: { current_page: number; last_page: number; total: number };
}

export interface ActivityEntry {
    id: number;
    description: string;
    event: string | null;
    subject_type: string | null;
    subject_id: number | null;
    causer: string | null;
    created_at: string;
}
