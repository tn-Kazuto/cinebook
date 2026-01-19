<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;
use App\Models\Booking;
use App\Mail\ShowtimeReminderMail;
use Carbon\Carbon;

class SendShowtimeReminders implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct()
    {
        //
    }



    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // Find confirmed bookings for showtimes starting in the next 2 hours
        // that haven't had a reminder sent yet
        $startTime = Carbon::now();
        $endTime = Carbon::now()->addHours(2);

        $bookings = Booking::where('status', 'confirmed')
            ->where('reminder_sent', false)
            ->whereHas('showtime', function ($query) use ($startTime, $endTime) {
                $query->whereBetween('start_time', [$startTime, $endTime]);
            })
            ->with(['user', 'showtime.movie', 'showtime.room.theater', 'bookingDetails.seat'])
            ->get();

        foreach ($bookings as $booking) {
            if ($booking->user) {
                try {
                    Mail::to($booking->user->email)->send(new ShowtimeReminderMail($booking));

                    $booking->reminder_sent = true;
                    $booking->save();

                    \Log::info("Reminder sent for Booking ID: {$booking->booking_id} to {$booking->user->email}");
                } catch (\Exception $e) {
                    \Log::error("Failed to send reminder for Booking ID: {$booking->booking_id}. Error: " . $e->getMessage());
                }
            }
        }
    }
}
