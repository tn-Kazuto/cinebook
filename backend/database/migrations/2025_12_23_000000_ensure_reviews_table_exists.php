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
        // Check if table exists (it might be created by create_core_tables if that ever gets fixed)
        if (!Schema::hasTable('reviews')) {
            Schema::create('reviews', function (Blueprint $table) {
                $table->id('review_id');
                $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
                $table->foreignId('movie_id')->constrained('movies', 'movie_id')->onDelete('cascade');

                $table->integer('rating'); // 1-10
                $table->text('comment')->nullable();
                $table->timestamps();

                // Original unique constraint
                $table->unique(['user_id', 'movie_id']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
