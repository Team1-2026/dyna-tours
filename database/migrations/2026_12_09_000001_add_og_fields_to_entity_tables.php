<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $tables = [
            'destinations',
            'hotels',
            'tour_packages',
            'cruises',
        ];

        foreach ($tables as $tableName) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }

            Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                if (!Schema::hasColumn($tableName, 'meta_keywords')) {
                    $table->text('meta_keywords')->nullable();
                }
                if (!Schema::hasColumn($tableName, 'og_title')) {
                    $table->string('og_title')->nullable();
                }
                if (!Schema::hasColumn($tableName, 'og_description')) {
                    $table->text('og_description')->nullable();
                }
                if (!Schema::hasColumn($tableName, 'og_image')) {
                    $table->string('og_image')->nullable();
                }
            });
        }
    }

    public function down(): void
    {
        $tablesColumns = [
            'destinations' => ['meta_keywords', 'og_title', 'og_description', 'og_image'],
            'hotels' => ['meta_keywords', 'og_image'],
            'tour_packages' => ['meta_keywords', 'og_title', 'og_description', 'og_image'],
            'cruises' => ['meta_keywords', 'og_title', 'og_description', 'og_image'],
        ];

        foreach ($tablesColumns as $tableName => $columns) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }
            $existing = array_values(array_filter($columns, fn ($col) => Schema::hasColumn($tableName, $col)));
            if (!empty($existing)) {
                Schema::table($tableName, function (Blueprint $table) use ($existing) {
                    $table->dropColumn($existing);
                });
            }
        }
    }
};
