<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Destination extends Model
{
    use HasFactory;

    protected $primaryKey = 'id';
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'name',
        'type',
        'parent_id',
        'overview',
        'how_to_reach',
        'best_time_to_visit',
        'banner_image',
        'gallery',
        'top_attractions',
        'show_packages',
        'show_hotels',
        'meta_title',
        'meta_description',
        'meta_keywords',
        'url_slug',
        'canonical_url',
        'og_title',
        'og_description',
        'og_image',
        'country',
        'state',
        'city',
        'related_tours',
        'related_hotels',
        'order_no',
        'banner_heading',
        'banner_tagline',
        'status',
    ];

    protected $casts = [
        'gallery' => 'array',
        'top_attractions' => 'array',
        'show_packages' => 'boolean',
        'show_hotels' => 'boolean',
        'related_tours' => 'array',
        'related_hotels' => 'array',
        'order_no' => 'integer',
    ];

    public function subDestinations()
    {
        return $this->hasMany(Destination::class, 'parent_id', 'id');
    }

    public function parentDestination()
    {
        return $this->belongsTo(Destination::class, 'parent_id', 'id');
    }

    public function hotels()
    {
        return $this->hasMany(Hotel::class, 'destination_id', 'id')->orderByRaw('case when order_no is null then 1 else 0 end, order_no ASC, id ASC');
    }
}
