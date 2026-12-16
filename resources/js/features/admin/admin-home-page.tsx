import { FileText, History, PenLine } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '@/components/ui/card';
import { useDocumentTitle } from '@/lib/use-document-title';

const SHORTCUTS = [
    { to: '/admin/contenido/descripcion', title: 'Presentación', text: 'Texto de presentación de la portada.', icon: PenLine },
    { to: '/admin/contenido/historia', title: 'Quién soy', text: 'Historia de JP Joyas.', icon: PenLine },
    { to: '/admin/blog', title: 'Publicaciones', text: 'Crear, editar y eliminar entradas de "Datos".', icon: FileText },
    { to: '/admin/actividad', title: 'Actividad', text: 'Registro de cambios hechos desde el dashboard.', icon: History },
];

export default function AdminHomePage() {
    useDocumentTitle('Dashboard');
    return (
        <div>
            <h1 className="font-display text-4xl text-silver-900">Dashboard</h1>
            <p className="mt-2 text-silver-800">Administra el contenido del sitio.</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {SHORTCUTS.map(({ to, title, text, icon: Icon }) => (
                    <li key={to}>
                        <Link to={to} className="block h-full rounded-(--radius-card) focus-visible:outline-2 focus-visible:outline-silver-700">
                            <Card className="h-full transition-shadow hover:shadow-lg">
                                <Icon className="size-5 text-silver-700" aria-hidden />
                                <h2 className="mt-2 text-lg font-semibold text-silver-900">{title}</h2>
                                <p className="text-sm text-silver-700">{text}</p>
                            </Card>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
