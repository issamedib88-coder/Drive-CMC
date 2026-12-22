<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;use Illuminate\Http\Request;
class ProfileController extends Controller
{public function update(Request $r){$d=$r->validate(['name'=>'required|string|max:120','phone'=>'nullable|string|max:30']);$r->user()->update($d);return response()->json(['message'=>'Profil mis à jour.','user'=>$r->user()->only('id','name','email','phone','role','status')]);}}
