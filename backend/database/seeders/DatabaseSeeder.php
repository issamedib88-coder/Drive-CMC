<?php
namespace Database\Seeders;
use App\Models\User;use App\Models\Trip;use Illuminate\Database\Seeder;use Illuminate\Support\Facades\Hash;
class DatabaseSeeder extends Seeder
{
 public function run(): void
 {
  $email=env('ADMIN_EMAIL');$password=env('ADMIN_PASSWORD');
  if(!$email||!$password){$this->command?->warn('ADMIN_EMAIL et ADMIN_PASSWORD non définis : aucun administrateur initial créé.');return;}
  User::updateOrCreate(['email'=>$email],['name'=>env('ADMIN_NAME','Administrateur CMC'),'password'=>Hash::make($password),'role'=>'Administrateur','status'=>'Actif','email_verified_at'=>now()]);
  if(env('APP_ENV')==='local' && env('DB_SEED_DEMO',false)){
   $driver=User::firstOrCreate(['email'=>'conducteur.demo@drive2cmc.test'],['name'=>'Yassine El Idrissi','password'=>Hash::make('Password123!'),'role'=>'Conducteur','status'=>'Actif','email_verified_at'=>now()]);
   User::firstOrCreate(['email'=>'passager.demo@drive2cmc.test'],['name'=>'Nour El Amrani','password'=>Hash::make('Password123!'),'role'=>'Passager','status'=>'Actif','email_verified_at'=>now()]);
   Trip::firstOrCreate(['driver_id'=>$driver->id,'from_city'=>'Rabat','to_city'=>'CMC Tamesna','departure_date'=>now()->addDays(2)->toDateString(),'departure_time'=>'08:00'],['from_address'=>'Gare Rabat-Agdal','to_address'=>'Entrée principale CMC','seats_total'=>4,'seats_available'=>4,'price_per_seat'=>25,'description'=>'Trajet de démonstration.','status'=>'À venir']);
  }
 }
}
