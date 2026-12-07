<?php

namespace App\Services;

use App\Mail\EnquiryAutoReplyMail;
use App\Mail\EnquiryNotificationMail;
use App\Models\Enquiry;
use App\Models\GroupTourEnquiry;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class EnquiryMailerService
{
    private const SOURCE_LABELS = [
        'destination' => 'Destination Enquiry',
        'hotel' => 'Hotel Enquiry',
        'package' => 'Package Enquiry',
        'flight' => 'Flight Enquiry',
        'visa' => 'Visa Enquiry',
        'cruise' => 'Cruise Enquiry',
        'custom' => 'Custom Holiday Enquiry',
        'contact_us' => 'Contact Us Enquiry',
        'group_tour' => 'Group Tour Enquiry',
    ];

    /**
     * Dispatch intake notification, auto-forward copy, and customer auto-reply
     * for a standard website enquiry.
     */
    public function sendForEnquiry(Enquiry $enquiry, ?string $pageUrl = null): void
    {
        $source = self::SOURCE_LABELS[$enquiry->type] ?? 'Website Enquiry';

        $dateParts = array_filter([
            $enquiry->travel_date ? "Travel: {$enquiry->travel_date}" : null,
            $enquiry->check_in ? "Check-in: {$enquiry->check_in}" : null,
            $enquiry->check_out ? "Check-out: {$enquiry->check_out}" : null,
        ]);

        $travellerParts = array_filter([
            $enquiry->num_people ? "{$enquiry->num_people} Total" : null,
            $enquiry->num_adults !== null ? "{$enquiry->num_adults} Adults" : null,
            $enquiry->num_children ? "{$enquiry->num_children} Children" : null,
            $enquiry->children_ages ? "Ages: {$enquiry->children_ages}" : null,
        ]);

        $this->dispatchEnquiryEmails([
            'enquiry_id' => $enquiry->id,
            'source' => $source,
            'type' => $enquiry->type,
            'target' => $enquiry->target_id,
            'page_url' => $pageUrl,
            'name' => $enquiry->name,
            'email' => $enquiry->email,
            'phone' => $enquiry->phone,
            'travel_date' => implode(' | ', $dateParts),
            'travellers' => implode(', ', $travellerParts),
            'message' => $enquiry->message,
            'submitted_at' => optional($enquiry->created_at)->toDateTimeString() ?? now()->toDateTimeString(),
        ]);
    }

    /**
     * Dispatch intake notification, auto-forward copy, and customer auto-reply
     * for a group tour enquiry.
     */
    public function sendForGroupTourEnquiry(GroupTourEnquiry $enquiry, ?string $pageUrl = null): void
    {
        $enquiry->loadMissing('groupTour');
        $target = $enquiry->groupTour?->title
            ?? ($enquiry->group_tour_id ? "Group Tour #{$enquiry->group_tour_id}" : 'Group Tours');

        $this->dispatchEnquiryEmails([
            'enquiry_id' => $enquiry->id,
            'source' => self::SOURCE_LABELS['group_tour'],
            'type' => 'group_tour',
            'target' => $target,
            'page_url' => $pageUrl,
            'name' => $enquiry->name,
            'email' => $enquiry->email,
            'phone' => $enquiry->phone,
            'travel_date' => null,
            'travellers' => $enquiry->num_travellers ? "{$enquiry->num_travellers} Travellers" : null,
            'message' => $enquiry->message,
            'submitted_at' => optional($enquiry->created_at)->toDateTimeString() ?? now()->toDateTimeString(),
        ]);
    }

    /**
     * Send:
     * 1) Enquiry email to enquiry@dynatours.com first via "enquiry" mailer
     * 2) Auto-forwarded copy to dynatoursdigital@gmail.com via "enquiry" mailer
     * 3) Confirmation auto-reply to customer email from reply@dynatours.com via "reply" mailer
     *
     * @param  array<string, mixed>  $details
     */
    public function dispatchEnquiryEmails(array $details): void
    {
        $intakeAddress = (string) config('mail.enquiry_routing.intake_address', 'enquiry@dynatours.com');
        $forwardAddress = (string) config('mail.enquiry_routing.forward_address', 'dynatoursdigital@gmail.com');
        $customerEmail = (string) ($details['email'] ?? '');
        $customerName = (string) ($details['name'] ?? '');

        if (filter_var($intakeAddress, FILTER_VALIDATE_EMAIL)) {
            $this->sendSafely('enquiry_intake', $intakeAddress, function () use ($intakeAddress, $details) {
                Mail::mailer('enquiry')
                    ->to($intakeAddress)
                    ->send(new EnquiryNotificationMail($details, isForwarded: false));
            }, $details);
        }

        if (
            filter_var($forwardAddress, FILTER_VALIDATE_EMAIL)
            && strcasecmp($forwardAddress, $intakeAddress) !== 0
        ) {
            $this->sendSafely('enquiry_autoforward', $forwardAddress, function () use ($forwardAddress, $details) {
                Mail::mailer('enquiry')
                    ->to($forwardAddress)
                    ->send(new EnquiryNotificationMail($details, isForwarded: true));
            }, $details);
        }

        if (filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) {
            $this->sendSafely('enquiry_autoreply', $customerEmail, function () use ($customerEmail, $customerName, $details) {
                Mail::mailer('reply')
                    ->to($customerEmail, $customerName)
                    ->send(new EnquiryAutoReplyMail($details));
            }, $details);
        }
    }

    /**
     * Isolate individual mail failures so enquiry storage and sibling emails succeed cleanly.
     *
     * @param  array<string, mixed>  $details
     */
    private function sendSafely(string $stage, string $recipient, callable $sender, array $details): void
    {
        try {
            $sender();
        } catch (\Throwable $e) {
            Log::error("Failed to send {$stage} email", [
                'stage' => $stage,
                'recipient' => $recipient,
                'enquiry_id' => $details['enquiry_id'] ?? null,
                'source' => $details['source'] ?? null,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
