import { Pencil, Plus } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { PageError } from '@/components/layout/page-state';
import { SocialLinks } from '@/components/layout/social-links';
import { RichContent } from '@/components/rich-content';
import { Button } from '@/components/ui/button';
import { Card, Surface } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { useMe } from '@/features/auth/api';
import { BlogPostCard } from '@/features/blog/blog-post-card';
import { useBlogPosts } from '@/features/blog/api';
import type { ContentSection } from '@/lib/types';
import { useDocumentTitle } from '@/lib/use-document-title';
import { useSiteContent } from './api';
import { SERVICES } from './services';

function SectionTitle({ children }: { children: ReactNode }) {
    return <h2 className="mb-4 px-2 text-center font-display text-3xl text-silver-900 md:text-left">{children}</h2>;
}

function EditableSection({ id, title, section, html, canEdit }: { id: string; title: string; section: ContentSection; html?: string; canEdit: boolean }) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="mb-16 scroll-mt-24">
            <SectionTitle>
                <span id={`${id}-title`}>{title}</span>
            </SectionTitle>
            <Card className="relative">
                {canEdit && (
                    <Button asChild variant="secondary" size="sm" className="absolute right-4 top-4">
                        <Link to={`/admin/contenido/${section}`} aria-label={`Editar ${title}`}>
                            <Pencil aria-hidden /> Editar
                        </Link>
                    </Button>
                )}
                {html === undefined ? <Spinner /> : <RichContent html={html} className="text-lg leading-relaxed text-silver-800" />}
            </Card>
        </section>
    );
}

export function HomePage() {
    useDocumentTitle();
    const { data: user } = useMe();
    const content = useSiteContent();
    const posts = useBlogPosts(5);
    const { hash } = useLocation();
    const isAdmin = Boolean(user?.is_admin);

    // Las anclas (#historia, #blog…) apuntan a secciones que aparecen cuando llegan los datos.
    useEffect(() => {
        if (hash && content.data && posts.data) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [hash, content.data, posts.data]);

    return (
        <Surface className="mx-auto max-w-5xl">
            <section id="titulo" className="mb-6 text-center">
                <h1 className="mb-2 font-display text-[2.75rem] tracking-tight text-silver-900 sm:text-5xl md:text-6xl lg:text-7xl">JP Joyas</h1>
                <p className="font-display text-lg text-silver-800">Joyería online de Villarrica.</p>
                <div className="mt-4 inline-block rounded-lg border border-silver-500 px-6 py-4">
                    <p className="mb-4 text-lg text-silver-800">Accede al catálogo de mis redes sociales</p>
                    <SocialLinks linkClassName="border-silver-600 text-silver-900 hover:bg-silver-200" />
                </div>
            </section>

            <div className="mb-12 flex justify-center">
                <picture>
                    <source media="(min-width: 768px)" srcSet="/images/home.jpg" />
                    <img src="/images/home-mobile.jpg" alt="Joyas de plata de JP Joyas" className="h-auto w-auto rounded-xl shadow-lg" />
                </picture>
            </div>

            <section id="servicios" aria-labelledby="servicios-title" className="mb-16 scroll-mt-24">
                <SectionTitle>
                    <span id="servicios-title">Servicios</span>
                </SectionTitle>
                <div className="grid gap-6 md:grid-cols-2">
                    {SERVICES.map((s) => (
                        <Card key={s.title}>
                            <h3 className="mb-2 text-xl font-bold text-silver-900">{s.title}</h3>
                            <p className="text-silver-700">{s.text}</p>
                        </Card>
                    ))}
                </div>
            </section>

            {content.isError ? (
                <PageError message="No pudimos cargar la presentación." onRetry={() => content.refetch()} />
            ) : (
                <>
                    <EditableSection id="presentacion" title="Presentación" section="descripcion" html={content.data?.descripcion} canEdit={isAdmin} />
                    <EditableSection id="historia" title="Quién soy" section="historia" html={content.data?.historia} canEdit={isAdmin} />
                </>
            )}

            <section id="blog" aria-labelledby="blog-title" className="scroll-mt-24">
                <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <SectionTitle>
                        <span id="blog-title">Datos</span>
                    </SectionTitle>
                    {isAdmin && (
                        <Button asChild variant="secondary">
                            <Link to="/admin/blog/nuevo">
                                <Plus aria-hidden /> Nueva publicación
                            </Link>
                        </Button>
                    )}
                </div>
                {posts.isPending && <Spinner />}
                {posts.isError && <PageError message="No pudimos cargar las publicaciones." onRetry={() => posts.refetch()} />}
                {posts.data?.data.length === 0 && <Card>No hay publicaciones aún.</Card>}
                {posts.data && posts.data.data.length > 0 && (
                    <div className="space-y-8">
                        {posts.data.data.map((post) => (
                            <BlogPostCard key={post.id} post={post} />
                        ))}
                        {posts.data.meta.total > posts.data.data.length && (
                            <div className="text-center">
                                <Button asChild variant="secondary">
                                    <Link to="/blog">Ver todas las publicaciones</Link>
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </section>
        </Surface>
    );
}
