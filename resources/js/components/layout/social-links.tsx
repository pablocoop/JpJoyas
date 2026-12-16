import { Camera, MessageCircle, ThumbsUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export const SOCIAL_LINKS = [
    { label: 'WhatsApp', href: 'https://wa.me/message/RCSEZTH4EZGMA1', icon: MessageCircle },
    { label: 'Instagram', href: 'https://www.instagram.com/jp.joyas/', icon: Camera },
    { label: 'Facebook', href: 'https://www.facebook.com/JuanPabloOsorioJP/', icon: ThumbsUp },
] as const;

export function SocialLinks({ className, linkClassName }: { className?: string; linkClassName?: string }) {
    return (
        <ul className={cn('flex flex-wrap justify-center gap-3', className)}>
            {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                    <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                            'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                            linkClassName,
                        )}
                    >
                        <Icon className="size-4" aria-hidden />
                        {label}
                    </a>
                </li>
            ))}
        </ul>
    );
}
