<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PlusVerification extends Model
{
    protected $fillable = ['customer_id', 'status', 'proof_path', 'valid_until', 'verified_by', 'verified_at', 'review_note'];

    protected function casts(): array
    {
        return ['valid_until' => 'date', 'verified_at' => 'datetime'];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
