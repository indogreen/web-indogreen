<?php

namespace Database\Seeders;

use App\Models\Office;
use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class SiteSettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settingsPath = database_path('content/settings.json');
        $settings = json_decode((string) file_get_contents($settingsPath), true);

        if (is_array($settings)) {
            SiteSetting::updateOrCreate(
                ['company_name' => $settings['company_name']],
                [
                    'tagline' => $settings['tagline'] ?? null,
                    'phone' => $settings['phone'] ?? null,
                    'email' => $settings['email'] ?? null,
                    'whatsapp' => $settings['whatsapp'] ?? null,
                    'head_office_address' => $settings['head_office_address'] ?? null,
                    'representative_office_address' => $settings['representative_office_address'] ?? null,
                    'facebook_url' => $settings['facebook_url'] ?? null,
                    'instagram_url' => $settings['instagram_url'] ?? null,
                    'youtube_url' => $settings['youtube_url'] ?? null,
                ]
            );
        }

        $officesPath = database_path('content/offices.json');
        $offices = json_decode((string) file_get_contents($officesPath), true);

        if (is_array($offices)) {
            foreach ($offices as $office) {
                Office::updateOrCreate(
                    ['name' => $office['name']],
                    [
                        'office_type' => $office['office_type'],
                        'address' => $office['address'],
                        'phone' => $office['phone'] ?? null,
                        'email' => $office['email'] ?? null,
                        'map_embed_url' => $office['map_embed_url'] ?? null,
                        'sort_order' => $office['sort_order'] ?? 0,
                        'is_active' => $office['is_active'] ?? true,
                    ]
                );
            }
        }
    }
}
