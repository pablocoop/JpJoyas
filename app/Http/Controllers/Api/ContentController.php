<?php

namespace App\Http\Controllers\Api;

use App\Enums\ContentSection;
use App\Http\Controllers\Controller;
use App\Models\InfoContent;
use App\Support\HtmlSanitizer;
use Illuminate\Http\JsonResponse;

class ContentController extends Controller
{
    /**
     * Textos institucionales del sitio (HTML saneado).
     *
     * @response array{data: array{descripcion: string, historia: string}}
     */
    public function show(HtmlSanitizer $sanitizer): JsonResponse
    {
        $stored = InfoContent::query()->pluck('body', 'section');

        $data = collect(ContentSection::cases())
            ->mapWithKeys(fn (ContentSection $section) => [
                $section->value => $sanitizer->clean($stored[$section->value] ?? ''),
            ]);

        return response()->json(['data' => $data]);
    }
}
