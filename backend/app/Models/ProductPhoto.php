<?php

namespace App\Models;

use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductPhoto extends Model
{
    use HasUuid;
    protected $guarded = ['created_at', 'updated_at'];
    protected $casts = ['is_main' => 'boolean'];
    public function product(): BelongsTo { return $this->belongsTo(Product::class); }
}
