<?php

use App\Http\Controllers\Api\ApiController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::post('/check-domain', [ApiController::class, 'checkDomain']);
Route::get('/blacklist', [ApiController::class, 'index']);
Route::post('/blacklist', [ApiController::class, 'store']);
Route::get('/blacklist/export', [ApiController::class, 'export']);
Route::match(['get', 'post'], '/blacklist/sync', [ApiController::class, 'sync']);
Route::get('/blacklist/stats', [ApiController::class, 'stats']);
Route::post('/block-log', [ApiController::class, 'logBlock']);
