<?php

use App\Models\Category;
use App\Models\CompanySetting;
use App\Models\Office;
use App\Models\Page;
use App\Models\Product;
use App\Models\ProductSpecification;
use App\Models\SiteSetting;
use App\Models\Solution;
use Database\Seeders\CategorySeeder;
use Database\Seeders\CompanySettingSeeder;
use Database\Seeders\PageSeeder;
use Database\Seeders\ProductSeeder;
use Database\Seeders\SiteSettingSeeder;
use Database\Seeders\SolutionSeeder;

test('content migration seeders are idempotent across repeated runs', function () {
    $seeders = [
        CategorySeeder::class,
        ProductSeeder::class,
        SolutionSeeder::class,
        PageSeeder::class,
        SiteSettingSeeder::class,
        CompanySettingSeeder::class,
    ];

    $this->seed($seeders);
    $firstCounts = [
        'categories' => Category::count(),
        'products' => Product::count(),
        'specs' => ProductSpecification::count(),
        'solutions' => Solution::count(),
        'pages' => Page::count(),
        'offices' => Office::count(),
        'site_settings' => SiteSetting::count(),
        'company_settings' => CompanySetting::count(),
    ];

    $this->seed($seeders);

    expect(Category::count())->toBe($firstCounts['categories'])
        ->and(Product::count())->toBe($firstCounts['products'])
        ->and(ProductSpecification::count())->toBe($firstCounts['specs'])
        ->and(Solution::count())->toBe($firstCounts['solutions'])
        ->and(Page::count())->toBe($firstCounts['pages'])
        ->and(Office::count())->toBe($firstCounts['offices'])
        ->and(SiteSetting::count())->toBe($firstCounts['site_settings'])
        ->and(CompanySetting::count())->toBe($firstCounts['company_settings']);
});

test('release blocker pages and empty categories are inactive', function () {
    $this->seed([
        CategorySeeder::class,
        PageSeeder::class,
    ]);

    expect(Category::where('slug', 'pju-tenaga-surya')->value('is_active'))->toBeTrue()
        ->and(Category::where('slug', 'plts-residential')->value('is_active'))->toBeFalse()
        ->and(Category::where('slug', 'solar-home-system')->value('is_active'))->toBeFalse()
        ->and(Category::where('slug', 'aksesoris-kelistrikan')->value('is_active'))->toBeFalse()
        ->and(Page::where('slug', 'tentang-kami')->value('is_active'))->toBeFalse()
        ->and(Page::where('slug', 'kebijakan-privasi')->value('is_active'))->toBeFalse();
});

test('offices and site settings contain verified coordinates and contacts', function () {
    $this->seed([
        SiteSettingSeeder::class,
        CompanySettingSeeder::class,
    ]);

    $siteSetting = SiteSetting::first();
    $bogor = Office::where('name', 'Office (Bogor)')->first();
    $jakarta = Office::where('name', 'Representative Office (Jakarta)')->first();

    expect($siteSetting?->phone)->toBe('(0251) 7541749')
        ->and($siteSetting?->whatsapp)->toBe('+62 817-0092-221')
        ->and($siteSetting?->email)->toBe('support@indogreen.id')
        ->and($bogor?->map_embed_url)->toContain('-6.561157663567998,106.76567583941208')
        ->and($jakarta?->map_embed_url)->toContain('-6.241971670973073,106.78309180409356');
});
