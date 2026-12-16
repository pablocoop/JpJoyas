<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BlogPostResource;
use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BlogPostController extends Controller
{
    /**
     * Publicaciones, de la más reciente a la más antigua.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = min(max((int) $request->integer('per_page', 10), 1), 50);

        $posts = BlogPost::query()->with('user')->latest()->paginate($perPage);

        return BlogPostResource::collection($posts);
    }

    /**
     * Una publicación con su contenido completo.
     */
    public function show(BlogPost $post): BlogPostResource
    {
        return (new BlogPostResource($post->load('user')))->withContent();
    }
}
