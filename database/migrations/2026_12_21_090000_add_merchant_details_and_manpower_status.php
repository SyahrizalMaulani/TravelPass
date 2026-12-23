<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('merchants', function (Blueprint $table): void {
            $table->string('title')->nullable();
            $table->string('region')->nullable();
            $table->text('promo_detail')->nullable();
            $table->string('maps_url')->nullable();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->boolean('is_active')->default(true)->index();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropIndex(['is_active']);
            $table->dropColumn('is_active');
        });

        Schema::table('merchants', function (Blueprint $table): void {
            $table->dropColumn(['title', 'region', 'promo_detail', 'maps_url']);
        });
    }
};
