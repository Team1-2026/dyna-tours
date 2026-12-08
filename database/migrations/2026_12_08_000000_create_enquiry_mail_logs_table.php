<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('enquiry_mail_logs', function (Blueprint $table) {
            $table->id();
            $table->string('enquiry_type', 40)->default('enquiry'); // 'enquiry' | 'group_tour'
            $table->unsignedBigInteger('enquiry_id');
            $table->string('stage', 40); // 'intake' | 'autoforward' | 'autoreply'
            $table->string('mailer', 40);
            $table->string('from_email');
            $table->string('to_email');
            $table->string('subject');
            $table->string('status', 30)->default('pending'); // 'pending' | 'sent' | 'failed'
            $table->text('error_message')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->index(['enquiry_type', 'enquiry_id']);
            $table->index(['to_email', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('enquiry_mail_logs');
    }
};
