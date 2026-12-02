<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notices', function (Blueprint $table) {
            // Matches the Kemerbet CMS popup defaults (480×600, square corners,
            // dimmed backdrop, no "don't show again" checkbox).
            $table->unsignedSmallInteger('popup_min_width')->default(480);
            $table->unsignedSmallInteger('popup_min_height')->default(600);
            $table->unsignedSmallInteger('popup_border_radius')->default(0);
            $table->boolean('popup_overlay')->default(true);
            $table->boolean('popup_dont_show_again')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('notices', function (Blueprint $table) {
            $table->dropColumn([
                'popup_min_width',
                'popup_min_height',
                'popup_border_radius',
                'popup_overlay',
                'popup_dont_show_again',
            ]);
        });
    }
};
