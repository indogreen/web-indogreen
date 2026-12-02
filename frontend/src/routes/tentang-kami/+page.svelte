<script lang="ts">
  import type { PageData } from './$types';
  import Container from '$lib/components/ui/Container.svelte';
  import Section from '$lib/components/ui/Section.svelte';
  import Button from '$lib/components/ui/Button.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import Badge from '$lib/components/ui/Badge.svelte';
  import SeoHead from '$lib/components/layout/SeoHead.svelte';
  import Breadcrumb from '$lib/components/layout/Breadcrumb.svelte';

  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();

  const page = $derived(data.page);
  const settings = $derived(data.settings);
  const offices = $derived(settings?.offices ?? []);

  // WhatsApp formatted link
  const rawWa = $derived(settings?.whatsapp || '+6281112345678');
  const cleanWa = $derived(rawWa.replace(/[^0-9]/g, ''));
  const waUrl = $derived(
    `https://wa.me/${cleanWa}?text=${encodeURIComponent(
      'Halo PT. Indogreen Technology, saya ingin berkonsultasi mengenai solusi energi surya.'
    )}`
  );
</script>

<SeoHead
  title={page.seo_title || page.title}
  description={page.seo_description ||
    'Profil resmi PT. Indogreen Technology And Management, pengembang sistem EBT terdepan di Indonesia.'}
/>

<Breadcrumb items={[{ label: 'Tentang Kami' }]} />

<Section tone="light">
  <Container>
    <!-- Desktop 60/40 Split, Single Column below 960px -->
    <div
      class="flex flex-col gap-xl min-[960px]:flex-row min-[960px]:items-start"
      data-testid="about-us-container"
    >
      <!-- Left Column: Safe Rich Text Content (60% desktop) -->
      <article
        class="w-full border border-hairline bg-canvas p-xl tablet:p-xxl min-[960px]:w-[60%]"
        data-testid="about-us-prose"
      >
        <span class="type-caption-xs font-bold text-accent-yellow-deep uppercase">
          Profil Korporasi EBT
        </span>

        <h1 class="type-display-lg mt-xs font-bold text-ink">
          {page.title}
        </h1>

        <!-- Safe Rich Text Container: Link-inline biru HANYA di dalam prosa per DESIGN.md -->
        <div
          class="prose-content type-body-md [&_h2]:type-heading-xl [&_h3]:type-heading-md mt-md flex flex-col gap-md leading-relaxed text-body [&_a]:text-link-blue [&_a]:underline hover:[&_a]:text-blue-700 [&_h2]:mt-lg [&_h2]:border-b [&_h2]:border-hairline [&_h2]:pb-xs [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mt-md [&_h3]:font-bold [&_h3]:text-ink [&_li]:leading-relaxed [&_ol]:ml-md [&_ol]:list-decimal [&_ol]:space-y-xs [&_strong]:text-ink [&_ul]:ml-md [&_ul]:list-disc [&_ul]:space-y-xs"
        >
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          {@html page.content}
        </div>
      </article>

      <!-- Right Column: Sidebar Ringkas Kantor & Kontak (40% desktop) -->
      <aside class="flex w-full flex-col gap-md min-[960px]:w-[40%]" data-testid="about-us-sidebar">
        <!-- Office Locations & Direct Contact Card -->
        <div class="border border-hairline bg-canvas p-xl">
          <div class="flex items-center justify-between border-b border-hairline pb-sm">
            <h2 class="type-heading-md font-bold text-ink">Kantor &amp; Kontak</h2>
            <Badge variant="default">Resmi</Badge>
          </div>

          <div class="mt-md flex flex-col gap-lg">
            {#each offices as office (office.id)}
              <div
                class="flex flex-col gap-xs border-b border-hairline/60 pb-md last:border-b-0 last:pb-0"
              >
                <div class="flex items-center gap-xs">
                  <span class="type-caption-xs font-bold text-primary uppercase">
                    {office.office_type_label ||
                      (office.office_type === 'head_office' ? 'Kantor Utama' : 'Kantor Perwakilan')}
                  </span>
                </div>
                <h3 class="type-card-title font-bold text-ink">{office.name}</h3>
                <p class="type-body-sm flex items-start gap-xs text-body">
                  <Icon name="map-pin" size={16} class="mt-0.5 shrink-0 text-primary" />
                  <span>{office.address}</span>
                </p>
                {#if office.phone}
                  <p class="type-body-sm flex items-center gap-xs text-body">
                    <Icon name="phone" size={16} class="shrink-0 text-primary" />
                    <a
                      href={`tel:${office.phone.replace(/[^0-9+]/g, '')}`}
                      class="hover:text-primary hover:underline"
                    >
                      {office.phone}
                    </a>
                  </p>
                {/if}
                {#if office.email}
                  <p class="type-body-sm flex items-center gap-xs text-body">
                    <Icon name="mail" size={16} class="shrink-0 text-primary" />
                    <a href={`mailto:${office.email}`} class="hover:text-primary hover:underline">
                      {office.email}
                    </a>
                  </p>
                {/if}
              </div>
            {/each}

            <!-- Jam Layanan Operasional -->
            <div class="rounded-sm border border-hairline bg-surface-soft p-sm">
              <div class="flex items-center gap-xs text-ink">
                <Icon name="clock" size={16} class="text-primary" />
                <span class="type-caption-md font-bold">Jam Layanan Konsultasi</span>
              </div>
              <p class="type-caption-sm mt-xxs text-stone">
                Senin &ndash; Jumat: 08.30 &ndash; 17.00 WIB<br />
                Sabtu &ndash; Minggu: Offline (Tersedia via Chat)
              </p>
            </div>

            <!-- WhatsApp Direct Button -->
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="focus-ring flex items-center justify-center gap-xs rounded-sm border border-primary bg-transparent px-md py-sm font-bold text-ink transition-colors hover:bg-surface-soft"
              aria-label="Konsultasi cepat via WhatsApp"
            >
              <Icon name="phone" size={18} class="text-primary" />
              <span>WhatsApp: {settings?.whatsapp || '+62 811 1234 5678'}</span>
            </a>

            <!-- Exactly ONE solid green CTA per viewport -->
            <div class="pt-xs">
              <Button variant="primary" size="lg" href="/kontak" class="w-full text-center">
                Konsultasikan Kebutuhan Proyek
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </Container>
</Section>
