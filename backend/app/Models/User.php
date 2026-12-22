<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;
    protected $fillable = ['name','email','phone','password','role','status','email_verified_at'];
    protected $hidden = ['password','remember_token'];
    protected function casts(): array { return ['email_verified_at'=>'datetime','password'=>'hashed']; }
    public function trips() { return $this->hasMany(Trip::class, 'driver_id'); }
    public function reservations() { return $this->hasMany(Reservation::class, 'passenger_id'); }
    public function reviews() { return $this->hasMany(Review::class, 'author_id'); }
}
