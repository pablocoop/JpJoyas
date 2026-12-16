<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\ContentSection;
use App\Http\Controllers\Controller;
use App\Models\InfoContent;
use App\Support\HtmlSanitizer;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ContentController extends Controller
{
    /**
     * Actualiza un texto institucional.
     */
    public function update(Request $request, ContentSection $section, HtmlSanitizer $sanitizer): Response
    {
        $validated = $request->validate([
            'html' => ['required', 'string', 'max:100000'],
        ]);

        $html = $sanitizer->clean($validated['html']);

        if ($sanitizer->toText($html) === '') {
            abort(422, 'El texto no puede quedar vacío.');
        }

        $content = InfoContent::query()->firstOrNew(['section' => $section->value]);
        $content->body = $html;
        $content->save();

        activity('contenido')
            ->causedBy($request->user())
            ->performedOn($content)
            ->event('updated')
            ->log("Actualizó \"{$section->label()}\"");

        return response()->noContent();
    }
}
