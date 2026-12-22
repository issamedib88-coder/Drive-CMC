<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;use App\Models\Review;use App\Models\Reservation;use Illuminate\Http\Request;
class ReviewController extends Controller
{
 public function index(Request $r){$q=Review::with(['author:id,name','trip:id,from_city,to_city,departure_date'])->where('status','Publié');if($r->user()->role!=='Administrateur')$q->where('author_id',$r->user()->id);return response()->json(['data'=>$q->latest()->paginate(15)]);}
 public function store(Request $r){$d=$r->validate(['trip_id'=>'required|exists:trips,id','rating'=>'required|integer|min:1|max:5','comment'=>'required|string|min:3|max:1500']);$eligible=Reservation::where('trip_id',$d['trip_id'])->where('passenger_id',$r->user()->id)->where('status','Terminée')->exists();if(!$eligible)return response()->json(['message'=>'Un avis est possible uniquement après un trajet terminé auquel vous avez participé.'],422);$review=Review::create(['trip_id'=>$d['trip_id'],'author_id'=>$r->user()->id,'rating'=>$d['rating'],'comment'=>$d['comment'],'status'=>'Publié']);return response()->json(['message'=>'Avis publié.','data'=>$review->load('author:id,name')],201);}
 public function moderate(Request $r,Review $review){$d=$r->validate(['status'=>'required|in:Publié,Masqué']);$review->update($d);return response()->json(['message'=>'Statut de l’avis mis à jour.']);}
}
