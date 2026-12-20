<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    /** @use HasFactory<\Database\Factories\CustomerFactory> */
    use HasFactory;

    protected $fillable = ['travel_pass_code', 'name', 'phone', 'origin_city', 'total_stamps', 'activation_status', 'registered_by', 'registration_location_type', 'registration_location_name', 'activated_at', 'memory_date', 'memory_favorite_place', 'memory_favorite_merchant', 'memory_highlight', 'memory_note'];

    protected function casts(): array
    {
        return ['memory_date' => 'date', 'total_stamps' => 'integer'];
    }

    public function stampLogs(): HasMany
    {
        return $this->hasMany(StampLog::class);
    }

    public function rewardRedemptions(): HasMany
    {
        return $this->hasMany(RewardRedemption::class);
    }

    public function plusVerification(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(PlusVerification::class);
    }

    public function registeredBy(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(User::class, 'registered_by');
    }
}
