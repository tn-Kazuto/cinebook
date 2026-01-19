<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('movies', function (Blueprint $table) {
            $table->text('poster_url')->nullable()->change();
            $table->text('trailer_url')->nullable()->change();
            $table->text('banner_url')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('movies', function (Blueprint $table) {
            $table->string('poster_url')->nullable()->change();
            $table->string('trailer_url')->nullable()->change();
            $table->string('banner_url')->nullable()->change();
        });
    }
};
