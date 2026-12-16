import Image from '@tiptap/extension-image';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Heading2, ImagePlus, Italic, Link as LinkIcon, List, ListOrdered, Quote, Redo2, Undo2 } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { uploadImage } from './api';

interface RichTextEditorProps {
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
    allowImages?: boolean;
    label: string;
}

/**
 * Editor de texto enriquecido (Tiptap). Produce HTML que el servidor sanea
 * antes de guardar. Las imágenes se suben al servidor; nunca se guardan en
 * base64 dentro del texto.
 */
export function RichTextEditor({ value, onChange, placeholder, allowImages = false, label }: RichTextEditorProps) {
    const fileInput = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } }),
            Image.configure({ allowBase64: false }),
        ],
        content: value,
        editorProps: {
            attributes: {
                class: 'tiptap prose max-w-none px-4 py-3',
                'aria-label': label,
                'data-placeholder': placeholder ?? '',
            },
        },
        onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
        immediatelyRender: true,
    });

    const state = useEditorState({
        editor,
        selector: ({ editor: e }) => ({
            bold: e?.isActive('bold') ?? false,
            italic: e?.isActive('italic') ?? false,
            h2: e?.isActive('heading', { level: 2 }) ?? false,
            bullet: e?.isActive('bulletList') ?? false,
            ordered: e?.isActive('orderedList') ?? false,
            quote: e?.isActive('blockquote') ?? false,
            link: e?.isActive('link') ?? false,
        }),
    });

    async function handleImage(file: File) {
        if (!editor) return;
        setUploadError(null);
        setUploading(true);
        try {
            const { url } = await uploadImage(file);
            editor.chain().focus().setImage({ src: url, alt: '' }).run();
        } catch {
            setUploadError('No se pudo subir la imagen (JPG, PNG, WebP o GIF de hasta 5 MB).');
        } finally {
            setUploading(false);
        }
    }

    function toggleLink() {
        if (!editor) return;
        if (state?.link) {
            editor.chain().focus().unsetLink().run();
            return;
        }
        const url = window.prompt('Dirección del enlace (https://…)');
        if (url) editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }

    if (!editor) return null;

    return (
        <div className="overflow-hidden rounded-lg border border-silver-300 bg-white">
            <div role="toolbar" aria-label={`Formato de ${label}`} className="flex flex-wrap gap-1 border-b border-silver-200 bg-silver-50 p-1.5">
                <ToolButton label="Negrita" active={state?.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
                    <Bold />
                </ToolButton>
                <ToolButton label="Cursiva" active={state?.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
                    <Italic />
                </ToolButton>
                <ToolButton label="Subtítulo" active={state?.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
                    <Heading2 />
                </ToolButton>
                <ToolButton label="Lista" active={state?.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
                    <List />
                </ToolButton>
                <ToolButton label="Lista numerada" active={state?.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
                    <ListOrdered />
                </ToolButton>
                <ToolButton label="Cita" active={state?.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
                    <Quote />
                </ToolButton>
                <ToolButton label="Enlace" active={state?.link} onClick={toggleLink}>
                    <LinkIcon />
                </ToolButton>
                {allowImages && (
                    <>
                        <ToolButton label={uploading ? 'Subiendo imagen…' : 'Insertar imagen'} onClick={() => fileInput.current?.click()} disabled={uploading}>
                            <ImagePlus />
                        </ToolButton>
                        <input
                            ref={fileInput}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="sr-only"
                            tabIndex={-1}
                            aria-hidden
                            data-testid="editor-image-input"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void handleImage(file);
                                e.target.value = '';
                            }}
                        />
                    </>
                )}
                <span className="mx-1 w-px bg-silver-200" aria-hidden />
                <ToolButton label="Deshacer" onClick={() => editor.chain().focus().undo().run()}>
                    <Undo2 />
                </ToolButton>
                <ToolButton label="Rehacer" onClick={() => editor.chain().focus().redo().run()}>
                    <Redo2 />
                </ToolButton>
            </div>
            {uploadError && <p className="px-4 pt-2 text-sm text-danger" role="alert">{uploadError}</p>}
            <EditorContent editor={editor} />
        </div>
    );
}

function ToolButton({ label, active, onClick, disabled, children }: { label: string; active?: boolean; onClick: () => void; disabled?: boolean; children: ReactNode }) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={active}
            disabled={disabled}
            onClick={onClick}
            className={cn('rounded-md p-2 text-silver-800 hover:bg-silver-200 disabled:opacity-50 [&_svg]:size-4', active && 'bg-silver-200 text-ink')}
        >
            {children}
        </button>
    );
}
