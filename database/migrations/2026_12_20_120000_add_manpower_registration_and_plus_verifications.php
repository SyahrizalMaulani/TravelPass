<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('manpower_type', 20)->nullable()->after('role');
            $table->string('location_type', 20)->nullable()->after('thub_location');
            $table->string('location_name')->nullable()->after('location_type');
        });

        Schema::table('customers', function (Blueprint $table): void {
            $table->string('travel_pass_code', 40)->change();
            $table->string('activation_status', 20)->default('pending')->index();
            $table->foreignId('registered_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('registration_location_type', 20)->nullable();
            $table->string('registration_location_name')->nullable();
            $table->timestampTz('activated_at')->nullable();
        });

        DB::table('users')->where('role', 'spg')->orderBy('id')->get()->each(function (object $user): void {
            $merchant = DB::table('merchants')->where('id', $user->merchant_id)->first();
            DB::table('users')->where('id', $user->id)->update([
                'role' => 'manpower',
                'manpower_type' => 'spg',
                'location_type' => 'merchant',
                'location_name' => $merchant?->name,
            ]);
        });

        Schema::create('plus_verifications', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('customer_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('status', 20)->default('pending')->index();
            $table->string('proof_path');
            $table->date('valid_until')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('verified_at')->nullable();
            $table->text('review_note')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plus_verifications');
        Schema::table('customers', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('registered_by');
            $table->dropIndex(['activation_status']);
            $table->dropColumn(['activation_status', 'registration_location_type', 'registration_location_name', 'activated_at']);
            $table->string('travel_pass_code', 20)->change();
        });
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['manpower_type', 'location_type', 'location_name']);
        });
    }
};
