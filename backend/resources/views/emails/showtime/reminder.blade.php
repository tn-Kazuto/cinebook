<x-mail::message>
    # Hi {{ $booking->user->name }},

    This is a friendly reminder that your movie **{{ $booking->showtime->movie->title }}** is starting soon!

    <x-mail::panel>
        **Theater:** {{ $booking->showtime->room->theater->name }}
        **Room:** {{ $booking->showtime->room->name }}
        **Time:** {{ \Carbon\Carbon::parse($booking->showtime->start_time)->format('h:i A, d/m/Y') }}
        **Seats:**
        @foreach($booking->bookingDetails as $detail)
            {{ $detail->seat->row }}{{ $detail->seat->number }}@if(!$loop->last), @endif
        @endforeach
    </x-mail::panel>

    <x-mail::button :url="config('app.url') . '/eticket/' . $booking->booking_id">
        View E-Ticket
    </x-mail::button>

    Please arrive 15 minutes early to grab some popcorn and find your seats.

    Enjoy the show!

    Thanks,<br>
    {{ config('app.name') }}
</x-mail::message>