<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class EnquiryNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * Normalized enquiry payload for email rendering.
     *
     * @var array<string, mixed>
     */
    public array $details;

    public bool $isForwarded;

    /**
     * Create a new enquiry notification or auto-forwarded message instance.
     *
     * @param  array<string, mixed>  $details
     */
    public function __construct(array $details, bool $isForwarded = false)
    {
        $this->details = $details;
        $this->isForwarded = $isForwarded;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $fromAddress = (string) config('mail.enquiry_routing.from_address', 'enquiry@dynatours.com');
        $fromName = (string) config('mail.enquiry_routing.from_name', 'Dynatours');
        $sourceLabel = (string) ($this->details['source'] ?? 'Website Enquiry');
        $customerName = (string) ($this->details['name'] ?? 'Guest');
        $customerEmail = (string) ($this->details['email'] ?? '');
        $idSuffix = !empty($this->details['enquiry_id']) ? " (#{$this->details['enquiry_id']})" : '';
        $prefix = $this->isForwarded ? 'Fwd: ' : '';

        $replyTo = [];
        if (filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) {
            $replyTo[] = new Address($customerEmail, $customerName);
        }

        return new Envelope(
            from: new Address($fromAddress, $fromName),
            replyTo: $replyTo,
            subject: "{$prefix}New {$sourceLabel}: {$customerName}{$idSuffix}",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.enquiry-notification',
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
