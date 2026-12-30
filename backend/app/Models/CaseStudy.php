<?php

namespace App\Models;

use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CaseStudy extends Model
{
    use HasUuid;
    protected $table = 'cases';
    protected $guarded = ['created_at', 'updated_at'];
    protected $casts = ['published' => 'boolean'];
    public function category(): BelongsTo { return $this->belongsTo(CaseCategory::class, 'category_id'); }
    public function scopePublished($q) { return $q->where('published', true); }
}
