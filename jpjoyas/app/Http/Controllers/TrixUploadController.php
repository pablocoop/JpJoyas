<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class TrixUploadController extends Controller
{
    /**
     * Guarda una imagen insertada desde el editor del blog.
     * Solo acepta imágenes de hasta 5 MB.
     */
    public function upload(Request $request)
    {
        $request->validate([
            'attachment' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ]);

        $path = $request->file('attachment')->store('trix-images', 'public');

        return response()->json([
            'url' => asset('storage/'.$path),
        ]);
    }
}
