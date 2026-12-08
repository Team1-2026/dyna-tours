<?php

namespace App\Services;

use App\Mail\EnquiryAutoReplyMail;
use App\Mail\EnquiryNotificationMail;
use App\Models\Enquiry;
use App\Models\EnquiryMailLog;
use App\Models\GroupTourEnquiry;
use Illuminate\Mail\Mailable;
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
            'enquiry_type' => 'enquiry',
            'source' => $source,
            'type' => $enquiry->type,
            'target' => $enquiry->target_id,
            'page_url' => $pageUrl ?: $enquiry->page_url,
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
            'enquiry_type' => 'group_tour',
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
     * Record initial pending mail logs in the database and deliver:
     * 1) Enquiry email to enquiry@dynatours.com first via "enquiry" mailer
     * 2) Auto-forwarded copy to dynatoursdigital@gmail.com via "enquiry" mailer
     * 3) Confirmation auto-reply to customer email from reply@dynatours.com via "reply" mailer
     *
     * Runs after the HTTP response is sent in web SAPIs so slow upstream SMTP
     * banners (~20s per connection on mail.dynatours.com) never stall or timeout UI submits.
     *
     * @param  array<string, mixed>  $details
     */
    public function dispatchEnquiryEmails(array $details, bool $afterResponse = true): void
    {
        $intakeAddress = (string) config('mail.enquiry_routing.intake_address', 'enquiry@dynatours.com');
        $forwardAddress = (string) config('mail.enquiry_routing.forward_address', 'dynatoursdigital@gmail.com');
        $fromAddress = (string) config('mail.enquiry_routing.from_address', 'enquiry@dynatours.com');
        $replyFromAddress = (string) config('mail.enquiry_routing.reply_from_address', 'reply@dynatours.com');
        $customerEmail = (string) ($details['email'] ?? '');
        $customerName = (string) ($details['name'] ?? '');

        $enquiryId = isset($details['enquiry_id']) ? (int) $details['enquiry_id'] : null;
        $enquiryType = (string) ($details['enquiry_type'] ?? ($details['type'] === 'group_tour' ? 'group_tour' : 'enquiry'));

        $jobs = [];

        if (filter_var($intakeAddress, FILTER_VALIDATE_EMAIL)) {
            $mailable = new EnquiryNotificationMail($details, isForwarded: false);
            $jobs[] = [
                'stage' => 'intake',
                'mailer' => 'enquiry',
                'from' => $fromAddress,
                'to' => $intakeAddress,
                'to_name' => null,
                'subject' => $mailable->envelope()->subject ?? 'New Website Enquiry',
                'mailable' => $mailable,
                'log_id' => $this->createPendingLog($enquiryType, $enquiryId, 'intake', 'enquiry', $fromAddress, $intakeAddress, $mailable->envelope()->subject ?? 'New Website Enquiry'),
            ];
        }

        if (
            filter_var($forwardAddress, FILTER_VALIDATE_EMAIL)
            && strcasecmp($forwardAddress, $intakeAddress) !== 0
        ) {
            $mailable = new EnquiryNotificationMail($details, isForwarded: true);
            $jobs[] = [
                'stage' => 'autoforward',
                'mailer' => 'enquiry',
                'from' => $fromAddress,
                'to' => $forwardAddress,
                'to_name' => null,
                'subject' => $mailable->envelope()->subject ?? 'Fwd: New Website Enquiry',
                'mailable' => $mailable,
                'log_id' => $this->createPendingLog($enquiryType, $enquiryId, 'autoforward', 'enquiry', $fromAddress, $forwardAddress, $mailable->envelope()->subject ?? 'Fwd: New Website Enquiry'),
            ];
        }

        if (filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) {
            $mailable = new EnquiryAutoReplyMail($details);
            $jobs[] = [
                'stage' => 'autoreply',
                'mailer' => 'reply',
                'from' => $replyFromAddress,
                'to' => $customerEmail,
                'to_name' => $customerName,
                'subject' => $mailable->envelope()->subject ?? 'Thank you for your Enquiry — Dynatours',
                'mailable' => $mailable,
                'log_id' => $this->createPendingLog($enquiryType, $enquiryId, 'autoreply', 'reply', $replyFromAddress, $customerEmail, $mailable->envelope()->subject ?? 'Thank you for your Enquiry — Dynatours'),
            ];
        }

        $deliverAll = function () use ($jobs, $details): void {
            if (function_exists('set_time_limit')) {
                @set_time_limit(180);
            }
            if (function_exists('ignore_user_abort')) {
                @ignore_user_abort(true);
            }

            foreach ($jobs as $job) {
                $this->deliverJob($job, $details);
            }
        };

        if ($afterResponse && !app()->runningInConsole()) {
            dispatch($deliverAll)->afterResponse();
        } else {
            $deliverAll();
        }
    }

    private function createPendingLog(
        string $enquiryType,
        ?int $enquiryId,
        string $stage,
        string $mailer,
        string $fromEmail,
        string $toEmail,
        string $subject
    ): ?int {
        if (!$enquiryId) {
            return null;
        }

        try {
            $log = EnquiryMailLog::create([
                'enquiry_type' => $enquiryType,
                'enquiry_id' => $enquiryId,
                'stage' => $stage,
                'mailer' => $mailer,
                'from_email' => $fromEmail,
                'to_email' => $toEmail,
                'subject' => mb_substr($subject, 0, 255),
                'status' => 'pending',
            ]);

            return $log->id;
        } catch (\Throwable $e) {
            Log::warning('Could not create EnquiryMailLog record', [
                'stage' => $stage,
                'enquiry_id' => $enquiryId,
                'error' => $e->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * Send one mailable safely and persist delivery outcome to enquiry_mail_logs.
     *
     * @param  array<string, mixed>  $job
     * @param  array<string, mixed>  $details
     */
    private function deliverJob(array $job, array $details): void
    {
        /** @var Mailable $mailable */
        $mailable = $job['mailable'];
        $recipient = (string) $job['to'];
        $recipientName = $job['to_name'] ?: null;
        $mailerName = (string) $job['mailer'];
        $stage = (string) $job['stage'];
        $logId = $job['log_id'];

        try {
            Mail::mailer($mailerName)
                ->to($recipient, $recipientName)
                ->send($mailable);

            if ($logId) {
                EnquiryMailLog::where('id', $logId)->update([
                    'status' => 'sent',
                    'error_message' => null,
                    'sent_at' => now(),
                ]);
            }
        } catch (\Throwable $e) {
            if ($logId) {
                EnquiryMailLog::where('id', $logId)->update([
                    'status' => 'failed',
                    'error_message' => mb_substr($e->getMessage(), 0, 1000),
                ]);
            }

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
