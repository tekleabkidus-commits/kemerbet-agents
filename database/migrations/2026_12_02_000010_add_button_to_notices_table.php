<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notices', function (Blueprint $table) {
            // Optional action. Both columns stay null together: a label
            // without a link (or the reverse) is rejected in form requests.
            $table->string('button_label', 40)->nullable()->after('video_url');
            $table->string('button_url', 500)->nullable()->after('button_label');
        });
    }

    public function down(): void
    {
        Schema::table('notices', function (Blueprint $table) {
            $table->dropColumn(['button_label', 'button_url']);
        });
    }
};
