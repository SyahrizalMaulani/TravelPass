<?php

use App\Http\Controllers\CustomerAuthController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\EbookController;
use App\Http\Controllers\MerchantController;
use App\Http\Controllers\SpgAuthController;
use App\Http\Controllers\SpgController;
use Illuminate\Support\Facades\Route;

Route::get('/', [EbookController::class, 'index'])->name('ebook.index');
Route::get('/login', [EbookController::class, 'index'])->name('customer.login.page');
Route::get('/login/{travelPassCode}', [EbookController::class, 'index'])->middleware('customer.session')->name('customer.ebook.by-code');
Route::get('/regist', [EbookController::class, 'index'])->name('customer.register.page');
Route::get('/api/merchants', [MerchantController::class, 'index'])->name('merchants.index');
Route::get('/api/customer/status', [EbookController::class, 'status'])->middleware('customer.session')->name('customer.status');
Route::get('/api/customer/qr/{merchant:code}', [EbookController::class, 'qrPayload'])->middleware('customer.session')->name('customer.qr');
Route::get('/merchant/{merchant:code}', [MerchantController::class, 'show'])->middleware('customer.session')->name('merchants.show');
Route::post('/customer/register', [CustomerAuthController::class, 'register'])->middleware('throttle:6,1')->name('customer.register');
Route::post('/customer/login', [CustomerAuthController::class, 'login'])->middleware('throttle:6,1')->name('customer.login');
Route::post('/customer/logout', [CustomerAuthController::class, 'logout'])->name('customer.logout');
Route::patch('/customer/memories', [EbookController::class, 'saveMemory'])->middleware('customer.session')->name('customer.memories.update');

Route::prefix('spg')->name('spg.')->group(function (): void {
    Route::get('/login', [SpgAuthController::class, 'showLogin'])->name('login');
    Route::get('/login/{merchantCode}/{loginCode}', [SpgAuthController::class, 'showLogin'])->name('login.route');
    Route::post('/login/{merchantCode}/{loginCode}', [SpgAuthController::class, 'login'])->middleware('throttle:5,1')->name('authenticate');
    Route::get('/session', [SpgAuthController::class, 'session'])->middleware('auth')->name('session');

    Route::middleware(['auth', 'role:manpower'])->group(function (): void {
        Route::post('/customers', [CustomerAuthController::class, 'registerByManpower'])->middleware('throttle:10,1')->name('customers.store');
        Route::get('/customers/search', [CustomerAuthController::class, 'search'])->middleware('throttle:30,1')->name('customers.search');
    });

    Route::middleware(['auth', 'role:manpower'])->group(function (): void {
        Route::get('/history', [SpgController::class, 'history'])->name('history');
        Route::post('/stamps', [SpgController::class, 'validateStamp'])->middleware('throttle:30,1')->name('stamps.store');
        Route::post('/logout', [SpgAuthController::class, 'logout'])->name('logout');
    });
    Route::get('/portal/{merchantCode}/{loginCode}', [SpgController::class, 'scanner'])->middleware(['auth', 'role:manpower', 'manpower.route:spg'])->name('portal');
});

Route::prefix('gs')->name('gs.')->middleware(['auth', 'role:manpower'])->group(function (): void {
    Route::get('/login', [SpgAuthController::class, 'showLogin'])->withoutMiddleware(['auth', 'role:manpower'])->name('login.start');
    Route::get('/login/{placementCode}/{loginCode}', [SpgAuthController::class, 'showLogin'])->withoutMiddleware(['auth', 'role:manpower'])->name('login');
    Route::post('/login/{placementCode}/{loginCode}', [SpgAuthController::class, 'login'])->withoutMiddleware(['auth', 'role:manpower'])->middleware('throttle:5,1')->name('authenticate');
    Route::get('/portal/{placementCode}/{loginCode}', [SpgController::class, 'groundStaffScanner'])->middleware('manpower.route:gs')->name('portal');
});

Route::prefix('admin/customers')->name('admin.customers.')->middleware(['auth', 'role:admin'])->group(function (): void {
    Route::get('/online-pending', [CustomerAuthController::class, 'pendingOnline'])->name('online-pending.index');
    Route::post('/online-pending/{customer:travel_pass_code}/verify', [CustomerAuthController::class, 'verifyOnline'])->name('online-pending.verify');
});

Route::prefix('admin')->name('admin.')->group(function (): void {
    Route::get('/login', [AdminController::class, 'loginPage'])->name('login');
    Route::post('/login', [AdminController::class, 'login'])->middleware('throttle:5,1')->name('authenticate');
    Route::middleware(['auth', 'role:admin'])->group(function (): void {
        Route::get('/', [AdminController::class, 'loginPage'])->name('dashboard');
        Route::get('/session', [AdminController::class, 'session'])->name('session');
        Route::post('/logout', [AdminController::class, 'logout'])->name('logout');
        Route::get('/api/dashboard', [AdminController::class, 'dashboard'])->name('api.dashboard');
        Route::post('/api/manpower', [AdminController::class, 'storeManpower'])->name('api.manpower.store');
        Route::patch('/api/manpower/{user}', [AdminController::class, 'updateManpower'])->name('api.manpower.update');
    });
});
