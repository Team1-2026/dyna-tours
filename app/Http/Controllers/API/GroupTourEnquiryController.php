<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\GroupTourEnquiry;
use App\Services\EnquiryMailerService;
use Illuminate\Http\Request;

class GroupTourEnquiryController extends Controller
{
    public function index(Request $request)
    {
        $query = GroupTourEnquiry::with(['groupTour', 'mailLogs'])->orderBy('created_at', 'desc');
        
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->get());
    }

    public function store(Request $request, EnquiryMailerService $enquiryMailer)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:255',
            'num_travellers' => 'required|integer|min:1',
            'message' => 'nullable|string',
            'group_tour_id' => 'nullable|integer',
        ]);

        if (!empty($validated['group_tour_id'])) {
            if (!\App\Models\GroupTour::where('id', $validated['group_tour_id'])->exists()) {
                $validated['group_tour_id'] = null;
            }
        }

        $enquiry = GroupTourEnquiry::create($validated);
        $enquiryMailer->sendForGroupTourEnquiry($enquiry, $request->input('page_url', $request->headers->get('referer')));

        return response()->json(['message' => 'Enquiry submitted successfully', 'enquiry' => $enquiry], 201);
    }

    public function update(Request $request, $id)
    {
        $enquiry = GroupTourEnquiry::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:New,Contacted,In Progress,Converted,Closed',
        ]);

        $enquiry->update($validated);
        return response()->json(['message' => 'Enquiry status updated successfully', 'enquiry' => $enquiry]);
    }
}
