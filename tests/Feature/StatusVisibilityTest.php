<?php

namespace Tests\Feature;

use App\Models\Destination;
use App\Models\Hotel;
use App\Models\TourPackage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StatusVisibilityTest extends TestCase
{
    use RefreshDatabase;

    public function test_inactive_hotels_are_hidden_from_public_endpoints_and_visible_when_status_all(): void
    {
        Destination::create([
            'id' => 'kerala',
            'name' => 'Kerala',
            'type' => 'domestic',
            'overview' => 'Gods Own Country',
            'status' => 'Active',
        ]);

        Hotel::create([
            'id' => 'active-hotel',
            'name' => 'Active Resort',
            'destination_id' => 'kerala',
            'short_description' => 'Luxury stay',
            'about' => 'Full description',
            'location' => 'Munnar',
            'category' => '5-Star',
            'url_slug' => 'active-resort',
            'status' => 'Active',
        ]);

        Hotel::create([
            'id' => 'inactive-hotel',
            'name' => 'Hidden Resort',
            'destination_id' => 'kerala',
            'short_description' => 'Hidden stay',
            'about' => 'Hidden description',
            'location' => 'Munnar',
            'category' => '5-Star',
            'url_slug' => 'hidden-resort',
            'status' => 'Inactive',
        ]);

        $publicList = $this->getJson('/api/hotels');
        $publicList->assertOk();
        $publicIds = collect($publicList->json())->pluck('id')->all();
        $this->assertContains('active-hotel', $publicIds);
        $this->assertNotContains('inactive-hotel', $publicIds);

        $adminList = $this->getJson('/api/hotels?status=all');
        $adminList->assertOk();
        $adminIds = collect($adminList->json())->pluck('id')->all();
        $this->assertContains('active-hotel', $adminIds);
        $this->assertContains('inactive-hotel', $adminIds);

        $this->getJson('/api/hotels/active-resort')->assertOk();
        $this->getJson('/api/hotels/hidden-resort')->assertNotFound();
        $this->getJson('/api/hotels/inactive-hotel')->assertNotFound();
        $this->getJson('/api/hotels/inactive-hotel?status=all')->assertOk();
    }

    public function test_inactive_packages_are_hidden_from_public_endpoints_and_visible_when_status_all(): void
    {
        TourPackage::create([
            'id' => 'active-pkg',
            'title' => 'Active Kerala Escape',
            'slug' => 'active-kerala-escape',
            'destination' => 'Kerala',
            'status' => 'Active',
        ]);

        TourPackage::create([
            'id' => 'inactive-pkg',
            'title' => 'Hidden Dubai Trip',
            'slug' => 'hidden-dubai-trip',
            'destination' => 'Dubai',
            'status' => 'Inactive',
        ]);

        $publicList = $this->getJson('/api/tour-packages');
        $publicList->assertOk();
        $publicIds = collect($publicList->json())->pluck('id')->all();
        $this->assertContains('active-pkg', $publicIds);
        $this->assertNotContains('inactive-pkg', $publicIds);

        $adminList = $this->getJson('/api/tour-packages?status=all');
        $adminList->assertOk();
        $adminIds = collect($adminList->json())->pluck('id')->all();
        $this->assertContains('active-pkg', $adminIds);
        $this->assertContains('inactive-pkg', $adminIds);

        $this->getJson('/api/tour-packages/active-kerala-escape')->assertOk();
        $this->getJson('/api/tour-packages/hidden-dubai-trip')->assertNotFound();
        $this->getJson('/api/tour-packages/inactive-pkg')->assertNotFound();
        $this->getJson('/api/tour-packages/inactive-pkg?status=all')->assertOk();
    }
}
