<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BlogPostRequest;
use App\Http\Resources\BlogPostResource;
use App\Models\BlogPost;
use App\Support\HtmlSanitizer;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

class BlogPostController extends Controller
{
    public function __construct(private readonly HtmlSanitizer $sanitizer) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = min(max((int) $request->integer('per_page', 20), 1), 100);

        return BlogPostResource::collection(BlogPost::query()->with('user')->latest()->paginate($perPage));
    }

    public function show(BlogPost $post): BlogPostResource
    {
        return (new BlogPostResource($post->load('user')))->withContent();
    }

    public function store(BlogPostRequest $request): BlogPostResource
    {
        $post = new BlogPost(['title' => $request->validated('title')]);
        $post->user()->associate($request->user());
        $post->content_html = $this->cleanContent($request->validated('html'));
        $post->save();

        $this->log($request, $post, 'created', "Creó la publicación \"{$post->title}\"");

        return (new BlogPostResource($post->load('user')))->withContent();
    }

    public function update(BlogPostRequest $request, BlogPost $post): BlogPostResource
    {
        $post->title = $request->validated('title');
        $post->content_html = $this->cleanContent($request->validated('html'));
        $post->save();

        $this->log($request, $post, 'updated', "Editó la publicación \"{$post->title}\"");

        return (new BlogPostResource($post->load('user')))->withContent();
    }

    public function destroy(Request $request, BlogPost $post): Response
    {
        $this->log($request, $post, 'deleted', "Eliminó la publicación \"{$post->title}\"");
        $post->delete();

        return response()->noContent();
    }

    private function cleanContent(string $html): string
    {
        $clean = $this->sanitizer->clean($html);

        if ($this->sanitizer->toText($clean) === '' && ! str_contains($clean, '<img')) {
            throw ValidationException::withMessages(['html' => 'El contenido no puede quedar vacío.']);
        }

        return $clean;
    }

    private function log(Request $request, BlogPost $post, string $event, string $description): void
    {
        activity('blog')->causedBy($request->user())->performedOn($post)->event($event)->log($description);
    }
}
