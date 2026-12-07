<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class EnquiryAutoReplyMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * Normalized enquiry payload for customer confirmation rendering.
     *
     * @var array<string, mixed>
     */
    public array $details;

    /**
     * Create a new customer auto-reply message instance.
     *
     * @param  array<string, mixed>  $details
     */
    public function __construct(array $details)
    {
        $this->details = $details;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $fromAddress = (string) config('mail.enquiry_routing.reply_from_address', 'reply@dynatours.com');
        $fromName = (string) config('mail.enquiry_routing.reply_from_name', 'Dynatours');
        $intakeAddress = (string) config('mail.enquiry_routing.intake_address', 'enquiry@dynatours.com');
        $sourceLabel = (string) ($this->details['source'] ?? 'Enquiry');

        $replyTo = [];
        if (filter_var($intakeAddress, FILTER_VALIDATE_EMAIL)) {
            $replyTo[] = new Address($intakeAddress, $fromName);
        }

        return new Envelope(
            from: new Address($fromAddress, $fromName),
            replyTo: $replyTo,
            subject: "Thank you for your {$sourceLabel} — Dynatours",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.enquiry-auto-reply',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
