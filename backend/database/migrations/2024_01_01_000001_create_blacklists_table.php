<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('blacklists', function (Blueprint $table) {
            $table->id();
            $table->string('domain')->unique();
            $table->enum('category', ['slot', 'poker', 'gaple', 'togel', 'sportsbook', 'other'])->default('other');
            $table->enum('source', ['kominfo', 'user', 'system'])->default('system');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('blacklists');
    }
};
