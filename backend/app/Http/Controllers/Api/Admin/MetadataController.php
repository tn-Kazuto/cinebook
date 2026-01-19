<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Genre;
use App\Models\Language;
use App\Models\City;
use Illuminate\Http\Request;

class MetadataController extends Controller
{
    /**
     * Lấy toàn bộ dữ liệu metadata cho admin forms
     */
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'genres' => Genre::all(),
                'languages' => Language::all(),
                'cities' => City::all(),
            ]
        ]);
    }
}
