import { SocialLinks } from './social-links';

export function SiteFooter() {
    return (
        <footer className="mt-16 border-t border-silver-900 bg-black">
            <div className="mx-auto max-w-4xl px-6 py-8 text-center text-sm text-silver-100">
                <p className="mb-4 font-semibold">Contáctame solo por teléfono o WhatsApp</p>
                <SocialLinks linkClassName="border-silver-700 text-silver-100 hover:bg-silver-900" />
                <p className="mt-6 text-silver-400">© {new Date().getFullYear()} JP Joyas · Villarrica</p>
            </div>
        </footer>
    );
}
