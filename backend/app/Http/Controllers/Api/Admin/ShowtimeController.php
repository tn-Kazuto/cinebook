<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Showtime;
use App\Models\Movie;
use App\Models\Theater;
use App\Models\Room;
use App\Models\Seat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

/**
 * Admin Controller: ShowtimeController
 * Mục đích: Quản lý suất chiếu và định giá (chỉ admin)
 */
class ShowtimeController extends Controller
{
    /**
     * Danh sách tất cả suất chiếu
     * GET /api/admin/showtimes
     */
    public function index(Request $request)
    {
        $query = Showtime::with(['movie', 'theater', 'room']);

        // Filter by movie
        if ($request->has('movie_id')) {
            $query->where('movie_id', $request->movie_id);
        }

        // Filter by theater
        if ($request->has('theater_id')) {
            $query->where('theater_id', $request->theater_id);
        }

        // Filter by date
        if ($request->has('date')) {
            $query->whereDate('show_date', $request->date);
        }

        $showtimes = $query->orderBy('show_date', 'desc')
            ->orderBy('show_time', 'desc')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $showtimes
        ]);
    }

    /**
     * Thêm suất chiếu mới
     * POST /api/admin/showtimes
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'movie_id' => 'required|exists:movies,movie_id', // Changed id to movie_id
            'theater_id' => 'required|exists:theaters,theater_id', // Changed id to theater_id
            'room_id' => 'required|exists:rooms,room_id', // Changed id to room_id
            'show_date' => 'required|date',
            'show_time' => 'required|date_format:H:i',
            'base_price' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Kiểm tra room có thuộc theater không
        $room = Room::where('room_id', $request->room_id)
            ->where('theater_id', $request->theater_id)
            ->first();

        if (!$room) {
            return response()->json([
                'success' => false,
                'message' => 'Phòng chiếu không thuộc rạp này'
            ], 400);
        }

        // --- LOGIC KIỂM TRA TRÙNG LỊCH (CONFLICT CHECK) ---
        $movie = Movie::find($request->movie_id);
        if (!$movie) {
            return response()->json(['success' => false, 'message' => 'Phim không tồn tại'], 404);
        }

        $cleaningTime = 15;
        $newStart = Carbon::parse($request->show_date . ' ' . $request->show_time);
        $newEnd = $newStart->copy()->addMinutes($movie->duration + $cleaningTime);

        // Check overlap
        // We need to check against 'start_time' column since show_date/show_time are not columns
        $existingShowtimes = Showtime::with('movie')
            ->where('room_id', $request->room_id)
            ->whereRaw("DATE(start_time) = ?", [$request->show_date])
            ->get();

        foreach ($existingShowtimes as $existing) {
            $existingStart = Carbon::parse($existing->start_time);
            $duration = $existing->movie ? $existing->movie->duration : 0;
            $existingEnd = $existingStart->copy()->addMinutes($duration + $cleaningTime);

            if ($newStart->lt($existingEnd) && $newEnd->gt($existingStart)) {
                return response()->json([
                    'success' => false,
                    'message' => "Phòng chiếu bị trùng lịch! Phòng bận từ " . $existingStart->format('H:i') . " đến " . $existingEnd->format('H:i') . " (Gồm dọn dẹp)."
                ], 400);
            }
        }

        DB::beginTransaction();
        try {
            $data = $request->all();
            $data['start_time'] = $newStart;
            // Remove helper fields not in DB
            unset($data['show_date']);
            unset($data['show_time']);
            unset($data['gold_price']);
            unset($data['platinum_price']);
            unset($data['box_price']);

            $showtime = Showtime::create($data);

            // No seat creation needed for dynamic booking system

            DB::commit();

            $showtime->load(['movie', 'theater', 'room']);

            return response()->json([
                'success' => true,
                'message' => 'Suất chiếu đã được tạo thành công',
                'data' => $showtime
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Lỗi khi tạo suất chiếu: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Cập nhật suất chiếu
     * PUT /api/admin/showtimes/{id}
     */
    public function update(Request $request, $id)
    {
        $showtime = Showtime::find($id);

        if (!$showtime) {
            return response()->json([
                'success' => false,
                'message' => 'Suất chiếu không tồn tại'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'show_date' => 'sometimes|date',
            'show_time' => 'sometimes|date_format:H:i',
            'base_price' => 'sometimes|numeric|min:0',
            'gold_price' => 'nullable|numeric|min:0',
            'platinum_price' => 'nullable|numeric|min:0',
            'box_price' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->all();

        // Handle combined start_time if date or time is changed
        if ($request->has('show_date') || $request->has('show_time')) {
            $currentStartTime = Carbon::parse($showtime->start_time);
            $newDate = $request->get('show_date', $currentStartTime->toDateString());
            $newTime = $request->get('show_time', $currentStartTime->toTimeString());
            $data['start_time'] = Carbon::parse($newDate . ' ' . $newTime);
        }

        // --- CONFLICT CHECK (Optional but recommended for update too) ---
        if (isset($data['start_time']) || $request->has('room_id')) {
            $checkStart = isset($data['start_time']) ? Carbon::parse($data['start_time']) : Carbon::parse($showtime->start_time);
            $checkRoomId = $request->get('room_id', $showtime->room_id);
            $movie = Movie::find($showtime->movie_id);
            $cleaningTime = 15;
            $checkEnd = $checkStart->copy()->addMinutes(($movie->duration ?? 120) + $cleaningTime);

            $overlap = Showtime::where('room_id', $checkRoomId)
                ->where('showtime_id', '!=', $id)
                ->where(function ($query) use ($checkStart, $checkEnd) {
                    $query->where('start_time', '<', $checkEnd)
                        ->whereRaw('DATE_ADD(start_time, INTERVAL (SELECT duration FROM movies WHERE movies.movie_id = showtimes.movie_id) + 15 MINUTE) > ?', [$checkStart]);
                })->exists();

            if ($overlap) {
                return response()->json([
                    'success' => false,
                    'message' => 'Phòng chiếu bị trùng lịch với suất chiếu khác!'
                ], 400);
            }
        }

        // Remove helper fields
        unset($data['show_date']);
        unset($data['show_time']);

        $showtime->update($data);
        $showtime->load(['movie', 'theater', 'room']);

        return response()->json([
            'success' => true,
            'message' => 'Suất chiếu đã được cập nhật',
            'data' => $showtime
        ]);
    }

    /**
     * Xóa suất chiếu
     * DELETE /api/admin/showtimes/{id}
     */
    public function destroy($id)
    {
        $showtime = Showtime::find($id);

        if (!$showtime) {
            return response()->json([
                'success' => false,
                'message' => 'Suất chiếu không tồn tại'
            ], 404);
        }

        // Kiểm tra xem có booking nào không
        if ($showtime->bookings()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Không thể xóa suất chiếu đã có người đặt vé'
            ], 400);
        }

        $showtime->delete();

        return response()->json([
            'success' => true,
            'message' => 'Suất chiếu đã được xóa'
        ]);
    }
}
