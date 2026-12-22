<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;use App\Models\Reservation;use App\Models\Trip;use Illuminate\Http\Request;use Illuminate\Support\Facades\DB;use Illuminate\Support\Str;
class ReservationController extends Controller
{
 public function store(Request $r,Trip $trip){$d=$r->validate(['seats'=>'required|integer|min:1|max:8']);if($trip->driver_id===$r->user()->id)return response()->json(['message'=>'Vous ne pouvez pas réserver votre propre trajet.'],422);
  $reservation=DB::transaction(function()use($r,$trip,$d){$locked=Trip::whereKey($trip->id)->lockForUpdate()->firstOrFail();if($locked->status!=='À venir'||$locked->departure_date->lt(today()))abort(422,'Ce trajet n’est plus disponible.');if($d['seats']>$locked->seats_available)abort(422,'Places insuffisantes. Aucune place n’a été modifiée.');if(Reservation::where('trip_id',$locked->id)->where('passenger_id',$r->user()->id)->whereIn('status',['Confirmée','Terminée'])->exists())abort(422,'Vous avez déjà réservé ce trajet.');$locked->decrement('seats_available',$d['seats']);return Reservation::create(['reference'=>'D2C-'.Str::upper(Str::random(8)),'trip_id'=>$locked->id,'passenger_id'=>$r->user()->id,'seats'=>$d['seats'],'total_price'=>$locked->price_per_seat*$d['seats'],'status'=>'Confirmée']);});
  return response()->json(['message'=>'Réservation confirmée automatiquement.','data'=>$reservation->load('trip.driver:id,name')],201);
 }
 public function mine(Request $r){return response()->json(['data'=>$r->user()->reservations()->with('trip.driver:id,name')->latest()->paginate(15)]);}
 public function received(Request $r){$ids=$r->user()->trips()->select('id');$items=Reservation::with(['passenger:id,name,email','trip'])->whereIn('trip_id',$ids)->latest()->paginate(15);return response()->json(['data'=>$items]);}
 public function cancel(Request $r,Reservation $reservation){abort_unless((int)$reservation->passenger_id===(int)$r->user()->id,403);$ok=DB::transaction(function()use($reservation){$trip=Trip::whereKey($reservation->trip_id)->lockForUpdate()->firstOrFail();$res=Reservation::whereKey($reservation->id)->lockForUpdate()->firstOrFail();if($res->status!=='Confirmée')return false;if($trip->status!=='À venir'||$trip->departure_date->lt(today()))return false;$trip->increment('seats_available',$res->seats);$res->update(['status'=>'Annulée']);return true;});return $ok?response()->json(['message'=>'Réservation annulée; les places sont libérées.']):response()->json(['message'=>'Cette réservation ne peut plus être annulée.'],422);}
}
