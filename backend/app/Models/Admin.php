<?php

namespace App\Models;

use App\Models\Concerns\HasUuid;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Laravel\Sanctum\HasApiTokens;

class Admin extends Model implements AuthenticatableContract
{
    use HasUuid, HasApiTokens, Authenticatable;

    protected $table = 'admins';

    protected $fillable = [
        'id', 'email', 'password_hash', 'role', 'display_name', 'last_seen_at',
    ];

    protected $hidden = ['password_hash', 'remember_token'];

    protected $casts = [
        'last_seen_at' => 'datetime',
    ];

    public function getAuthPassword(): string
    {
        return $this->password_hash;
    }

    public function isAdmin(): bool { return $this->role === 'admin'; }
    public function isStaff(): bool { return in_array($this->role, ['admin', 'editor'], true); }
}
