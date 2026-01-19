<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Movie;
use App\Models\Genre;
use App\Models\Language;
use App\Models\Cast;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

/**
 * Admin Controller: MovieController
 * Mục đích: Quản lý CRUD phim (chỉ admin)
 */
class MovieController extends Controller
{
    /**
     * Danh sách tất cả phim (bao gồm cả phim ẩn)
     * GET /api/admin/movies
     */
    public function index(Request $request)
    {
        $query = Movie::with(['genres', 'languages', 'cast']);

        // Search
        if ($request->has('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $movies = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $movies
        ]);
    }

    /**
     * Thêm phim mới
     * POST /api/admin/movies
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'duration' => 'required|integer|min:1',
            'release_date' => 'required|date',
            'status' => 'required|in:now_showing,coming_soon,ended',
            'poster_url' => 'nullable|string',
            'trailer_url' => 'nullable|string',
            'rating' => 'nullable|numeric|min:0|max:10',
            'genre_ids' => 'nullable|array',
            'genre_ids.*' => 'exists:genres,genre_id',
            'language_ids' => 'nullable|array',
            'language_ids.*' => 'exists:languages,language_id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $movie = Movie::create($request->except(['genre_ids', 'language_ids']));

        // Attach relationships
        if ($request->has('genre_ids')) {
            $movie->genres()->attach($request->genre_ids);
        }

        if ($request->has('language_ids')) {
            $movie->languages()->attach($request->language_ids);
        }

        $movie->load(['genres', 'languages']);

        return response()->json([
            'success' => true,
            'message' => 'Phim đã được tạo thành công',
            'data' => $movie
        ], 201);
    }

    /**
     * Cập nhật phim
     * PUT /api/admin/movies/{id}
     */
    public function update(Request $request, $id)
    {
        $movie = Movie::find($id);

        if (!$movie) {
            return response()->json([
                'success' => false,
                'message' => 'Phim không tồn tại'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'duration' => 'sometimes|integer|min:1',
            'release_date' => 'sometimes|date',
            'status' => 'sometimes|in:now_showing,coming_soon,ended',
            'poster_url' => 'nullable|string',
            'trailer_url' => 'nullable|string',
            'rating' => 'nullable|numeric|min:0|max:10',
            'genre_ids' => 'nullable|array',
            'genre_ids.*' => 'exists:genres,genre_id',
            'language_ids' => 'nullable|array',
            'language_ids.*' => 'exists:languages,language_id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $movie->update($request->except(['genre_ids', 'language_ids']));

        // Sync relationships
        if ($request->has('genre_ids')) {
            $movie->genres()->sync($request->genre_ids);
        }

        if ($request->has('language_ids')) {
            $movie->languages()->sync($request->language_ids);
        }

        $movie->load(['genres', 'languages']);

        return response()->json([
            'success' => true,
            'message' => 'Phim đã được cập nhật',
            'data' => $movie
        ]);
    }

    /**
     * Xóa phim
     * DELETE /api/admin/movies/{id}
     */
    public function destroy($id)
    {
        $movie = Movie::find($id);

        if (!$movie) {
            return response()->json([
                'success' => false,
                'message' => 'Phim không tồn tại'
            ], 404);
        }

        // Kiểm tra xem phim có suất chiếu nào không
        if ($movie->showtimes()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Không thể xóa phim đang có suất chiếu. Hãy đổi status thành "ended" thay vì xóa.'
            ], 400);
        }

        $movie->delete();

        return response()->json([
            'success' => true,
            'message' => 'Phim đã được xóa'
        ]);
    }
}
