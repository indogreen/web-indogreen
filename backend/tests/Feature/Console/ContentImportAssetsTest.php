<?php

use App\Models\Product;
use App\Models\Solution;
use Database\Seeders\CategorySeeder;
use Database\Seeders\ProductSeeder;
use Database\Seeders\SolutionSeeder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    config(['filesystems.disks.public.driver' => 'local']);

    $this->seed([
        CategorySeeder::class,
        ProductSeeder::class,
        SolutionSeeder::class,
    ]);
});

test('content:import-assets --dry-run runs without downloading or modifying database', function () {
    Http::fake();

    $this->artisan('content:import-assets --dry-run')
        ->assertSuccessful()
        ->expectsOutputToContain('DRY-RUN');

    Http::assertNothingSent();

    $helios = Product::where('slug', 'pju-two-in-one-helios-series')->firstOrFail();
    expect($helios->getMedia('product_gallery'))->toHaveCount(0);
});

test('content:import-assets downloads media and is idempotent on repeated runs', function () {
    // 1x1 valid PNG binary
    $pngBinary = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');

    Http::fake([
        'https://indogreen.id/*' => Http::response($pngBinary, 200, ['Content-Type' => 'image/png']),
    ]);

    $this->artisan('content:import-assets')
        ->assertSuccessful()
        ->expectsOutputToContain('Imported: 9');

    $helios = Product::where('slug', 'pju-two-in-one-helios-series')->firstOrFail();
    $onGrid = Solution::where('slug', 'plts-on-grid')->firstOrFail();

    expect($helios->getMedia('product_gallery'))->toHaveCount(1)
        ->and($onGrid->getMedia('solution_image'))->toHaveCount(1);

    // Second run must skip existing media without creating duplicates
    $this->artisan('content:import-assets')
        ->assertSuccessful()
        ->expectsOutputToContain('Imported: 0');

    expect($helios->fresh()->getMedia('product_gallery'))->toHaveCount(1)
        ->and($onGrid->fresh()->getMedia('solution_image'))->toHaveCount(1);
});

test('content:import-assets handles HTTP 404 errors gracefully without crashing batch', function () {
    $pngBinary = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');

    Http::fake(function ($request) use ($pngBinary) {
        if (str_contains($request->url(), 'TIO-Hilios.jpg')) {
            return Http::response('Not Found', 404);
        }

        return Http::response($pngBinary, 200, ['Content-Type' => 'image/png']);
    });

    $this->artisan('content:import-assets')
        ->assertSuccessful()
        ->expectsOutputToContain('Imported: 8 | Skipped: 4 | Failed/Missing: 1');
});
