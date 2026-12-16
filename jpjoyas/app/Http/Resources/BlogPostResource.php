<?php

namespace App\Http\Resources;

use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin BlogPost */
class BlogPostResource extends JsonResource
{
    /** Incluye el contenido completo (detalle) o solo el extracto (listados). */
    private bool $withContent = false;

    public function withContent(): static
    {
        $this->withContent = true;

        return $this;
    }

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $data = [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'author' => $this->user?->name ?? 'JP Joyas',
            'published_at' => $this->created_at?->toIso8601String(),
            'excerpt' => $this->excerpt(),
            'cover_image_url' => $this->coverImageUrl(),
        ];

        if ($this->withContent) {
            $data += [
                'html' => $this->html(),
                'image_url' => $this->image_path ? asset('storage/'.$this->image_path) : null,
                'video_url' => $this->video_path ? asset('storage/'.$this->video_path) : null,
            ];
        }

        return $data;
    }
}
