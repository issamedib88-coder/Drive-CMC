<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;use App\Models\User;use App\Models\Trip;use App\Models\Reservation;use App\Models\Review;use Illuminate\Http\Request;
class AdminController extends Controller
{
 public function dashboard(){return response()->json(['users'=>User::count(),'drivers'=>User::where('role','Conducteur')->count(),'passengers'=>User::where('role','Passager')->count(),'trips'=>Trip::count(),'reservations'=>Reservation::count(),'reviews'=>Review::count()]);}
 public function users(Request $r){$q=User::query()->select('id','name','email','phone','role','status','email_verified_at','created_at');if($r->filled('search'))$q->where(fn($x)=>$x->where('name','like','%'.$r->search.'%')->orWhere('email','like','%'.$r->search.'%'));return response()->json(['data'=>$q->latest()->paginate(20)]);}
 public function toggleUser(User $user){if($user->role==='Administrateur')return response()->json(['message'=>'Le statut d’un administrateur ne peut pas être modifié ici.'],422);$user->update(['status'=>$user->status==='Actif'?'Désactivé':'Actif']);$user->tokens()->delete();return response()->json(['message'=>'Statut du compte modifié.','status'=>$user->status]);}
 public function trips(){return response()->json(['data'=>Trip::with('driver:id,name')->latest()->paginate(20)]);}
 public function toggleTrip(Trip $trip){$trip->update(['status'=>$trip->status==='Annulé'?'À venir':'Annulé']);return response()->json(['message'=>'Statut du trajet modifié.','status'=>$trip->status]);}
 public function reservations(){return response()->json(['data'=>Reservation::with(['passenger:id,name','trip.driver:id,name'])->latest()->paginate(20)]);}
 public function completeTrip(Trip $trip){$trip->update(['status'=>'Terminé']);Reservation::where('trip_id',$trip->id)->where('status','Confirmée')->update(['status'=>'Terminée']);return response()->json(['message'=>'Trajet marqué comme terminé. Les passagers peuvent maintenant publier un avis.']);}
}
