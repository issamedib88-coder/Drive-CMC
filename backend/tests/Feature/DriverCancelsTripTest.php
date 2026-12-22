<?php

namespace Tests\Feature;

use App\Models\Reservation;
use App\Models\Trip;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DriverCancelsTripTest extends TestCase
{
    use RefreshDatabase;

    public function test_driver_cancellation_cancels_confirmed_reservations_and_keeps_them_visible(): void
    {
        [$driver, $passenger, $trip, $reservation] = $this->tripWithReservation();

        $this->actingAs($driver, 'sanctum')
            ->patchJson("/api/driver/trips/{$trip->id}/cancel")
            ->assertOk()
            ->assertJsonPath('cancelled_reservations', 1);

        $this->assertDatabaseHas('trips', ['id' => $trip->id, 'status' => 'Annulé']);
        $this->assertDatabaseHas('reservations', [
            'id' => $reservation->id,
            'status' => 'Annulée',
        ]);

        $this->actingAs($passenger, 'sanctum')
            ->getJson('/api/passenger/reservations')
            ->assertOk()
            ->assertJsonPath('data.data.0.id', $reservation->id)
            ->assertJsonPath('data.data.0.status', 'Annulée');
    }

    public function test_another_driver_cannot_cancel_the_trip(): void
    {
        [, , $trip] = $this->tripWithReservation();
        $otherDriver = $this->user('other-driver@example.test', 'Conducteur');

        $this->actingAs($otherDriver, 'sanctum')
            ->patchJson("/api/driver/trips/{$trip->id}/cancel")
            ->assertForbidden();

        $this->assertDatabaseHas('trips', ['id' => $trip->id, 'status' => 'À venir']);
    }

    public function test_passengers_cannot_book_a_cancelled_trip(): void
    {
        [$driver, $passenger, $trip] = $this->tripWithReservation();
        $trip->update(['status' => 'Annulé']);

        $this->actingAs($passenger, 'sanctum')
            ->postJson("/api/passenger/trips/{$trip->id}/reservations", ['seats' => 1])
            ->assertUnprocessable();
    }

    public function test_reconciliation_command_defaults_to_a_dry_run(): void
    {
        [, , $trip, $reservation] = $this->tripWithReservation();
        $trip->update(['status' => 'Annulé']);

        $this->artisan('drive2cmc:reconcile-cancelled-reservations')
            ->expectsOutputToContain('Dry run only')
            ->assertExitCode(0);

        $this->assertDatabaseHas('reservations', [
            'id' => $reservation->id,
            'status' => 'Confirmée',
        ]);
    }

    public function test_reconciliation_command_updates_only_after_confirmation(): void
    {
        [, , $trip, $reservation] = $this->tripWithReservation();
        $trip->update(['status' => 'Annulé']);

        $this->artisan('drive2cmc:reconcile-cancelled-reservations --apply')
            ->expectsConfirmation('Update these 1 reservation(s) to Annulée?', 'yes')
            ->expectsOutputToContain('Updated 1 reservation(s) to Annulée')
            ->assertExitCode(0);

        $this->assertDatabaseHas('reservations', [
            'id' => $reservation->id,
            'reference' => $reservation->reference,
            'status' => 'Annulée',
        ]);
    }

    private function tripWithReservation(): array
    {
        $driver = $this->user('driver@example.test', 'Conducteur');
        $passenger = $this->user('passenger@example.test', 'Passager');
        $trip = Trip::create([
            'driver_id' => $driver->id,
            'from_city' => 'Rabat',
            'from_address' => 'Gare Agdal',
            'to_city' => 'CMC Tamesna',
            'to_address' => 'Entrée principale',
            'departure_date' => today()->addDay()->toDateString(),
            'departure_time' => '08:00',
            'seats_total' => 3,
            'seats_available' => 2,
            'price_per_seat' => 20,
            'status' => 'À venir',
        ]);
        $reservation = Reservation::create([
            'reference' => 'D2C-TEST0001',
            'trip_id' => $trip->id,
            'passenger_id' => $passenger->id,
            'seats' => 1,
            'total_price' => 20,
            'status' => 'Confirmée',
        ]);

        return [$driver, $passenger, $trip, $reservation];
    }

    private function user(string $email, string $role): User
    {
        return User::create([
            'name' => ucfirst($role),
            'email' => $email,
            'password' => 'test-password',
            'role' => $role,
            'status' => 'Actif',
            'email_verified_at' => now(),
        ]);
    }
}
