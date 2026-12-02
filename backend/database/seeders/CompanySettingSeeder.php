<?php

namespace Database\Seeders;

use App\Enums\OfficeType;
use App\Models\CompanySetting;
use Illuminate\Database\Seeder;

class CompanySettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $path = database_path('content/settings.json');
        $data = json_decode((string) file_get_contents($path), true);

        if (! is_array($data)) {
            return;
        }

        $stats = $data['stats'] ?? [];

        $settings = [
            [
                'key_name' => 'company_name',
                'value_content' => $data['company_name'] ?? 'PT. INDOGREEN TECHNOLOGY AND MANAGEMENT',
                'value_type' => 'text',
                'group_type' => 'general',
                'is_public' => true,
            ],
            [
                'key_name' => 'company_tagline',
                'value_content' => $data['tagline'] ?? '',
                'value_type' => 'text',
                'group_type' => 'general',
                'is_public' => true,
            ],
            [
                'key_name' => 'company_description',
                'value_content' => $data['description'] ?? '',
                'value_type' => 'text',
                'group_type' => 'general',
                'is_public' => true,
            ],
            [
                'key_name' => 'head_office_type',
                'value_content' => OfficeType::HEAD_OFFICE->value,
                'value_type' => 'text',
                'group_type' => 'contact',
                'is_public' => true,
            ],
            [
                'key_name' => 'head_office_address',
                'value_content' => $data['head_office_address'] ?? '',
                'value_type' => 'text',
                'group_type' => 'contact',
                'is_public' => true,
            ],
            [
                'key_name' => 'head_office_phone',
                'value_content' => $data['phone'] ?? '',
                'value_type' => 'text',
                'group_type' => 'contact',
                'is_public' => true,
            ],
            [
                'key_name' => 'support_email',
                'value_content' => $data['email'] ?? '',
                'value_type' => 'text',
                'group_type' => 'contact',
                'is_public' => true,
            ],
            [
                'key_name' => 'representative_office_type',
                'value_content' => OfficeType::REPRESENTATIVE_OFFICE->value,
                'value_type' => 'text',
                'group_type' => 'contact',
                'is_public' => true,
            ],
            [
                'key_name' => 'representative_office_address',
                'value_content' => $data['representative_office_address'] ?? '',
                'value_type' => 'text',
                'group_type' => 'contact',
                'is_public' => true,
            ],
            [
                'key_name' => 'whatsapp_number',
                'value_content' => $data['whatsapp'] ?? '',
                'value_type' => 'text',
                'group_type' => 'contact',
                'is_public' => true,
            ],
            [
                'key_name' => 'social_facebook',
                'value_content' => $data['facebook_url'] ?? '',
                'value_type' => 'text',
                'group_type' => 'social',
                'is_public' => true,
            ],
            [
                'key_name' => 'social_instagram',
                'value_content' => $data['instagram_url'] ?? '',
                'value_type' => 'text',
                'group_type' => 'social',
                'is_public' => true,
            ],
            [
                'key_name' => 'social_youtube',
                'value_content' => $data['youtube_url'] ?? '',
                'value_type' => 'text',
                'group_type' => 'social',
                'is_public' => true,
            ],
            [
                'key_name' => 'stats_kwp_installed',
                'value_content' => $stats['stats_kwp_installed'] ?? 'TODO-CONTENT',
                'value_type' => 'text',
                'group_type' => 'stats',
                'is_public' => true,
            ],
            [
                'key_name' => 'stats_pju_points',
                'value_content' => $stats['stats_pju_points'] ?? 'TODO-CONTENT',
                'value_type' => 'text',
                'group_type' => 'stats',
                'is_public' => true,
            ],
            [
                'key_name' => 'stats_warranty_years',
                'value_content' => $stats['stats_warranty_years'] ?? 'TODO-CONTENT',
                'value_type' => 'text',
                'group_type' => 'stats',
                'is_public' => true,
            ],
        ];

        foreach ($settings as $setting) {
            CompanySetting::updateOrCreate(
                ['key_name' => $setting['key_name']],
                $setting
            );
        }
    }
}
