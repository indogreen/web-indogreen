<?php

namespace Database\Seeders;

use App\Models\Solution;
use Illuminate\Database\Seeder;

class SolutionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $path = database_path('content/solutions.json');
        $solutions = json_decode((string) file_get_contents($path), true);

        if (! is_array($solutions)) {
            return;
        }

        foreach ($solutions as $solution) {
            Solution::updateOrCreate(
                ['slug' => $solution['slug']],
                $solution
            );
        }
    }
}
