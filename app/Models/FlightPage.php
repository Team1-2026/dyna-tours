<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FlightPage extends Model
{
    protected $fillable = [
        'hero_headline',
        'hero_tagline',
        'hero_image',
        'overview_title',
        'overview_description',
        'overview_image',
        'gallery_images',
        'why_book_title',
        'why_book_benefits',
        'cta_heading',
        'cta_text',
        'cta_bg_image',
        'whatsapp_number',
        'faqs',
        'meta_title',
        'meta_description',
        'meta_keywords',
        'url_slug',
        'canonical_url',
        'og_title',
        'og_description',
        'og_image',
    ];

    protected $casts = [
        'gallery_images' => 'array',
        'why_book_benefits' => 'array',
        'faqs' => 'array',
    ];
}
