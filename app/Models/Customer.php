<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    /** @use HasFactory<\Database\Factories\CustomerFactory> */
    use HasFactory;

    protected $fillable = ['travel_pass_code', 'name', 'phone', 'origin_city', 'total_stamps', 'memory_date', 'memory_favorite_place', 'memory_favorite_merchant', 'memory_highlight', 'memory_note'];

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
}
