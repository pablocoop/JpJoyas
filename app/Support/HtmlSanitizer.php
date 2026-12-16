<?php

namespace App\Support;

use Symfony\Component\HtmlSanitizer\HtmlSanitizer as SymfonySanitizer;
use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;

/**
 * Sanea el HTML que escribe el administrador (blog y textos del sitio) antes de
 * guardarlo y antes de entregarlo por la API. Permite el formato básico del
 * editor (párrafos, títulos, listas, enlaces, citas e imágenes) y elimina
 * scripts, estilos, atributos de eventos y esquemas peligrosos.
 */
class HtmlSanitizer
{
    private SymfonySanitizer $sanitizer;

    public function __construct()
    {
        $config = (new HtmlSanitizerConfig)
            ->allowSafeElements()
            ->allowElement('figure', ['class'])
            ->allowElement('figcaption')
            ->allowElement('img', ['src', 'alt', 'width', 'height', 'title'])
            ->allowElement('a', ['href', 'title', 'target', 'rel'])
            ->allowLinkSchemes(['https', 'http', 'mailto', 'tel'])
            ->allowMediaSchemes(['https', 'http'])
            ->allowRelativeLinks()
            ->allowRelativeMedias()
            ->forceAttribute('a', 'rel', 'noopener noreferrer')
            ->withMaxInputLength(200_000);

        $this->sanitizer = new SymfonySanitizer($config);
    }

    public function clean(?string $html): string
    {
        return trim($this->sanitizer->sanitize($html ?? ''));
    }

    /** Texto plano del HTML, útil para extractos y metadatos. */
    public function toText(?string $html): string
    {
        $text = html_entity_decode(strip_tags(str_replace(['</p>', '<br>', '<br/>', '<br />'], ' ', $html ?? '')), ENT_QUOTES | ENT_HTML5);

        return trim(preg_replace('/\s+/u', ' ', $text) ?? '');
    }
}
