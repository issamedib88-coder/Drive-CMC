<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\{AuthController, TripController, ReservationController, ReviewController, ProfileController, AdminController};

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
    Route::post('/verify-email', [AuthController::class, 'verifyEmail'])->middleware('throttle:10,1');
    Route::post('/resend-code', [AuthController::class, 'resendCode'])->middleware('throttle:3,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:8,1');
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});
Route::get('/trips', [TripController::class, 'index']);
Route::get('/trips/{trip}', [TripController::class, 'show']);
Route::middleware('auth:sanctum')->group(function () {
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::middleware('role:Conducteur')->prefix('driver')->group(function () {
        Route::get('/trips', [TripController::class, 'mine']);
        Route::post('/trips', [TripController::class, 'store']);
        Route::put('/trips/{trip}', [TripController::class, 'update']);
        Route::patch('/trips/{trip}/cancel', [TripController::class, 'cancel']);
        Route::get('/reservations', [ReservationController::class, 'received']);
    });
    Route::middleware('role:Passager')->prefix('passenger')->group(function () {
        Route::post('/trips/{trip}/reservations', [ReservationController::class, 'store']);
        Route::get('/reservations', [ReservationController::class, 'mine']);
        Route::patch('/reservations/{reservation}/cancel', [ReservationController::class, 'cancel']);
        Route::get('/reviews', [ReviewController::class, 'index']);
        Route::post('/reviews', [ReviewController::class, 'store']);
    });
    Route::middleware('role:Administrateur')->prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{user}/toggle', [AdminController::class, 'toggleUser']);
        Route::get('/trips', [AdminController::class, 'trips']);
        Route::patch('/trips/{trip}/toggle', [AdminController::class, 'toggleTrip']);
        Route::patch('/trips/{trip}/complete', [AdminController::class, 'completeTrip']);
        Route::get('/reservations', [AdminController::class, 'reservations']);
        Route::get('/reviews', [ReviewController::class, 'index']);
        Route::patch('/reviews/{review}', [ReviewController::class, 'moderate']);
    });
});

Route::post('/auth/resend-verification', [AuthController::class, 'resendVerification']);
