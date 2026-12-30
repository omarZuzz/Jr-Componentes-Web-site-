<?php

namespace App\Models;

use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasUuid;

    protected $guarded = ['created_at', 'updated_at'];

    protected $casts = [
        'modes' => 'array',
        'key_specs' => 'array',
        'chips' => 'array',
        'extra_specs' => 'array',
        'applications' => 'array',
        'includes' => 'array',
        'has_torque_units' => 'boolean',
        'featured_banner' => 'boolean',
        'in_stock' => 'boolean',
        'featured' => 'boolean',
        'published' => 'boolean',
        'capacity_tons' => 'float',
        'torque_min_nm' => 'float',
        'torque_max_nm' => 'float',
        'weight_kg' => 'float',
    ];

    public function brand(): BelongsTo { return $this->belongsTo(Brand::class); }
    public function category(): BelongsTo { return $this->belongsTo(ProductCategory::class, 'category_id'); }
    public function photos(): HasMany { return $this->hasMany(ProductPhoto::class)->orderBy('sort_order'); }

    public function scopePublished($q) { return $q->where('published', true); }
}
