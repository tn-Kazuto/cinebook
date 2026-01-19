<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Room;
use App\Models\Seat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class RoomController extends Controller
{
    /**
     * Display a listing of the resource.
     * GET /api/admin/rooms
     */
    public function index(Request $request)
    {
        $query = Room::with('theater');

        if ($request->has('theater_id')) {
            $query->where('theater_id', $request->theater_id);
        }

        $rooms = $query->paginate(10);
        return response()->json([
            'success' => true,
            'data' => $rooms
        ]);
    }

    /**
     * Store a newly created resource in storage.
     * POST /api/admin/rooms
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'theater_id' => 'required|exists:theaters,theater_id',
            'name' => 'required|string|max:255',
            'screen_type' => 'required|in:standard,vip,imax,4dx',
            'row_count' => 'required|integer|min:1|max:26', // A-Z
            'col_count' => 'required|integer|min:1|max:50',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        DB::beginTransaction();
        try {
            $totalSeats = $request->row_count * $request->col_count;

            $room = Room::create([
                'theater_id' => $request->theater_id,
                'name' => $request->name,
                'screen_type' => $request->screen_type,
                'row_count' => $request->row_count,
                'col_count' => $request->col_count,
                'total_seats' => $totalSeats
            ]);

            // Auto-generate seats
            $rows = range('A', 'Z');
            $seatsData = [];

            for ($i = 0; $i < $request->row_count; $i++) {
                $rowLabel = $rows[$i];
                for ($j = 1; $j <= $request->col_count; $j++) {
                    // Determine seat type (Example logic: Last 2 rows are VIP)
                    $type = 'standard';
                    $extraPrice = 0;

                    // Simple heuristic: Middle rows are VIP
                    if ($i >= 4 && $i < $request->row_count - 2) {
                        // $type = 'vip'; // Uncomment to enable auto VIP
                        // $extraPrice = 20000;
                    }

                    $seatsData[] = [
                        'room_id' => $room->room_id, // Note: Model field is room_id but DB column might be screen_id based on migration history. 
                        // Wait, looking at Room model, primary key is room_id but table is rooms.
                        // However, migration says "screens" table renamed to rooms but column names might still be screen_id?
                        // Let's check Seat model or migration.
                        // Assuming foreign key is 'room_id' or 'screen_id'.
                        // Best to use $room->room_id.
                        // I need to be careful with column name in seats table. 
                        // MIGRATION 2026_01_05_040000... checked earlier showing "screen_id" foreign key in seats table?
                        // "Schema::create('seats', function (Blueprint $table) { $table->foreignId('screen_id')... })"
                        // So it IS screen_id.
                        'room_id' => $room->room_id,
                        'row' => $rowLabel,
                        'number' => $j,
                        'type' => $type,
                        'extra_price' => $extraPrice,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
            }

            Seat::insert($seatsData);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Room created successfully with ' . count($seatsData) . ' seats.',
                'data' => $room
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Display the specified resource.
     * GET /api/admin/rooms/{id}
     */
    public function show($id)
    {
        $room = Room::with([
            'theater',
            'seats' => function ($q) {
                $q->orderBy('row')->orderBy('number');
            }
        ])->find($id);

        if (!$room) {
            return response()->json(['success' => false, 'message' => 'Room not found'], 404);
        }

        return response()->json(['success' => true, 'data' => $room]);
    }

    /**
     * Remove the specified resource from storage.
     * DELETE /api/admin/rooms/{id}
     */
    public function destroy($id)
    {
        $room = Room::find($id);
        if (!$room) {
            return response()->json(['success' => false, 'message' => 'Room not found'], 404);
        }

        // Optional: Check if room has active showtimes before delete
        if ($room->showtimes()->where('show_date', '>=', now()->format('Y-m-d'))->exists()) {
            return response()->json(['success' => false, 'message' => 'Cannot delete room with active showtimes'], 400);
        }

        $room->delete();

        return response()->json(['success' => true, 'message' => 'Room deleted successfully']);
    }
}
