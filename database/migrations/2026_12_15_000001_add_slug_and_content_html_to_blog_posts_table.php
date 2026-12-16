<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * - slug: dirección legible de cada publicación (/blog/anillo-de-plata).
 * - content_html: contenido escrito con el editor del dashboard. Las
 *   publicaciones antiguas mantienen su contenido en rich_texts.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('blog_posts', function (Blueprint $table) {
            $table->string('slug')->nullable()->unique()->after('title');
            $table->longText('content_html')->nullable()->after('body');
        });

        $used = [];
        foreach (DB::table('blog_posts')->orderBy('id')->get(['id', 'title']) as $post) {
            $base = Str::slug($post->title) ?: 'publicacion';
            $slug = $base;
            $suffix = 2;
            while (in_array($slug, $used, true)) {
                $slug = "{$base}-{$suffix}";
                $suffix++;
            }
            $used[] = $slug;
            DB::table('blog_posts')->where('id', $post->id)->update(['slug' => $slug]);
        }
    }

    public function down(): void
    {
        Schema::table('blog_posts', function (Blueprint $table) {
            $table->dropUnique(['slug']);
            $table->dropColumn(['slug', 'content_html']);
        });
    }
};
