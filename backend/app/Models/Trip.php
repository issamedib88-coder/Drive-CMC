<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Trip extends Model
{
    protected $fillable = ['driver_id','from_city','from_address','to_city','to_address','departure_date','departure_time','seats_total','seats_available','price_per_seat','description','status'];
    protected function casts(): array { return ['departure_date'=>'date','price_per_seat'=>'decimal:2']; }
    public function driver() { return $this->belongsTo(User::class, 'driver_id'); }
    public function reservations() { return $this->hasMany(Reservation::class); }
}
