<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $tables = [
            'home_pages',
            'about_pages',
            'contact_pages',
            'flight_pages',
            'cruise_pages',
        ];

        foreach ($tables as $tableName) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }

            Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                if (!Schema::hasColumn($tableName, 'meta_title')) {
                    $table->string('meta_title')->nullable();
                }
                if (!Schema::hasColumn($tableName, 'meta_description')) {
                    $table->text('meta_description')->nullable();
                }
                if (!Schema::hasColumn($tableName, 'meta_keywords')) {
                    $table->text('meta_keywords')->nullable();
                }
                if (!Schema::hasColumn($tableName, 'url_slug')) {
                    $table->string('url_slug')->nullable();
                }
                if (!Schema::hasColumn($tableName, 'canonical_url')) {
                    $table->string('canonical_url')->nullable();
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
            'about_pages' => ['meta_title', 'meta_description', 'meta_keywords', 'url_slug', 'canonical_url', 'og_title', 'og_description', 'og_image'],
            'contact_pages' => ['meta_title', 'meta_description', 'meta_keywords', 'url_slug', 'canonical_url', 'og_title', 'og_description', 'og_image'],
            'flight_pages' => ['meta_title', 'meta_description', 'meta_keywords', 'url_slug', 'canonical_url', 'og_title', 'og_description', 'og_image'],
            'home_pages' => ['url_slug', 'canonical_url'],
            'cruise_pages' => ['meta_keywords', 'url_slug', 'canonical_url', 'og_title', 'og_description', 'og_image'],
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
