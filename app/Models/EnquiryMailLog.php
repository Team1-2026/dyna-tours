<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EnquiryMailLog extends Model
{
    protected $fillable = [
        'enquiry_type',
        'enquiry_id',
        'stage',
        'mailer',
        'from_email',
        'to_email',
        'subject',
        'status',
        'error_message',
        'sent_at',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
    ];
}
