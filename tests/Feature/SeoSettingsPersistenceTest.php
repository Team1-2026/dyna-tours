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
            ];

            $this->postJson($endpoint, $payload)
                ->assertOk()
                ->assertJsonPath('page.meta_title', $payload['meta_title'])
                ->assertJsonPath('page.meta_description', $payload['meta_description'])
                ->assertJsonPath('page.url_slug', $payload['url_slug'])
                ->assertJsonPath('page.canonical_url', $payload['canonical_url']);

            $this->getJson($endpoint)
                ->assertOk()
                ->assertJsonPath('meta_title', $payload['meta_title'])
                ->assertJsonPath('meta_description', $payload['meta_description'])
                ->assertJsonPath('url_slug', $payload['url_slug'])
                ->assertJsonPath('canonical_url', $payload['canonical_url']);
        }
    }
}
