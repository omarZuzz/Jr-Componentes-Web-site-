<?php

namespace App\Models;

use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuoteRequest extends Model
{
    use HasUuid;

    public $timestamps = false;
    protected $guarded = ['created_at'];
    protected $casts = [
        'created_at' => 'datetime',
        'status_changed_at' => 'datetime',
        'first_response_at' => 'datetime',
    ];

    public function items(): HasMany { return $this->hasMany(QuoteRequestItem::class, 'request_id'); }
    public function location(): BelongsTo { return $this->belongsTo(Location::class); }

    protected static function booted(): void
    {
        static::updating(function (self $m) {
            if ($m->isDirty('status')) {
                $m->status_changed_at = now();
                if ($m->getOriginal('status') === 'nueva'
                    && $m->status !== 'nueva'
                    && is_null($m->first_response_at)) {
                    $m->first_response_at = now();
                }
            }
        });
    }
}
