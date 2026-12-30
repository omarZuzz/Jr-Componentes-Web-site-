<?php

namespace App\Models;

use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuoteRequestItem extends Model
{
    use HasUuid;
    public $timestamps = false;
    protected $table = 'quote_request_items';
    protected $guarded = ['created_at'];
    protected $casts = ['created_at' => 'datetime'];
    public function request(): BelongsTo { return $this->belongsTo(QuoteRequest::class, 'request_id'); }
}
