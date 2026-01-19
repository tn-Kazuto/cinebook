<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\User;
use App\Models\Movie;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function stats()
    {
        $currentMonth = Carbon::now()->startOfMonth();
        $lastMonth = Carbon::now()->subMonth()->startOfMonth();

        // 1. Total Bookings
        $totalBookings = Booking::count();
        $bookingsThisMonth = Booking::where('created_at', '>=', $currentMonth)->count();
        $bookingsLastMonth = Booking::whereBetween('created_at', [$lastMonth, $currentMonth])->count();

        $bookingGrowth = 0;
        if ($bookingsLastMonth > 0) {
            $bookingGrowth = (($bookingsThisMonth - $bookingsLastMonth) / $bookingsLastMonth) * 100;
        }

        // 2. Total Revenue (Confirmed bookings)
        $totalRevenue = Booking::where('status', 'confirmed')->sum('total_price');
        $revenueThisMonth = Booking::where('status', 'confirmed')->where('created_at', '>=', $currentMonth)->sum('total_price');
        $revenueLastMonth = Booking::where('status', 'confirmed')->whereBetween('created_at', [$lastMonth, $currentMonth])->sum('total_price');

        $revenueGrowth = 0;
        if ($revenueLastMonth > 0) {
            $revenueGrowth = (($revenueThisMonth - $revenueLastMonth) / $revenueLastMonth) * 100;
        }

        // 3. Registered Users
        $totalUsers = User::count();
        $newUsers = User::where('created_at', '>=', $currentMonth)->count();

        // 4. Active Movies
        $activeMovies = Movie::where('status', 'now_showing')->count();

        // 5. Revenue per Theater
        $revenueByTheater = Booking::join('showtimes', 'bookings.showtime_id', '=', 'showtimes.showtime_id')
            ->join('rooms', 'showtimes.room_id', '=', 'rooms.room_id')
            ->join('theaters', 'rooms.theater_id', '=', 'theaters.theater_id')
            ->where('bookings.status', 'confirmed')
            ->select('theaters.name', DB::raw('SUM(bookings.total_price) as revenue'))
            ->groupBy('theaters.name')
            ->orderByDesc('revenue')
            ->get();

        // 6. Popular Movies (by ticket sales)
        $popularMovies = Booking::join('showtimes', 'bookings.showtime_id', '=', 'showtimes.showtime_id')
            ->join('movies', 'showtimes.movie_id', '=', 'movies.movie_id')
            ->where('bookings.status', 'confirmed')
            ->select('movies.title', DB::raw('COUNT(bookings.booking_id) as total_bookings'), DB::raw('SUM(bookings.total_price) as revenue'))
            ->groupBy('movies.title')
            ->orderByDesc('total_bookings')
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'bookings' => [
                    'total' => $totalBookings,
                    'growth' => round($bookingGrowth, 1)
                ],
                'revenue' => [
                    'total' => $totalRevenue,
                    'growth' => round($revenueGrowth, 1)
                ],
                'users' => [
                    'total' => $totalUsers,
                    'new' => $newUsers
                ],
                'movies' => [
                    'active' => $activeMovies
                ],
                'revenue_by_theater' => $revenueByTheater,
                'popular_movies' => $popularMovies
            ]
        ]);
    }

    public function recentBookings()
    {
        $bookings = Booking::with(['user', 'showtime.movie'])
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get()
            ->map(function ($booking) {
                return [
                    'id' => $booking->booking_code,
                    'user' => $booking->user ? $booking->user->name : 'Unknown',
                    'movie' => $booking->showtime->movie->title,
                    'date' => $booking->created_at->format('Y-m-d H:i'),
                    'amount' => number_format($booking->total_price) . ' VND',
                    'status' => ucfirst($booking->status)
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $bookings
        ]);
    }

    public function export()
    {
        $bookings = Booking::with(['user', 'showtime.movie', 'showtime.room.theater'])
            ->where('status', 'confirmed')
            ->orderBy('created_at', 'desc')
            ->get();

        $filename = "revenue_report_" . date('Ymd') . ".csv";
        $handle = fopen('php://output', 'w');

        // Add UTF-8 BOM for Excel
        fprintf($handle, chr(0xEF) . chr(0xBB) . chr(0xBF));

        fputcsv($handle, ['Booking Code', 'User', 'Movie', 'Theater', 'Date', 'Total Price', 'Status']);

        foreach ($bookings as $booking) {
            fputcsv($handle, [
                $booking->booking_code,
                $booking->user ? $booking->user->name : 'N/A',
                $booking->showtime->movie->title,
                $booking->showtime->room->theater->name,
                $booking->created_at->format('Y-m-d H:i'),
                $booking->total_price,
                $booking->status
            ]);
        }

        fclose($handle);

        return response()->streamDownload(function () use ($handle) {
            // Streamed already via php://output
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }
}
