<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use Illuminate\Http\RedirectResponse;

/**
 * Las publicaciones se identificaban por número (/blog/16). Redirige de forma
 * permanente a la dirección con slug para no perder enlaces compartidos.
 */
class LegacyBlogRedirectController extends Controller
{
    public function __invoke(int $id): RedirectResponse
    {
        $post = BlogPost::query()->findOrFail($id);

        return redirect('/blog/'.$post->slug, 301);
    }
}
