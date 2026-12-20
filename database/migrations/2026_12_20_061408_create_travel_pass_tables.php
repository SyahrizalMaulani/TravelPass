<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('merchants', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 10)->unique();
            $table->string('name');
            $table->string('category', 30)->default('merchant');
            $table->string('promo_label');
            $table->text('story')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('image_url')->nullable();
            $table->string('logo_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->string('login_code')->nullable()->unique();
            $table->string('role', 20)->default('admin')->index();
            $table->foreignId('merchant_id')->nullable()->constrained()->nullOnDelete();
            $table->string('thub_location')->nullable();
            $table->string('email')->nullable()->change();
        });

        Schema::create('customers', function (Blueprint $table): void {
            $table->id();
            $table->string('travel_pass_code', 20)->unique();
            $table->string('name');
            $table->string('phone', 25)->unique();
            $table->string('origin_city');
            $table->unsignedTinyInteger('total_stamps')->default(0);
            $table->date('memory_date')->nullable();
            $table->string('memory_favorite_place')->nullable();
            $table->string('memory_favorite_merchant')->nullable();
            $table->text('memory_highlight')->nullable();
            $table->text('memory_note')->nullable();
            $table->timestamps();
        });

        Schema::create('stamp_logs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('merchant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('validated_by')->constrained('users')->restrictOnDelete();
            $table->timestampTz('validated_at')->useCurrent();
            $table->unique(['customer_id', 'merchant_id']);
            $table->index(['merchant_id', 'validated_at']);
        });

        Schema::create('reward_redemptions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->string('thub_location');
            $table->string('reward_name');
            $table->foreignId('redeemed_by')->constrained('users')->restrictOnDelete();
            $table->timestampTz('redeemed_at')->useCurrent();
            $table->timestamps();
            $table->index(['thub_location', 'redeemed_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reward_redemptions');
        Schema::dropIfExists('stamp_logs');
        Schema::dropIfExists('customers');

        Schema::table('users', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('merchant_id');
            $table->dropUnique(['login_code']);
            $table->dropIndex(['role']);
            $table->dropColumn(['login_code', 'role', 'thub_location']);
            $table->string('email')->unique()->change();
        });

        Schema::dropIfExists('merchants');
    }
};
