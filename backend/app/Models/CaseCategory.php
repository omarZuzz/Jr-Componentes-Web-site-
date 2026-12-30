<?php

namespace App\Models;

use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Model;

class CaseCategory extends Model
{
    use HasUuid;
    protected $table = 'case_categories';
    protected $guarded = ['created_at', 'updated_at'];
    protected $casts = ['published' => 'boolean'];
    public function scopePublished($q) { return $q->where('published', true); }
}
