<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notices', function (Blueprint $table) {
            // Keep existing agent notices as popups until an admin chooses
            // the attached board. Player notices always render inline.
            $table->string('agent_display_mode', 16)->default('popup');
        });
    }

    public function down(): void
    {
        Schema::table('notices', function (Blueprint $table) {
            $table->dropColumn('agent_display_mode');
        });
    }
};
