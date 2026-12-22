<?php
use Illuminate\Database\Migrations\Migration; use Illuminate\Database\Schema\Blueprint; use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void {
  Schema::create('email_verification_codes', function(Blueprint $t){$t->id();$t->foreignId('user_id')->constrained()->cascadeOnDelete();$t->string('code_hash');$t->timestamp('expires_at');$t->timestamps();$t->index(['user_id','expires_at']);});
  Schema::create('trips', function(Blueprint $t){$t->id();$t->foreignId('driver_id')->constrained('users')->cascadeOnDelete();$t->string('from_city');$t->string('from_address');$t->string('to_city');$t->string('to_address');$t->date('departure_date');$t->time('departure_time');$t->unsignedTinyInteger('seats_total');$t->unsignedTinyInteger('seats_available');$t->decimal('price_per_seat',8,2)->default(0);$t->text('description')->nullable();$t->string('status',20)->default('À venir');$t->timestamps();$t->index(['status','departure_date','from_city','to_city']);});
  Schema::create('reservations', function(Blueprint $t){$t->id();$t->string('reference',24)->unique();$t->foreignId('trip_id')->constrained()->cascadeOnDelete();$t->foreignId('passenger_id')->constrained('users')->cascadeOnDelete();$t->unsignedTinyInteger('seats');$t->decimal('total_price',9,2);$t->string('status',20)->default('Confirmée');$t->timestamps();$t->index(['trip_id','passenger_id']);});
  Schema::create('reviews', function(Blueprint $t){$t->id();$t->foreignId('trip_id')->constrained()->cascadeOnDelete();$t->foreignId('author_id')->constrained('users')->cascadeOnDelete();$t->unsignedTinyInteger('rating');$t->text('comment');$t->string('status',20)->default('Publié');$t->timestamps();$t->unique(['trip_id','author_id']);});
  Schema::create('password_reset_tokens',function(Blueprint $t){$t->string('email')->primary();$t->string('token');$t->timestamp('created_at')->nullable();});
 }
 public function down(): void {Schema::dropIfExists('password_reset_tokens');Schema::dropIfExists('reviews');Schema::dropIfExists('reservations');Schema::dropIfExists('trips');Schema::dropIfExists('email_verification_codes');}
};
