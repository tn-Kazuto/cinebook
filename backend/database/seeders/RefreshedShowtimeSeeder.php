<?php

namespace Database\Seeders;

use App\Models\Movie;
use App\Models\Room;
use App\Models\Showtime;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RefreshedShowtimeSeeder extends Seeder
{
    public function run(): void
    {
        echo "Refreshing showtimes with CGV-like schedule...\n";

        // 1. Clean up existing showtimes
        DB::statement('SET FOREIGN_KEY_CHECKS=0');
        DB::table('showtimes')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1');

        // 2. Get active movies (Use ALL movies for testing purposes)
        $movies = Movie::whereIn('status', ['now_showing', 'coming_soon'])->get();

        if ($movies->isEmpty()) {
            echo "No active movies found. Using all movies.\n";
            $movies = Movie::all();
        }

        if ($movies->isEmpty()) {
            echo "No movies found in database.\n";
            return;
        }

        // 3. Get all rooms
        $rooms = Room::all();

        // 4. Generate schedule for next 7 days
        $startDate = Carbon::today();
        $daysToGenerate = 7;

        foreach ($rooms as $room) {
            echo "Generating schedule for Room: {$room->name} ({$room->screen_type})\n";

            for ($i = 0; $i < $daysToGenerate; $i++) {
                $currentDate = $startDate->copy()->addDays($i);

                // Start first show between 08:30 and 10:30
                $startHour = rand(8, 10);
                $startMinute = rand(0, 1) * 30; // 0 or 30

                $currentTime = $currentDate->copy()->setTime($startHour, $startMinute);
                $endTime = $currentDate->copy()->setTime(23, 30); // Last show before midnight

                while ($currentTime < $endTime) {
                    // Pick a random movie
                    $movie = $movies->random();

                    // Calculate show end time
                    $movieDuration = $movie->duration ?? 120; // default 120 mins
                    $cleaningTime = 20; // 20 mins cleaning

                    $showEndTime = $currentTime->copy()->addMinutes($movieDuration);

                    // Create showtime
                    Showtime::create([
                        'movie_id' => $movie->movie_id,
                        'room_id' => $room->room_id,
                        'start_time' => $currentTime->format('Y-m-d H:i:s'),
                        'end_time' => $showEndTime->format('Y-m-d H:i:s'),
                        'base_price' => $this->calculatePrice($room->screen_type, $currentTime),
                        'status' => 'scheduled'
                    ]);

                    // Advance time for next show
                    $currentTime = $showEndTime->addMinutes($cleaningTime);

                    // Round to nearest 5 or 10 mins for nicer looking schedule
                    // $currentTime = $currentTime->ceilUnit('minute', 5);
                }
            }
        }

        echo "Showtime refresh completed.\n";
    }

    private function calculatePrice($screenType, $time)
    {
        $base = 80000;

        // IMAX surcharge
        if (strtoupper($screenType) === 'IMAX') {
            $base += 40000;
        }

        // Weekend surcharge (Fri, Sat, Sun)
        if ($time->isWeekend()) {
            $base += 10000;
        }

        // Evening surcharge (after 18:00)
        if ($time->hour >= 18) {
            $base += 5000;
        }

        return $base;
    }
}
