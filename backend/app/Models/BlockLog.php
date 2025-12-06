<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BlockLog extends Model
{
    use HasFactory;

    protected $table = 'blocks_logs';

    protected $fillable = [
        'user_id',
        'domain',
        'timestamp',
        'action',
    ];

    protected $casts = [
        'timestamp' => 'datetime',
    ];
}
