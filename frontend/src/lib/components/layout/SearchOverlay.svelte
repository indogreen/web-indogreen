<script lang="ts">
  import Icon from '$lib/components/ui/Icon.svelte';
  import type { SearchResults } from '$lib/types';

  interface Props {
    isOpen: boolean;
    onClose: () => void;
  }

  let { isOpen, onClose }: Props = $props();

  let query = $state('');
  let isLoading = $state(false);
  let results = $state<SearchResults>({ products: [], solutions: [], categories: [] });
  let inputElement = $state<HTMLInputElement | null>(null);

  const quickSuggestions = [
    'Helios',
    'Jupiter',
    'Mars',
    'On-Grid',
    'Off-Grid',
    'LiFePO4',
    'Baterai'
  ];

  const totalResults = $derived(
    results.products.length + results.solutions.length + results.categories.length
  );
  const hasSearched = $derived(query.trim().length >= 2);

  // Auto focus input when opened
  $effect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputElement?.focus();
      }, 50);
    } else {
      query = '';
      results = { products: [], solutions: [], categories: [] };
    }
  });

  // Debounced search
  $effect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      results = { products: [], solutions: [], categories: [] };
      isLoading = false;
      return;
    }

    isLoading = true;
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
          if (response.ok) {
            const data = (await response.json()) as SearchResults;
            results = data;
          }
        } catch {
          // graceful failure
        } finally {
          isLoading = false;
        }
      })();
    }, 250);

    return () => {
      clearTimeout(timer);
    };
  });

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      onClose();
    }
  }

  function handleSuggestionClick(term: string) {
    query = term;
    inputElement?.focus();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if isOpen}
  <!-- Backdrop Overlay -->
  <div
    class="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-md pt-16 backdrop-blur-xs tablet:pt-24"
    role="dialog"
    aria-modal="true"
    aria-label="Pencarian Global Situs"
    tabindex="-1"
    data-testid="search-overlay"
  >
    <!-- Backdrop Click Area for Dismissal -->
    <button
      type="button"
      class="fixed inset-0 h-full w-full cursor-default bg-transparent"
      onclick={onClose}
      tabindex="-1"
      aria-label="Tutup overlay pencarian"
    ></button>

    <!-- Modal Container -->
    <div
      class="relative z-10 w-full max-w-2xl rounded-sm border border-hairline bg-canvas p-md shadow-2xl tablet:p-lg"
    >
      <!-- Search Input Form -->
      <form action="/cari" method="GET" class="relative flex w-full items-center">
        <div
          class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-md text-stone"
        >
          <Icon name="search" size={20} />
        </div>

        <!-- 40px search-input per DESIGN.md -->
        <input
          bind:this={inputElement}
          type="search"
          name="q"
          bind:value={query}
          placeholder="Cari produk PJU, baterai, solusi PLTS..."
          class="type-body-md focus-ring h-10 w-full rounded-sm border border-hairline bg-canvas pr-10 pl-10 text-ink transition-colors outline-none placeholder:text-stone"
          aria-label="Ketik kata kunci pencarian"
          autocomplete="off"
          data-testid="search-overlay-input"
        />

        {#if query}
          <button
            type="button"
            onclick={() => {
              query = '';
              inputElement?.focus();
            }}
            class="focus-ring absolute inset-y-0 right-10 flex items-center pr-xs text-stone hover:text-ink"
            aria-label="Hapus teks pencarian"
          >
            <Icon name="x" size={16} />
          </button>
        {/if}

        <button
          type="button"
          onclick={onClose}
          class="focus-ring absolute inset-y-0 right-0 flex items-center pr-md text-stone hover:text-ink"
          aria-label="Tutup pencarian"
          data-testid="search-overlay-close-btn"
        >
          <span class="type-caption-xs hidden pr-xs uppercase tablet:inline">Esc</span>
          <Icon name="x" size={20} />
        </button>
      </form>

      <!-- Results or Initial Content -->
      <div class="mt-md max-h-[60vh] overflow-y-auto">
        {#if isLoading}
          <div class="flex items-center justify-center py-xl text-stone">
            <span class="type-body-sm">Mencari katalog...</span>
          </div>
        {:else if !hasSearched}
          <!-- Initial Empty Query State: Suggestions -->
          <div class="flex flex-col gap-sm py-xs">
            <span class="type-caption-xs font-bold text-mute uppercase">Pencarian Cepat</span>
            <div class="flex flex-wrap gap-xs">
              {#each quickSuggestions as suggestion (suggestion)}
                <button
                  type="button"
                  onclick={() => handleSuggestionClick(suggestion)}
                  class="type-caption-md focus-ring rounded-sm border border-hairline bg-surface-soft px-sm py-xs text-body transition-colors hover:border-primary hover:text-primary"
                >
                  {suggestion}
                </button>
              {/each}
            </div>
            <p class="type-caption-sm text-stone">
              Ketik minimal 2 karakter untuk mencari produk, lembar data, dan solusi sistem EBT.
            </p>
          </div>
        {:else if totalResults === 0}
          <!-- No Results State -->
          <div class="flex flex-col items-center justify-center py-xl text-center">
            <Icon name="search" size={32} class="text-stone" />
            <p class="type-body-strong mt-sm text-ink">Tidak ditemukan hasil</p>
            <p class="type-body-sm mt-xs max-w-md text-mute">
              Tidak ada produk atau solusi yang cocok dengan kata kunci &ldquo;{query}&rdquo;. Coba
              gunakan istilah umum seperti &ldquo;Helios&rdquo;, &ldquo;PJU&rdquo;, atau
              &ldquo;PLTS&rdquo;.
            </p>
          </div>
        {:else}
          <!-- Grouped Results -->
          <div class="flex flex-col gap-md py-xs">
            {#if results.products.length > 0}
              <div>
                <span class="type-caption-xs font-bold text-primary uppercase">
                  Produk EBT ({results.products.length})
                </span>
                <div class="mt-xs flex flex-col divide-y divide-hairline border-y border-hairline">
                  {#each results.products as product (product.id)}
                    <a
                      href={`/produk/${product.category_slug || 'pju-tenaga-surya'}/${product.slug}`}
                      onclick={onClose}
                      class="focus-ring flex items-center justify-between p-sm transition-colors hover:bg-surface-soft"
                    >
                      <span class="type-body-md font-bold text-ink">{product.name}</span>
                      <Icon name="chevron-right" size={16} class="text-mute" />
                    </a>
                  {/each}
                </div>
              </div>
            {/if}

            {#if results.solutions.length > 0}
              <div>
                <span class="type-caption-xs font-bold text-primary uppercase">
                  Solusi Rekayasa ({results.solutions.length})
                </span>
                <div class="mt-xs flex flex-col divide-y divide-hairline border-y border-hairline">
                  {#each results.solutions as solution (solution.id)}
                    <a
                      href={`/solusi/${solution.slug}`}
                      onclick={onClose}
                      class="focus-ring flex items-center justify-between p-sm transition-colors hover:bg-surface-soft"
                    >
                      <span class="type-body-md font-bold text-ink">{solution.name}</span>
                      <Icon name="chevron-right" size={16} class="text-mute" />
                    </a>
                  {/each}
                </div>
              </div>
            {/if}

            {#if results.categories.length > 0}
              <div>
                <span class="type-caption-xs font-bold text-primary uppercase">
                  Kategori ({results.categories.length})
                </span>
                <div class="mt-xs flex flex-col divide-y divide-hairline border-y border-hairline">
                  {#each results.categories as category (category.id)}
                    <a
                      href={`/produk/${category.slug}`}
                      onclick={onClose}
                      class="focus-ring flex items-center justify-between p-sm transition-colors hover:bg-surface-soft"
                    >
                      <span class="type-body-md text-ink">{category.name}</span>
                      <Icon name="chevron-right" size={16} class="text-mute" />
                    </a>
                  {/each}
                </div>
              </div>
            {/if}
          </div>
        {/if}
      </div>

      <!-- Footer Action -->
      {#if hasSearched && totalResults > 0}
        <div class="mt-sm border-t border-hairline pt-sm">
          <a
            href={`/cari?q=${encodeURIComponent(query)}`}
            onclick={onClose}
            class="type-body-sm flex items-center justify-between font-bold text-primary hover:underline"
          >
            <span>Lihat semua hasil untuk &ldquo;{query}&rdquo; di halaman lengkap</span>
            <Icon name="arrow-right" size={16} />
          </a>
        </div>
      {/if}
    </div>
  </div>
{/if}
