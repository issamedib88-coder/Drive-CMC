<?php

namespace App\Console\Commands;

use App\Models\Reservation;
use App\Models\Trip;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ReconcileCancelledTripReservations extends Command
{
    protected $signature = 'db:reconcile-cancelled-trip-reservations {--apply : Apply the changes after reviewing the affected records}';

    protected $description = 'Find or reconcile confirmed reservations belonging to canceled trips.';

    public function handle(): int
    {
        $affected = Reservation::query()
            ->with('trip:id,from_city,to_city,departure_date')
            ->where('status', 'Confirmée')
            ->whereHas('trip', fn ($query) => $query->where('status', 'Annulé'))
            ->orderBy('trip_id')
            ->orderBy('id')
            ->get();

        if ($affected->isEmpty()) {
            $this->info('Aucune réservation Confirmée ne correspond à un trajet Annulé.');

            return self::SUCCESS;
        }

        $this->table(
            ['Reservation ID', 'Reference', 'Trip ID', 'Itinerary', 'Departure date', 'Passenger ID', 'Seats', 'Status'],
            $affected->map(fn (Reservation $reservation) => [
                $reservation->id,
                $reservation->reference,
                $reservation->trip_id,
                $reservation->trip->from_city.' → '.$reservation->trip->to_city,
                $reservation->trip->departure_date->toDateString(),
                $reservation->passenger_id,
                $reservation->seats,
                $reservation->status,
            ])->all(),
        );

        if (! $this->option('apply')) {
            $this->warn("Dry run only: {$affected->count()} reservation(s) would be changed. No data was modified.");
            $this->line('After reviewing this list and receiving approval, rerun with --apply.');

            return self::SUCCESS;
        }

        if (! $this->confirm("Update these {$affected->count()} reservation(s) to Annulée?")) {
            $this->info('No changes made.');

            return self::SUCCESS;
        }

        $updated = DB::transaction(function () use ($affected): int {
            $tripIds = Trip::query()
                ->whereIn('id', $affected->pluck('trip_id')->unique())
                ->where('status', 'Annulé')
                ->lockForUpdate()
                ->pluck('id');

            $reservationIds = Reservation::query()
                ->whereIn('trip_id', $tripIds)
                ->where('status', 'Confirmée')
                ->lockForUpdate()
                ->pluck('id');

            if ($reservationIds->isEmpty()) {
                return 0;
            }

            return Reservation::query()
                ->whereIn('id', $reservationIds)
                ->where('status', 'Confirmée')
                ->update(['status' => 'Annulée']);
        }, 3);

        $this->info("Updated {$updated} reservation(s) to Annulée. Reservation records and references were preserved.");

        return self::SUCCESS;
    }
}
