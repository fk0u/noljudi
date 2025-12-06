<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('blocks_logs', function (Blueprint $table) {
            $table->id();
            // No users table in this project; keep user_id nullable without FK
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('domain');
            $table->timestamp('timestamp');
            $table->enum('action', ['block', 'redirect']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('blocks_logs');
    }
};
