<script lang="ts">
  import type { PageData } from './$types';
  import type { ProductListItem, SolutionListItem, ProductCategory } from '$lib/types';
  import Container from '$lib/components/ui/Container.svelte';
  import Section from '$lib/components/ui/Section.svelte';
  import ProductCard from '$lib/components/ui/ProductCard.svelte';
  import FeatureCard from '$lib/components/ui/FeatureCard.svelte';
  import Button from '$lib/components/ui/Button.svelte';
  import Badge from '$lib/components/ui/Badge.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import SeoHead from '$lib/components/layout/SeoHead.svelte';
  import Breadcrumb from '$lib/components/layout/Breadcrumb.svelte';

  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();

  const query = $derived(data.query);
  const results = $derived(data.results);
  const products = $derived((results?.products ?? []) as unknown as ProductListItem[]);
  const solutions = $derived((results?.solutions ?? []) as unknown as SolutionListItem[]);
  const categories = $derived((results?.categories ?? []) as unknown as ProductCategory[]);

  const totalResults = $derived(products.length + solutions.length + categories.length);

  const quickSuggestions = [
    'Helios',
    'Jupiter',
    'Mars',
    'On-Grid',
    'Off-Grid',
    'LiFePO4',
    'Baterai'
  ];
</script>

<SeoHead
  title={query ? `Hasil Pencarian: "${query}"` : 'Pencarian Produk & Solusi EBT'}
  description={query
    ? `Hasil pencarian katalog resmi PT. Indogreen Technology And Management untuk kata kunci "${query}".`
    : 'Pencarian terpadu melintasi katalog produk PJU surya, komponen baterai LiFePO4, dan solusi sistem rekayasa EBT.'}
  robots={query ? 'noindex, follow' : 'index, follow'}
/>

<Breadcrumb items={[{ label: 'Pencarian' }]} />

<Section tone="light">
  <Container>
    <!-- Search Form Header -->
    <div class="mb-xl flex flex-col gap-sm">
      <span class="type-caption-xs font-bold text-accent-yellow-deep uppercase">
        Pencarian Katalog &amp; Solusi EBT
      </span>
      <h1 class="type-display-lg font-bold text-ink">
        {query ? `Hasil Pencarian: \u201C${query}\u201D` : 'Cari Produk atau Solusi EBT'}
      </h1>
      <p class="type-body-md max-w-3xl leading-relaxed text-body">
        Gunakan kata kunci seperti seri produk (Helios, Jupiter), komponen (Baterai, Inverter), atau
        skema instalasi (On-Grid, Hybrid) untuk menemukan spesifikasi teknis dan solusi yang
        relevan.
      </p>

      <!-- Search Input Box -->
      <form action="/cari" method="GET" class="relative mt-sm flex max-w-2xl items-center gap-sm">
        <div class="relative w-full">
          <input
            type="search"
            name="q"
            value={query}
            placeholder="Ketik kata kunci, misalnya: Helios, On-Grid, Baterai LiFePO4..."
            class="type-body-md focus-ring h-12 w-full rounded-sm border border-hairline bg-canvas pr-md pl-11 text-ink transition-colors outline-none placeholder:text-stone"
            aria-label="Ketik kata kunci pencarian"
            data-testid="search-page-input"
          />
          <div
            class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-md text-stone"
          >
            <Icon name="search" size={20} />
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" class="shrink-0">Cari</Button>
      </form>
    </div>

    <!-- Search Results / Empty State -->
    {#if !query}
      <!-- Initial State without query -->
      <div class="rounded-sm border border-hairline bg-canvas p-xl tablet:p-xxl">
        <h2 class="type-heading-md font-bold text-ink">Pencarian Populer</h2>
        <div class="mt-sm flex flex-wrap gap-xs">
          {#each quickSuggestions as suggestion (suggestion)}
            <a
              href={`/cari?q=${encodeURIComponent(suggestion)}`}
              class="type-caption-md focus-ring rounded-sm border border-hairline bg-surface-soft px-sm py-xs text-body transition-colors hover:border-primary hover:text-primary"
            >
              {suggestion}
            </a>
          {/each}
        </div>
      </div>
    {:else if totalResults === 0}
      <!-- Empty Results State -->
      <div
        class="flex flex-col items-center justify-center rounded-sm border border-hairline bg-canvas p-xl py-xxl text-center"
        data-testid="search-empty-state"
      >
        <Icon name="search" size={40} class="text-stone" />
        <h2 class="type-heading-xl mt-md font-bold text-ink">Tidak Ada Hasil Ditemukan</h2>
        <p class="type-body-md mt-xs max-w-lg text-mute">
          Kami tidak menemukan produk, dokumen, atau solusi yang sesuai dengan kata kunci &ldquo;{query}&rdquo;.
        </p>

        <div class="mt-lg flex flex-wrap items-center justify-center gap-sm">
          <Button variant="primary" size="md" href="/produk">Jelajahi Semua Produk</Button>
          <Button variant="outline" size="md" href="/solusi">Lihat Solusi Rekayasa</Button>
        </div>
      </div>
    {:else}
      <!-- Results Found -->
      <div class="flex flex-col gap-xxl" data-testid="search-results-container">
        <div
          class="type-body-sm flex items-center justify-between border-b border-hairline pb-xs text-mute"
        >
          <span>
            Ditemukan <strong>{totalResults}</strong> hasil untuk &ldquo;{query}&rdquo;
          </span>
          <span class="type-caption-sm text-stone">
            {products.length} produk &bull; {solutions.length} solusi
          </span>
        </div>

        <!-- Products Section -->
        {#if products.length > 0}
          <div class="flex flex-col gap-md">
            <div class="flex items-center gap-xs">
              <span class="type-caption-xs font-bold text-primary uppercase">Katalog Produk</span>
              <span class="type-caption-sm text-stone">({products.length})</span>
            </div>

            <div class="grid grid-cols-1 gap-md tablet:grid-cols-2 desktop:grid-cols-4">
              {#each products as product (product.id)}
                <ProductCard
                  title={product.name}
                  category={product.category_name || 'PJU Tenaga Surya'}
                  description={product.short_description || undefined}
                  imageSrc={product.featured_image?.card || product.featured_image?.original}
                  imageAlt={product.name}
                  href={`/produk/${product.category_slug || 'pju-tenaga-surya'}/${product.slug}`}
                  ctaText="Lihat Lembar Data &rarr;"
                >
                  {#snippet badge()}
                    {#if product.badge_tag}
                      <Badge variant="default">{product.badge_tag}</Badge>
                    {/if}
                  {/snippet}
                </ProductCard>
              {/each}
            </div>
          </div>
        {/if}

        <!-- Solutions Section -->
        {#if solutions.length > 0}
          <div class="flex flex-col gap-md">
            <div class="flex items-center gap-xs">
              <span class="type-caption-xs font-bold text-primary uppercase">
                Solusi Rekayasa EBT
              </span>
              <span class="type-caption-sm text-stone">({solutions.length})</span>
            </div>

            <div class="grid grid-cols-1 gap-md tablet:grid-cols-2 desktop:grid-cols-3">
              {#each solutions as solution (solution.id)}
                <FeatureCard
                  title={solution.name}
                  description={solution.summary || 'Sistem rekayasa energi baru terbarukan.'}
                  href={`/solusi/${solution.slug}`}
                  ctaText="Pelajari Arsitektur &rarr;"
                  icon="zap"
                />
              {/each}
            </div>
          </div>
        {/if}

        <!-- Categories Section -->
        {#if categories.length > 0}
          <div class="flex flex-col gap-md">
            <span class="type-caption-xs font-bold text-primary uppercase">Kategori Terkait</span>
            <div class="flex flex-wrap gap-sm">
              {#each categories as category (category.id)}
                <a
                  href={`/produk/${category.slug}`}
                  class="type-body-sm focus-ring flex items-center gap-xs rounded-sm border border-hairline bg-canvas p-md transition-colors hover:border-primary hover:text-primary"
                >
                  <span class="font-bold text-ink">{category.name}</span>
                  {#if category.products_count}
                    <Badge variant="default">{category.products_count} produk</Badge>
                  {/if}
                </a>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    {/if}
  </Container>
</Section>
