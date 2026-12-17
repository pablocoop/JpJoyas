import { SocialLinks } from './social-links';

export function SiteFooter() {
    return (
        <footer className="mt-16 border-t border-line bg-bg-deep/80">
            <div className="mx-auto max-w-4xl px-6 py-8 text-center text-sm text-text">
                <p className="mb-4 font-semibold">Contáctame solo por teléfono o WhatsApp</p>
                <SocialLinks linkClassName="border-line-strong text-text hover:bg-surface-2" />
                <p className="mt-6 text-muted">© {new Date().getFullYear()} JP Joyas · Villarrica</p>
            </div>
        </footer>
    );
}
