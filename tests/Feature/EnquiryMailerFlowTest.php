<?php

namespace Tests\Feature;

use App\Mail\EnquiryAutoReplyMail;
use App\Mail\EnquiryNotificationMail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class EnquiryMailerFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_enquiry_and_reply_mailers_are_configured_with_expected_hosts_and_routing(): void
    {
        $this->assertSame('mail.dynatours.com', config('mail.mailers.enquiry.host'));
        $this->assertSame(587, config('mail.mailers.enquiry.port'));
        $this->assertSame('smtp', config('mail.mailers.enquiry.scheme'));
        $this->assertSame('enquiry@dynatours.com', config('mail.mailers.enquiry.username'));

        $this->assertSame('mail.dynatours.com', config('mail.mailers.reply.host'));
        $this->assertSame(465, config('mail.mailers.reply.port'));
        $this->assertSame('smtps', config('mail.mailers.reply.scheme'));
        $this->assertSame('reply@dynatours.com', config('mail.mailers.reply.username'));

        $this->assertSame('enquiry@dynatours.com', config('mail.enquiry_routing.intake_address'));
        $this->assertSame('dynatoursdigital@gmail.com', config('mail.enquiry_routing.forward_address'));
        $this->assertSame('reply@dynatours.com', config('mail.enquiry_routing.reply_from_address'));
    }

    public function test_standard_website_enquiry_sends_intake_autoforward_and_user_reply(): void
    {
        Mail::fake();

        $response = $this->postJson('/api/enquiries', [
            'type' => 'package',
            'target_id' => 'kerala-delight-tour',
            'page_url' => 'https://dynatours.com/holidays/kerala-tour-packages/kerala-delight-tour',
            'name' => 'Asha Menon',
            'phone' => '+91 9876543210',
            'email' => 'asha.menon@example.com',
            'num_people' => 4,
            'travel_date' => '2026-12-20',
            'message' => 'Please share package pricing and hotel options.',
        ]);

        $response->assertCreated();

        Mail::assertSent(EnquiryNotificationMail::class, 2);

        Mail::assertSent(EnquiryNotificationMail::class, function (EnquiryNotificationMail $mail) {
            return $mail->isForwarded === false
                && $mail->hasTo('enquiry@dynatours.com')
                && $mail->hasFrom('enquiry@dynatours.com')
                && $mail->hasReplyTo('asha.menon@example.com')
                && $mail->usesMailer('enquiry')
                && str_starts_with($mail->envelope()->subject, 'New Package Enquiry:');
        });

        Mail::assertSent(EnquiryNotificationMail::class, function (EnquiryNotificationMail $mail) {
            return $mail->isForwarded === true
                && $mail->hasTo('dynatoursdigital@gmail.com')
                && $mail->hasFrom('enquiry@dynatours.com')
                && $mail->hasReplyTo('asha.menon@example.com')
                && $mail->usesMailer('enquiry')
                && str_starts_with($mail->envelope()->subject, 'Fwd: New Package Enquiry:');
        });

        Mail::assertSent(EnquiryAutoReplyMail::class, function (EnquiryAutoReplyMail $mail) {
            return $mail->hasTo('asha.menon@example.com')
                && $mail->hasFrom('reply@dynatours.com')
                && $mail->hasReplyTo('enquiry@dynatours.com')
                && $mail->usesMailer('reply');
        });

        $this->assertDatabaseHas('enquiries', [
            'email' => 'asha.menon@example.com',
            'page_url' => 'https://dynatours.com/holidays/kerala-tour-packages/kerala-delight-tour',
        ]);

        $enquiryId = $response->json('enquiry.id');

        $this->assertDatabaseHas('enquiry_mail_logs', [
            'enquiry_type' => 'enquiry',
            'enquiry_id' => $enquiryId,
            'stage' => 'intake',
            'from_email' => 'enquiry@dynatours.com',
            'to_email' => 'enquiry@dynatours.com',
            'status' => 'sent',
        ]);

        $this->assertDatabaseHas('enquiry_mail_logs', [
            'enquiry_type' => 'enquiry',
            'enquiry_id' => $enquiryId,
            'stage' => 'autoforward',
            'from_email' => 'enquiry@dynatours.com',
            'to_email' => 'dynatoursdigital@gmail.com',
            'status' => 'sent',
        ]);

        $this->assertDatabaseHas('enquiry_mail_logs', [
            'enquiry_type' => 'enquiry',
            'enquiry_id' => $enquiryId,
            'stage' => 'autoreply',
            'from_email' => 'reply@dynatours.com',
            'to_email' => 'asha.menon@example.com',
            'status' => 'sent',
        ]);
    }

    public function test_contact_us_enquiry_sends_intake_autoforward_and_user_reply(): void
    {
        Mail::fake();

        $response = $this->postJson('/api/contact/submit', [
            'name' => 'Rahul Nair',
            'phone' => '+91 9846150005',
            'email' => 'rahul.nair@example.com',
            'num_people' => 2,
            'travel_date' => '2027-01-10',
            'message' => 'Looking for custom Europe itinerary.',
        ]);

        $response->assertCreated();

        Mail::assertSent(EnquiryNotificationMail::class, 2);
        Mail::assertSent(EnquiryNotificationMail::class, fn (EnquiryNotificationMail $mail) => !$mail->isForwarded && $mail->hasTo('enquiry@dynatours.com'));
        Mail::assertSent(EnquiryNotificationMail::class, fn (EnquiryNotificationMail $mail) => $mail->isForwarded && $mail->hasTo('dynatoursdigital@gmail.com'));
        Mail::assertSent(EnquiryAutoReplyMail::class, fn (EnquiryAutoReplyMail $mail) => $mail->hasTo('rahul.nair@example.com') && $mail->hasFrom('reply@dynatours.com'));
    }

    public function test_group_tour_enquiry_sends_intake_autoforward_and_user_reply(): void
    {
        Mail::fake();

        $response = $this->postJson('/api/group-tours/enquiries', [
            'name' => 'Meera Joseph',
            'phone' => '+91 9746470555',
            'email' => 'meera.joseph@example.com',
            'num_travellers' => 6,
            'message' => 'Interested in next month Thailand group departure.',
        ]);

        $response->assertCreated();

        Mail::assertSent(EnquiryNotificationMail::class, 2);
        Mail::assertSent(EnquiryNotificationMail::class, fn (EnquiryNotificationMail $mail) => !$mail->isForwarded && $mail->hasTo('enquiry@dynatours.com'));
        Mail::assertSent(EnquiryNotificationMail::class, fn (EnquiryNotificationMail $mail) => $mail->isForwarded && $mail->hasTo('dynatoursdigital@gmail.com'));
        Mail::assertSent(EnquiryAutoReplyMail::class, fn (EnquiryAutoReplyMail $mail) => $mail->hasTo('meera.joseph@example.com') && $mail->hasFrom('reply@dynatours.com'));
    }

    public function test_enquiry_notification_and_autoreply_views_render_expected_details(): void
    {
        $details = [
            'enquiry_id' => 99,
            'source' => 'Visa Enquiry',
            'type' => 'visa',
            'target' => 'UAE Tourist Visa',
            'page_url' => 'https://dynatours.com/visa/uae',
            'name' => 'Karthik Rao',
            'email' => 'karthik@example.com',
            'phone' => '+91 9000012345',
            'travel_date' => '2027-02-01',
            'travellers' => '2 Total',
            'message' => 'Need 30-day tourist visa.',
            'submitted_at' => '2026-12-07 14:15:00',
        ];

        $intakeMail = new EnquiryNotificationMail($details, isForwarded: false);
        $intakeMail->assertSeeInHtml('New Website Enquiry');
        $intakeMail->assertSeeInHtml('Karthik Rao');
        $intakeMail->assertDontSeeInHtml('Auto-Forwarded Enquiry');

        $forwardedMail = new EnquiryNotificationMail($details, isForwarded: true);
        $forwardedMail->assertSeeInHtml('Auto-Forwarded Enquiry');
        $forwardedMail->assertSeeInHtml('enquiry@dynatours.com');
        $forwardedMail->assertSeeInHtml('dynatoursdigital@gmail.com');

        $replyMail = new EnquiryAutoReplyMail($details);
        $replyMail->assertSeeInHtml('We Have Received Your Enquiry!');
        $replyMail->assertSeeInHtml('Karthik Rao');
        $replyMail->assertSeeInHtml('#99');
    }
}
