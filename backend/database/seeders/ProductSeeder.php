<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductSpecification;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $path = database_path('content/products.json');
        $products = json_decode((string) file_get_contents($path), true);

        if (! is_array($products)) {
            return;
        }

        foreach ($products as $item) {
            $categorySlug = $item['category_slug'] ?? 'pju-tenaga-surya';
            $category = Category::where('slug', $categorySlug)->first();

            if (! $category) {
                continue;
            }

            $specs = $item['specs'] ?? [];
            unset($item['specs'], $item['category_slug']);

            $item['category_id'] = $category->id;

            $product = Product::updateOrCreate(
                ['slug' => $item['slug']],
                $item
            );

            ProductSpecification::where('product_id', $product->id)->delete();
            foreach ($specs as $spec) {
                $spec['product_id'] = $product->id;
                ProductSpecification::create($spec);
            }
        }
    }
}
