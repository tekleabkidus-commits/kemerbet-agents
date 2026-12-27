<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClickEvent extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'agent_id',
        'click_type',
        'intent',
        'amount',
        'source',
        'visitor_id',
        'ip_address',
        'referrer',
        'payment_methods',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'payment_methods' => 'array',
            'amount' => 'decimal:4',
        ];
    }

    /**
     * Deposit clicks only. Withdrawal clicks are also stored with
     * click_type = 'deposit', so intent has to be checked too; clicks from
     * before the intent column existed have none and were all deposits.
     */
    public function scopeDeposits(Builder $query): void
    {
        $query->where('click_type', 'deposit')
            ->where(fn (Builder $q) => $q->whereNull('intent')->orWhere('intent', 'deposit'));
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }
}
