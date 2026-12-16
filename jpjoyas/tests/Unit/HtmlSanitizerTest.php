<?php

namespace Tests\Unit;

use App\Support\HtmlSanitizer;
use PHPUnit\Framework\TestCase;

class HtmlSanitizerTest extends TestCase
{
    public function test_keeps_editor_formatting(): void
    {
        $html = '<h2>Título</h2><p><strong>a</strong> <em>b</em></p><ul><li>c</li></ul><blockquote>d</blockquote>';

        $this->assertSame($html, (new HtmlSanitizer)->clean($html));
    }

    public function test_removes_scripts_events_and_dangerous_links(): void
    {
        $clean = (new HtmlSanitizer)->clean('<p onmouseover="x()" style="color:red">t</p><script>x()</script><iframe src="https://e.com"></iframe><a href="javascript:x()">l</a>');

        $this->assertSame('<p>t</p><a rel="noopener noreferrer">l</a>', $clean);
    }

    public function test_keeps_relative_images_and_forces_safe_link_rel(): void
    {
        $clean = (new HtmlSanitizer)->clean('<img src="/storage/content-images/a.jpg" alt="A"><a href="https://jpjoyas.cl" target="_blank">x</a>');

        $this->assertSame('<img src="/storage/content-images/a.jpg" alt="A" /><a href="https://jpjoyas.cl" target="_blank" rel="noopener noreferrer">x</a>', $clean);
    }

    public function test_to_text_flattens_html(): void
    {
        $this->assertSame('Hola mundo & más', (new HtmlSanitizer)->toText('<p>Hola</p><p>mundo &amp; <b>más</b></p>'));
    }
}
