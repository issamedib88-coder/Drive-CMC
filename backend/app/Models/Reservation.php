<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Reservation extends Model
{
    protected $fillable = ['reference','trip_id','passenger_id','seats','total_price','status'];
    protected function casts(): array { return ['total_price'=>'decimal:2']; }
    public function trip() { return $this->belongsTo(Trip::class); }
    public function passenger() { return $this->belongsTo(User::class, 'passenger_id'); }
}
