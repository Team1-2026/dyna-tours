<?php

namespace App\Http\Controllers;

use App\Models\Hotel;
use App\Models\Room;
use App\Services\ImageStorageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class HotelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Hotel::query();

        if ($request->has('status') && $request->status !== '') {
            if ($request->status !== 'all') {
                $query->whereRaw('LOWER(COALESCE(status, ?)) = ?', ['active', strtolower((string) $request->status)]);
            }
        } else {
            // Default for public frontend requests: only Active or null status
            $query->where(function ($q) {
                $q->whereNull('status')
                  ->orWhere('status', 'Active')
                  ->orWhere('status', 'active');
            });
        }

        // Filter by destination (e.g. 'munnar')
        if ($request->has('destination_id') && $request->destination_id) {
            $query->where('destination_id', $request->destination_id);
        }

        // Filter by category (e.g. '5-Star')
        if ($request->has('category') && $request->category) {
            $query->where('category', $request->category);
        }

        // Filter by hotel name keyword
        if ($request->has('name') && $request->name) {
            $query->where('name', 'like', '%' . $request->name . '%');
        }

        // Filter by featured
        if ($request->has('featured')) {
            $query->where('featured', filter_var($request->featured, FILTER_VALIDATE_BOOLEAN));
        }

        // Optimize list query: do not eager load rooms to avoid massive payload bloat.
        // Only eager load minimal destination and facility columns needed for list cards.
        $hotels = $query->orderByRaw('case when order_no is null then 1 else 0 end, order_no ASC, id ASC')
            ->with(['destination:id,name', 'facilities:id,name'])
            ->get();

        // Sanitize and auto-migrate any base64 images in gallery so payloads remain small and fast
        foreach ($hotels as $hotel) {
            if (is_array($hotel->gallery)) {
                $hasBase64 = false;
                foreach ($hotel->gallery as $item) {
                    $u = is_string($item) ? $item : ($item['url'] ?? '');
                    if (ImageStorageService::isBase64Image($u)) {
                        $hasBase64 = true;
                        break;
                    }
                }
                if ($hasBase64) {
                    $hotel->gallery = ImageStorageService::cleanGallery($hotel->gallery, 'hotel_gallery');
                    $hotel->save();
                }
            }
        }

        return response()->json($hotels);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id)
    {
        $includeInactive = $request->has('status') && $request->status === 'all';

        $hotel = Hotel::with(['rooms', 'destination', 'facilities'])
            ->where(function ($q) use ($id) {
                $q->where('id', $id)->orWhere('url_slug', $id);
            })
            ->first();

        if (!$hotel || (!$includeInactive && $hotel->status && strtolower(trim($hotel->status)) !== 'active')) {
            return response()->json(['message' => 'Hotel not found'], 404);
        }

        if (is_array($hotel->gallery)) {
            $hasBase64 = false;
            foreach ($hotel->gallery as $item) {
                $u = is_string($item) ? $item : ($item['url'] ?? '');
                if (ImageStorageService::isBase64Image($u)) {
                    $hasBase64 = true;
                    break;
                }
            }
            if ($hasBase64) {
                $hotel->gallery = ImageStorageService::cleanGallery($hotel->gallery, 'hotel_gallery');
                $hotel->save();
            }
        }

        return response()->json($hotel);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $hotel = Hotel::find($id);

        if (!$hotel) {
            return response()->json(['message' => 'Hotel not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'destination_id' => 'sometimes|string|exists:destinations,id',
            'short_description' => 'sometimes|string|nullable',
            'about' => 'sometimes|string|nullable',
            'location' => 'sometimes|string|nullable',
            'distance_from_attractions' => 'sometimes|string|nullable',
            'category' => 'sometimes|string|nullable',
            'price' => 'sometimes|numeric|nullable',
            'offer_label' => 'sometimes|string|nullable',
            'featured' => 'sometimes|boolean',
            'show_rooms' => 'sometimes|boolean',
            'show_offer_label' => 'sometimes|boolean',
            'show_price' => 'sometimes|boolean',
            'gallery' => 'sometimes|array|nullable',
            'facilities' => 'sometimes|array|nullable',
            // Hotel management fields
            'order_no' => 'sometimes|integer|min:0|nullable',
            'status' => 'sometimes|string',
            // SEO fields
            'meta_title' => 'sometimes|string|nullable',
            'meta_description' => 'sometimes|string|nullable',
            'meta_keywords' => 'sometimes|string|nullable',
            'url_slug' => 'sometimes|string|nullable',
            'canonical_url' => 'sometimes|string|nullable',
            'og_title' => 'sometimes|string|nullable',
            'og_description' => 'sometimes|string|nullable',
            'og_image' => 'sometimes|string|nullable',
            // Location fields
            'country' => 'sometimes|string|nullable',
            'state' => 'sometimes|string|nullable',
            'city' => 'sometimes|string|nullable',
            // Terms info
            'inclusions' => 'sometimes|string|nullable',
            'exclusions' => 'sometimes|string|nullable',
            'terms_conditions' => 'sometimes|string|nullable',
            // Related hotels mapping
            'related_hotels' => 'sometimes|array|nullable',
            'video_url' => 'sometimes|string|nullable',
            'is_visible' => 'sometimes|boolean',
            'show_details' => 'sometimes|boolean',
            'banner_heading' => 'sometimes|string|nullable',
            'banner_tagline' => 'sometimes|string|nullable',
            'rooms' => 'sometimes|array|nullable',
        ]);

        return DB::transaction(function () use ($request, $validated, $hotel, $id) {
            if (isset($validated['order_no']) && $validated['order_no'] !== null && $validated['order_no'] != $hotel->order_no) {
                $newOrder = (int) $validated['order_no'];
                Hotel::where('id', '!=', $id)
                    ->where('order_no', '>=', $newOrder)
                    ->increment('order_no');
            }

            if (array_key_exists('short_description', $validated) && $validated['short_description'] === null) $validated['short_description'] = '';
            if (array_key_exists('about', $validated) && $validated['about'] === null) $validated['about'] = '';
            if (array_key_exists('location', $validated) && $validated['location'] === null) $validated['location'] = '';
            if (array_key_exists('category', $validated) && $validated['category'] === null) $validated['category'] = '4-Star';
            if (array_key_exists('gallery', $validated) && $validated['gallery'] === null) $validated['gallery'] = [];
            if (isset($validated['gallery']) && is_array($validated['gallery'])) {
                $validated['gallery'] = ImageStorageService::cleanGallery($validated['gallery'], 'hotel_gallery');
            }
            if (array_key_exists('facilities', $validated) && $validated['facilities'] === null) $validated['facilities'] = [];

            $rooms = $validated['rooms'] ?? null;
            unset($validated['rooms']);

            $hotel->update($validated);

            if ($request->has('facilities')) {
                $hotel->facilities()->sync($request->facilities);
            }

            if ($rooms !== null && is_array($rooms)) {
                $hotel->rooms()->delete();
                foreach ($rooms as $roomData) {
                    if (is_array($roomData) && !empty($roomData['type'])) {
                        unset($roomData['id'], $roomData['hotel_id'], $roomData['created_at'], $roomData['updated_at']);
                        if (isset($roomData['price']) && ($roomData['price'] === '' || $roomData['price'] === null)) {
                            $roomData['price'] = null;
                        } elseif (isset($roomData['price']) && is_numeric($roomData['price'])) {
                            $roomData['price'] = (float) $roomData['price'];
                        }
                        if (isset($roomData['remaining_rooms']) && ($roomData['remaining_rooms'] === '' || $roomData['remaining_rooms'] === null)) {
                            $roomData['remaining_rooms'] = null;
                        } elseif (isset($roomData['remaining_rooms']) && is_numeric($roomData['remaining_rooms'])) {
                            $roomData['remaining_rooms'] = (int) $roomData['remaining_rooms'];
                        }
                        if (!isset($roomData['images']) || !is_array($roomData['images'])) {
                            $roomData['images'] = !empty($roomData['image']) ? [$roomData['image']] : [];
                        }
                        if (!isset($roomData['amenities']) || !is_array($roomData['amenities'])) {
                            $roomData['amenities'] = [];
                        }
                        if (isset($roomData['show_price'])) {
                            $roomData['show_price'] = filter_var($roomData['show_price'], FILTER_VALIDATE_BOOLEAN);
                        } else {
                            $roomData['show_price'] = true;
                        }
                        $roomData['hotel_id'] = $hotel->id;
                        Room::create($roomData);
                    }
                }
            }

            return response()->json([
                'message' => 'Hotel updated successfully',
                'hotel' => $hotel->fresh(['rooms', 'facilities'])
            ]);
        });
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        if ($request->filled('id') && Hotel::where('id', $request->id)->exists()) {
            return $this->update($request, $request->id);
        }

        $validated = $request->validate([
            'id' => 'required|string|unique:hotels,id',
            'name' => 'required|string|max:255',
            'destination_id' => 'required|string|exists:destinations,id',
            'short_description' => 'nullable|string',
            'about' => 'nullable|string',
            'location' => 'nullable|string|max:255',
            'distance_from_attractions' => 'nullable|string|max:255',
            'category' => 'nullable|string|max:255',
            'gallery' => 'nullable|array',
            'facilities' => 'nullable|array',
            'featured' => 'sometimes|boolean',
            'show_rooms' => 'sometimes|boolean',
            'show_offer_label' => 'sometimes|boolean',
            'show_price' => 'sometimes|boolean',
            'price' => 'nullable|numeric',
            'offer_label' => 'nullable|string|max:255',
            // Hotel management fields
            'order_no' => 'nullable|integer|min:0',
            'status' => 'sometimes|string',
            // SEO fields
            'meta_title' => 'nullable|string',
            'meta_description' => 'nullable|string',
            'meta_keywords' => 'nullable|string',
            'url_slug' => 'nullable|string',
            'canonical_url' => 'nullable|string',
            'og_title' => 'nullable|string',
            'og_description' => 'nullable|string',
            'og_image' => 'nullable|string',
            // Location fields
            'country' => 'nullable|string',
            'state' => 'nullable|string',
            'city' => 'nullable|string',
            // Terms info
            'inclusions' => 'nullable|string',
            'exclusions' => 'nullable|string',
            'terms_conditions' => 'nullable|string',
            // Related hotels mapping
            'related_hotels' => 'nullable|array',
            'video_url' => 'nullable|string',
            'is_visible' => 'sometimes|boolean',
            'show_details' => 'sometimes|boolean',
            'banner_heading' => 'nullable|string',
            'banner_tagline' => 'nullable|string',
            'rooms' => 'nullable|array',
        ]);

        return DB::transaction(function () use ($request, $validated) {
            if (!isset($validated['short_description'])) $validated['short_description'] = '';
            if (!isset($validated['about'])) $validated['about'] = '';
            if (!isset($validated['location'])) $validated['location'] = '';
            if (!isset($validated['category'])) $validated['category'] = '4-Star';
            if (!isset($validated['gallery'])) $validated['gallery'] = [];
            if (!isset($validated['status'])) $validated['status'] = 'Active';
            if (isset($validated['gallery']) && is_array($validated['gallery'])) {
                $validated['gallery'] = ImageStorageService::cleanGallery($validated['gallery'], 'hotel_gallery');
            }
            if (!isset($validated['facilities'])) $validated['facilities'] = [];

            if (!isset($validated['order_no']) || $validated['order_no'] === null) {
                $maxOrder = Hotel::max('order_no');
                $validated['order_no'] = ($maxOrder !== null) ? $maxOrder + 1 : 1;
            } else {
                $newOrder = (int) $validated['order_no'];
                Hotel::where('order_no', '>=', $newOrder)
                    ->increment('order_no');
            }

            $rooms = $validated['rooms'] ?? [];
            unset($validated['rooms']);

            $hotel = Hotel::create($validated);

            if ($request->has('facilities')) {
                $hotel->facilities()->sync($request->facilities);
            }

            if (!empty($rooms) && is_array($rooms)) {
                foreach ($rooms as $roomData) {
                    if (is_array($roomData) && !empty($roomData['type'])) {
                        unset($roomData['id'], $roomData['hotel_id'], $roomData['created_at'], $roomData['updated_at']);
                        if (isset($roomData['price']) && ($roomData['price'] === '' || $roomData['price'] === null)) {
                            $roomData['price'] = null;
                        } elseif (isset($roomData['price']) && is_numeric($roomData['price'])) {
                            $roomData['price'] = (float) $roomData['price'];
                        }
                        if (isset($roomData['remaining_rooms']) && ($roomData['remaining_rooms'] === '' || $roomData['remaining_rooms'] === null)) {
                            $roomData['remaining_rooms'] = null;
                        } elseif (isset($roomData['remaining_rooms']) && is_numeric($roomData['remaining_rooms'])) {
                            $roomData['remaining_rooms'] = (int) $roomData['remaining_rooms'];
                        }
                        if (!isset($roomData['images']) || !is_array($roomData['images'])) {
                            $roomData['images'] = !empty($roomData['image']) ? [$roomData['image']] : [];
                        }
                        if (!isset($roomData['amenities']) || !is_array($roomData['amenities'])) {
                            $roomData['amenities'] = [];
                        }
                        if (isset($roomData['show_price'])) {
                            $roomData['show_price'] = filter_var($roomData['show_price'], FILTER_VALIDATE_BOOLEAN);
                        } else {
                            $roomData['show_price'] = true;
                        }
                        $roomData['hotel_id'] = $hotel->id;
                        Room::create($roomData);
                    }
                }
            }

            return response()->json([
                'message' => 'Hotel created successfully',
                'hotel' => $hotel->fresh(['rooms', 'facilities'])
            ], 201);
        });
    }

    /**
     * Remove hotel references from related_hotels across Destinations and Hotels.
     */
    public static function cleanupDeletedHotelReferences(array $identifiers): void
    {
        $identifiers = array_unique(array_filter(array_map(function ($val) {
            return strtolower(trim((string)$val));
        }, $identifiers)));

        if (empty($identifiers)) {
            return;
        }

        // 1. Clean up Destination related_hotels
        try {
            $destinations = \App\Models\Destination::whereNotNull('related_hotels')->get();
            foreach ($destinations as $dest) {
                if (is_array($dest->related_hotels) && !empty($dest->related_hotels)) {
                    $originalCount = count($dest->related_hotels);
                    $filtered = array_values(array_filter($dest->related_hotels, function ($hId) use ($identifiers) {
                        return !in_array(strtolower(trim((string)$hId)), $identifiers, true);
                    }));
                    if (count($filtered) !== $originalCount) {
                        $dest->related_hotels = $filtered;
                        $dest->save();
                    }
                }
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Error cleaning related_hotels from destinations: ' . $e->getMessage());
        }

        // 2. Clean up Hotel related_hotels
        try {
            $hotels = Hotel::whereNotNull('related_hotels')->get();
            foreach ($hotels as $otherHotel) {
                if (is_array($otherHotel->related_hotels) && !empty($otherHotel->related_hotels)) {
                    $originalCount = count($otherHotel->related_hotels);
                    $filtered = array_values(array_filter($otherHotel->related_hotels, function ($hId) use ($identifiers) {
                        return !in_array(strtolower(trim((string)$hId)), $identifiers, true);
                    }));
                    if (count($filtered) !== $originalCount) {
                        $otherHotel->related_hotels = $filtered;
                        $otherHotel->save();
                    }
                }
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Error cleaning related_hotels from hotels: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $hotels = Hotel::where('id', $id)
            ->orWhere('url_slug', $id)
            ->orWhereRaw('LOWER(id) = ?', [strtolower($id)])
            ->orWhereRaw('LOWER(url_slug) = ?', [strtolower($id)])
            ->get();

        $identifiers = [
            $id,
            strtolower($id),
            \Illuminate\Support\Str::slug($id),
        ];

        foreach ($hotels as $hotel) {
            if ($hotel->id) {
                $identifiers[] = (string)$hotel->id;
                $identifiers[] = strtolower((string)$hotel->id);
            }
            if ($hotel->url_slug) {
                $identifiers[] = (string)$hotel->url_slug;
                $identifiers[] = strtolower((string)$hotel->url_slug);
            }
            if ($hotel->name) {
                $identifiers[] = (string)$hotel->name;
                $identifiers[] = strtolower((string)$hotel->name);
                $identifiers[] = \Illuminate\Support\Str::slug($hotel->name);
            }
            $hotel->delete();
        }

        self::cleanupDeletedHotelReferences($identifiers);

        return response()->json([
            'message' => 'Hotel deleted successfully'
        ]);
    }
}
