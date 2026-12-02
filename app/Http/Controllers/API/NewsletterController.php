<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Mail\NewsletterSubscribedMail;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class NewsletterController extends Controller
{
    /**
     * Subscribe an email address to the newsletter and send a confirmation email.
     */
    public function subscribe(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email:rfc|max:255',
        ]);

        $normalizedEmail = strtolower(trim($validated['email']));
        $existing = NewsletterSubscriber::where('email', $normalizedEmail)->first();

        if ($existing && $existing->is_active) {
            return response()->json([
                'message' => 'This email is already subscribed to our newsletter.',
                'already_subscribed' => true,
                'email_sent' => false,
            ], 200);
        }

        $subscriber = NewsletterSubscriber::updateOrCreate(
            ['email' => $normalizedEmail],
            [
                'is_active' => true,
                'subscribed_at' => now(),
            ]
        );

        $emailSent = false;
        try {
            Mail::to($subscriber->email)->send(new NewsletterSubscribedMail($subscriber->email));
            $emailSent = true;
        } catch (\Throwable $e) {
            Log::error('Failed to send newsletter confirmation email', [
                'email' => $subscriber->email,
                'error' => $e->getMessage(),
            ]);
        }

        return response()->json([
            'message' => $emailSent
                ? 'Successfully subscribed! Check your inbox soon.'
                : 'Subscribed! However, our mail server could not deliver the confirmation email right now.',
            'already_subscribed' => false,
            'email_sent' => $emailSent,
            'mailer' => config('mail.default'),
        ], 201);
    }

    /**
     * List newsletter subscribers for admin view.
     */
    public function index(): JsonResponse
    {
        $subscribers = NewsletterSubscriber::orderBy('created_at', 'desc')->get();
        return response()->json($subscribers);
    }
}
