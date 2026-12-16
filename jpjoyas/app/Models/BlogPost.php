<?php

namespace App\Models;

use App\Support\HtmlSanitizer;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tonysm\RichTextLaravel\Casts\AsRichTextContent;
use Tonysm\RichTextLaravel\Models\Traits\HasRichText;

/**
 * Publicación del blog ("Datos").
 *
 * El contenido nuevo se guarda como HTML saneado en `content_html`. Las
 * publicaciones antiguas, escritas con Trix, siguen en la tabla `rich_texts`
 * (atributo `body`) y se leen desde ahí mientras `content_html` esté vacío.
 *
 * @property string $slug
 * @property string|null $content_html
 */
class BlogPost extends Model
{
    use HasFactory, HasRichText;

    protected $fillable = [
        'title',
        'body',
        'image_path',
        'video_path',
        'user_id',
    ];

    protected $casts = [
        'body' => AsRichTextContent::class,
    ];

    protected array $richTextAttributes = ['body'];

    /** Carpetas del disco público donde viven las imágenes insertadas en el contenido. */
    private const CONTENT_IMAGE_DIRS = ['trix-images', 'content-images'];

    private ?string $renderedHtml = null;

    protected static function booted(): void
    {
        static::creating(function (BlogPost $post) {
            if (blank($post->slug)) {
                $post->slug = static::uniqueSlug($post->title);
            }
        });

        static::saving(fn (BlogPost $post) => $post->renderedHtml = null);

        // Al borrar una publicación se eliminan las imágenes que insertó en su contenido.
        static::deleting(function (BlogPost $post) {
            foreach ($post->contentImagePaths() as $path) {
                if (Storage::disk('public')->exists($path)) {
                    Storage::disk('public')->delete($path);
                } else {
                    Log::warning('Imagen de publicación no encontrada al borrar', ['path' => $path]);
                }
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Slug único a partir del título: "anillo-de-plata", "anillo-de-plata-2"…
     * El slug no cambia al editar el título, para no romper enlaces.
     */
    public static function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'publicacion';
        $slug = $base;
        $suffix = 2;

        while (static::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }

    /** Contenido listo para mostrar (HTML saneado). */
    public function html(): string
    {
        if ($this->renderedHtml !== null) {
            return $this->renderedHtml;
        }

        $raw = $this->content_html ?? $this->legacyHtml();

        return $this->renderedHtml = app(HtmlSanitizer::class)->clean($raw);
    }

    public function excerpt(int $limit = 300): string
    {
        return Str::limit(app(HtmlSanitizer::class)->toText($this->html()), $limit);
    }

    /** Imagen de portada: la imagen adjunta o, si no hay, la primera del contenido. */
    public function coverImageUrl(): ?string
    {
        if ($this->image_path) {
            return Storage::disk('public')->url($this->image_path);
        }

        return preg_match('/<img[^>]+src="([^"]+)"/i', $this->html(), $match) ? html_entity_decode($match[1]) : null;
    }

    /**
     * HTML de una publicación escrita con Trix. render() convierte los
     * adjuntos (<rich-text-attachment>) en <figure><img>; toHtml() los dejaría
     * crudos y el saneamiento los eliminaría.
     */
    private function legacyHtml(): string
    {
        $body = $this->body;

        return $body ? (string) $body->render() : '';
    }

    /** @return list<string> Rutas en el disco público de las imágenes del contenido. */
    private function contentImagePaths(): array
    {
        $html = ($this->content_html ?? '').' '.$this->legacyHtml();
        $dirs = implode('|', self::CONTENT_IMAGE_DIRS);
        preg_match_all('#/storage/((?:'.$dirs.')/[^"\'\s>]+)#i', $html, $matches);

        return array_values(array_unique($matches[1]));
    }
}
