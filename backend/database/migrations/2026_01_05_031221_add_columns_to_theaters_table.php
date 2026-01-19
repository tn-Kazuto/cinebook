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
        // Schema::table('theaters', function (Blueprint $table) {
        //     if (!Schema::hasColumn('theaters', 'slug')) {
        //         $table->string('slug')->nullable()->after('name');
        //     }
        //     if (!Schema::hasColumn('theaters', 'description')) {
        //         $table->text('description')->nullable()->after('phone');
        //     }
        //     if (!Schema::hasColumn('theaters', 'image_url')) {
        //         $table->string('image_url')->nullable()->after('description');
        //     }
        //     if (!Schema::hasColumn('theaters', 'latitude')) {
        //         $table->decimal('latitude', 10, 8)->nullable()->after('image_url');
        //     }
        //     if (!Schema::hasColumn('theaters', 'longitude')) {
        //         $table->decimal('longitude', 11, 8)->nullable()->after('latitude');
        //     }
        //     if (!Schema::hasColumn('theaters', 'is_active')) {
        //         $table->boolean('is_active')->default(true)->after('longitude');
        //     }
        // });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('theaters', function (Blueprint $table) {
            $table->dropColumn(['slug', 'description', 'image_url', 'latitude', 'longitude', 'is_active']);
        });
    }
};
