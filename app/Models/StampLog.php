<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StampLog extends Model
{
    /** @use HasFactory<\Database\Factories\StampLogFactory> */
    use HasFactory;

    public $timestamps = false;

    protected $fillable = ['customer_id', 'merchant_id', 'validated_by', 'validated_at'];

    protected function casts(): array
    {
        return ['validated_at' => 'datetime'];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function validator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'validated_by');
    }
}
