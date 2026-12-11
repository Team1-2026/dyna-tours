<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SeoSettingsPersistenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_page_seo_endpoints_persist_meta_fields(): void
    {
        $admin = User::factory()->create();
        Sanctum::actingAs($admin);

        $endpoints = [
            '/api/home-page' => 'home',
            '/api/about-page' => 'about',
            '/api/contact-page' => 'contact-us',
            '/api/flights/page' => 'flights',
            '/api/cruise-page' => 'cruise',
            '/api/visa-page' => 'visa',
            '/api/group-tours/page' => 'group-tours',
        ];

        foreach ($endpoints as $endpoint => $slug) {
            // Ensure initial record is readable
            $this->getJson($endpoint)->assertOk();

            $payload = [
                'meta_title' => "Custom Title for {$slug}",
                'meta_description' => "Custom SEO description for {$slug} page.",
                'url_slug' => $slug,
                'canonical_url' => "https://dynatours.in/{$slug}",
                'og_title' => "OG Title for {$slug}",
                'og_description' => "OG share description for {$slug}.",
                'og_image' => "/storage/uploads/{$slug}-og.jpg",
            ];

            $this->postJson($endpoint, $payload)
                ->assertOk()
                ->assertJsonPath('page.meta_title', $payload['meta_title'])
                ->assertJsonPath('page.meta_description', $payload['meta_description'])
                ->assertJsonPath('page.url_slug', $payload['url_slug'])
                ->assertJsonPath('page.canonical_url', $payload['canonical_url'])
                ->assertJsonPath('page.og_title', $payload['og_title'])
                ->assertJsonPath('page.og_description', $payload['og_description'])
                ->assertJsonPath('page.og_image', $payload['og_image']);

            $this->getJson($endpoint)
                ->assertOk()
                ->assertJsonPath('meta_title', $payload['meta_title'])
                ->assertJsonPath('meta_description', $payload['meta_description'])
                ->assertJsonPath('url_slug', $payload['url_slug'])
                ->assertJsonPath('canonical_url', $payload['canonical_url'])
                ->assertJsonPath('og_title', $payload['og_title'])
                ->assertJsonPath('og_description', $payload['og_description'])
                ->assertJsonPath('og_image', $payload['og_image']);
        }
    }

    public function test_entity_endpoints_persist_og_fields(): void
    {
        $admin = User::factory()->create();
        Sanctum::actingAs($admin);

        $this->postJson('/api/destinations', [
            'id' => 'kerala',
            'name' => 'Kerala',
            'type' => 'domestic',
            'og_title' => 'Kerala OG Title',
            'og_description' => 'Kerala OG Desc',
            'og_image' => '/storage/uploads/kerala-og.jpg',
        ])->assertCreated()
            ->assertJsonPath('destination.og_title', 'Kerala OG Title')
            ->assertJsonPath('destination.og_description', 'Kerala OG Desc')
            ->assertJsonPath('destination.og_image', '/storage/uploads/kerala-og.jpg');

        $this->postJson('/api/hotels', [
            'id' => 'test-hotel',
            'name' => 'Test Hotel',
            'destination_id' => 'kerala',
            'short_description' => 'Test stay',
            'category' => '5-Star',
            'og_title' => 'Hotel OG Title',
            'og_description' => 'Hotel OG Desc',
            'og_image' => '/storage/uploads/hotel-og.jpg',
        ])->assertCreated()
            ->assertJsonPath('hotel.og_title', 'Hotel OG Title')
            ->assertJsonPath('hotel.og_description', 'Hotel OG Desc')
            ->assertJsonPath('hotel.og_image', '/storage/uploads/hotel-og.jpg');

        $this->postJson('/api/tour-packages', [
            'title' => 'Kerala Package',
            'slug' => 'kerala-package',
            'destination' => 'Kerala',
            'duration_days' => 4,
            'duration_nights' => 3,
            'og_title' => 'Package OG Title',
            'og_description' => 'Package OG Desc',
            'og_image' => '/storage/uploads/pkg-og.jpg',
        ])->assertCreated()
            ->assertJsonPath('package.og_title', 'Package OG Title')
            ->assertJsonPath('package.og_description', 'Package OG Desc')
            ->assertJsonPath('package.og_image', '/storage/uploads/pkg-og.jpg');

        $this->postJson('/api/cruises', [
            'id' => 'test-cruise',
            'name' => 'Test Cruise',
            'destination' => 'Arabian Sea',
            'duration' => '3 Nights',
            'short_description' => 'Cruise voyage',
            'og_title' => 'Cruise OG Title',
            'og_description' => 'Cruise OG Desc',
            'og_image' => '/storage/uploads/cruise-og.jpg',
        ])->assertCreated()
            ->assertJsonPath('cruise.og_title', 'Cruise OG Title')
            ->assertJsonPath('cruise.og_description', 'Cruise OG Desc')
            ->assertJsonPath('cruise.og_image', '/storage/uploads/cruise-og.jpg');
    }
}
