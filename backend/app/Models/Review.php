<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Review extends Model
{
    protected $fillable = ['trip_id','author_id','rating','comment','status'];
    public function trip() { return $this->belongsTo(Trip::class); }
    public function author() { return $this->belongsTo(User::class, 'author_id'); }
}
