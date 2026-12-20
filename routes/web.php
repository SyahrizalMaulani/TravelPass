<?php

use App\Http\Controllers\CustomerAuthController;
use App\Http\Controllers\EbookController;
use App\Http\Controllers\MerchantController;
use App\Http\Controllers\SpgAuthController;
use App\Http\Controllers\SpgController;
use Illuminate\Support\Facades\Route;

Route::get('/', [EbookController::class, 'index'])->name('ebook.index');
Route::get('/login', [EbookController::class, 'index'])->name('customer.login.page');
Route::get('/regist', [EbookController::class, 'index'])->name('customer.register.page');
Route::get('/api/merchants', [MerchantController::class, 'index'])->name('merchants.index');
Route::get('/api/customer/status', [EbookController::class, 'status'])->name('customer.status');
Route::get('/api/customer/qr/{merchant:code}', [EbookController::class, 'qrPayload'])->name('customer.qr');
Route::post('/customer/register', [CustomerAuthController::class, 'register'])->middleware('throttle:6,1')->name('customer.register');
Route::post('/customer/login', [CustomerAuthController::class, 'login'])->middleware('throttle:6,1')->name('customer.login');
Route::post('/customer/logout', [CustomerAuthController::class, 'logout'])->name('customer.logout');
Route::patch('/customer/memories', [EbookController::class, 'saveMemory'])->name('customer.memories.update');

Route::prefix('spg')->name('spg.')->group(function (): void {
    Route::get('/login', [SpgAuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [SpgAuthController::class, 'login'])->middleware('throttle:5,1')->name('authenticate');
    Route::get('/session', [SpgAuthController::class, 'session'])->middleware('auth')->name('session');

    Route::middleware(['auth', 'role:manpower'])->group(function (): void {
        Route::post('/customers', [CustomerAuthController::class, 'registerByManpower'])->middleware('throttle:10,1')->name('customers.store');
        Route::get('/customers/search', [CustomerAuthController::class, 'search'])->middleware('throttle:30,1')->name('customers.search');
        Route::get('/online-pending', [CustomerAuthController::class, 'pendingOnline'])->name('online-pending.index');
        Route::post('/online-pending/{customer}/verify', [CustomerAuthController::class, 'verifyOnline'])->name('online-pending.verify');
    });

    Route::middleware(['auth', 'role:manpower'])->group(function (): void {
        Route::get('/scanner', [SpgController::class, 'scanner'])->name('scanner');
        Route::get('/history', [SpgController::class, 'history'])->name('history');
        Route::post('/stamps', [SpgController::class, 'validateStamp'])->middleware('throttle:30,1')->name('stamps.store');
        Route::post('/logout', [SpgAuthController::class, 'logout'])->name('logout');
    });
});
