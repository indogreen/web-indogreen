<?php

namespace App\Console\Commands;

use App\Models\Product;
use App\Models\Solution;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Spatie\MediaLibrary\HasMedia;
use Throwable;

class ContentImportAssetsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'content:import-assets
        {--dry-run : Simulasi pengecekan tanpa mengunduh berkas atau memodifikasi database}
        {--force : Paksa unduh ulang meskipun media sudah terpasang}
        {--source=https://indogreen.id : Override basis URL sumber aset}
        {--file= : Jalur file manifest aset JSON (default: database/content/assets.json)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Mengimpor aset media dari situs eksisting indogreen.id ke Spatie Media Library secara idempoten.';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $manifestPath = $this->option('file') ?: database_path('content/assets.json');

        if (! is_string($manifestPath) || ! file_exists($manifestPath)) {
            $this->error("Manifest aset tidak ditemukan: {$manifestPath}");

            return self::FAILURE;
        }

        $decoded = json_decode((string) file_get_contents($manifestPath), true);

        if (! is_array($decoded)) {
            $this->error("Format JSON manifest tidak valid: {$manifestPath}");

            return self::FAILURE;
        }

        $baseUrl = rtrim((string) ($this->option('source') ?: 'https://indogreen.id'), '/');
        $isDryRun = (bool) $this->option('dry-run');
        $isForce = (bool) $this->option('force');

        $rows = [];
        $importedCount = 0;
        $skippedCount = 0;
        $failedCount = 0;

        foreach ($decoded as $item) {
            if (! is_array($item)) {
                continue;
            }

            $targetType = (string) ($item['target_type'] ?? 'static');
            $targetSlug = $item['target_slug'] ?? null;
            $sourcePath = ltrim((string) ($item['source_path'] ?? ''), '/');
            $localFilename = (string) ($item['local_filename'] ?? basename(parse_url($sourcePath, PHP_URL_PATH) ?: 'asset.bin'));
            $collection = (string) ($item['collection'] ?? 'default');
            $altText = (string) ($item['alt_text'] ?? '');
            $sourceUrl = "{$baseUrl}/{$sourcePath}";

            if ($targetType === 'static' || ! is_string($targetSlug) || $targetSlug === '') {
                $rows[] = [$targetType, '-', $collection, $localFilename, 'Skipped (Static/Reference)'];
                $skippedCount++;

                continue;
            }

            $model = $this->resolveTargetModel($targetType, $targetSlug);

            if (! $model) {
                $rows[] = [$targetType, $targetSlug, $collection, $localFilename, 'Missing Target Model'];
                $failedCount++;

                continue;
            }

            $alreadyExists = $this->hasExistingMedia($model, $collection, $localFilename);

            if ($alreadyExists && ! $isForce) {
                $rows[] = [$targetType, $targetSlug, $collection, $localFilename, $isDryRun ? 'Would Skip (Exists)' : 'Skipped (Exists)'];
                $skippedCount++;

                continue;
            }

            if ($isDryRun) {
                $action = $alreadyExists ? 'Would Re-import (--force)' : 'Would Import';
                $rows[] = [$targetType, $targetSlug, $collection, $localFilename, $action];

                continue;
            }

            try {
                $response = Http::withHeaders([
                    'User-Agent' => 'IndogreenContentImporter/1.0',
                ])->timeout(20)->get($sourceUrl);

                if (! $response->successful()) {
                    $rows[] = [$targetType, $targetSlug, $collection, $localFilename, "Failed (HTTP {$response->status()})"];
                    $failedCount++;

                    continue;
                }

                $tempDir = 'tmp/content-import';
                Storage::disk('local')->makeDirectory($tempDir);
                $tempRelativePath = "{$tempDir}/{$localFilename}";
                Storage::disk('local')->put($tempRelativePath, $response->body());
                $tempFullPath = Storage::disk('local')->path($tempRelativePath);

                if ($isForce && $alreadyExists) {
                    $model->getMedia($collection)
                        ->filter(fn ($media) => $media->file_name === $localFilename
                            || $media->getCustomProperty('original_filename') === $localFilename)
                        ->each->delete();
                }

                $model->addMedia($tempFullPath)
                    ->usingFileName($localFilename)
                    ->withCustomProperties([
                        'original_filename' => $localFilename,
                        'source_url' => $sourceUrl,
                        'alt_text' => $altText,
                    ])
                    ->toMediaCollection($collection);

                Storage::disk('local')->delete($tempRelativePath);

                $rows[] = [$targetType, $targetSlug, $collection, $localFilename, 'Imported'];
                $importedCount++;
            } catch (Throwable $e) {
                $rows[] = [$targetType, $targetSlug, $collection, $localFilename, "Error: {$e->getMessage()}"];
                $failedCount++;
            }
        }

        $this->table(
            ['Model', 'Slug', 'Collection', 'Filename', 'Status'],
            $rows
        );

        $this->info(sprintf(
            'Selesai (%s). Imported: %d | Skipped: %d | Failed/Missing: %d',
            $isDryRun ? 'DRY-RUN' : 'LIVE',
            $importedCount,
            $skippedCount,
            $failedCount
        ));

        return self::SUCCESS;
    }

    /**
     * Resolve target Eloquent model by type and slug.
     */
    private function resolveTargetModel(string $targetType, string $slug): ?HasMedia
    {
        return match ($targetType) {
            'product' => Product::where('slug', $slug)->first(),
            'solution' => Solution::where('slug', $slug)->first(),
            default => null,
        };
    }

    /**
     * Check whether the model already has the same asset in the given collection.
     */
    private function hasExistingMedia(HasMedia $model, string $collection, string $filename): bool
    {
        return $model->getMedia($collection)->contains(
            fn ($media) => $media->file_name === $filename
                || $media->getCustomProperty('original_filename') === $filename
        );
    }
}
