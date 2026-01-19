<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Check if admin already exists to prevent duplication error
        if (!User::where('email', 'admin@cinebook.com')->exists()) {
            User::create([
                'name' => 'Super Admin',
                'email' => 'admin@cinebook.com',
                'password' => Hash::make('password'), // Default password
                'role' => 'admin',
                'phone' => '0909000000',
                'date_of_birth' => '2000-01-01',
            ]);
            $this->command->info('Admin account created: admin@cinebook.com / password');
        } else {
            $this->command->info('Admin account already exists.');
        }
    }
}
