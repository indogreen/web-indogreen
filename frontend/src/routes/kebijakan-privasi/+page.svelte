<script lang="ts">
  import type { PageData } from './$types';
  import Container from '$lib/components/ui/Container.svelte';
  import Section from '$lib/components/ui/Section.svelte';
  import Button from '$lib/components/ui/Button.svelte';
  import SeoHead from '$lib/components/layout/SeoHead.svelte';
  import Breadcrumb from '$lib/components/layout/Breadcrumb.svelte';

  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();
  const page = $derived(data.page);
</script>

<SeoHead
  title={page.seo_title || page.title}
  description={page.seo_description ||
    'Kebijakan privasi perlindungan data pribadi dan syarat ketentuan penggunaan website resmi PT. Indogreen Technology And Management.'}
/>

<Breadcrumb items={[{ label: 'Kebijakan Privasi' }]} />

<Section tone="light">
  <Container>
    <div class="relative mx-auto max-w-4xl border border-hairline bg-canvas p-xl tablet:p-xxl">
      <div class="flex flex-col items-start gap-md">
        <span class="type-caption-xs font-bold text-mute uppercase">
          Kepatuhan Hukum &amp; Perlindungan Data
        </span>

        <h1 class="type-display-lg font-bold text-ink">
          {page.title}
        </h1>

        <!-- Safe Rich Text Content -->
        <div
          class="prose-content type-body-md [&_h2]:type-heading-xl [&_h3]:type-heading-md mt-sm flex flex-col gap-md leading-relaxed text-body [&_a]:text-link-blue [&_a]:underline hover:[&_a]:text-blue-700 [&_h2]:mt-lg [&_h2]:border-b [&_h2]:border-hairline [&_h2]:pb-xs [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mt-md [&_h3]:font-bold [&_h3]:text-ink [&_li]:leading-relaxed [&_ol]:ml-md [&_ol]:list-decimal [&_ol]:space-y-xs [&_strong]:text-ink [&_ul]:ml-md [&_ul]:list-disc [&_ul]:space-y-xs"
        >
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          {@html page.content}
        </div>

        <div class="w-full border-t border-hairline pt-md">
          <Button variant="outline" size="md" href="/">Kembali ke Beranda</Button>
        </div>
      </div>
    </div>
  </Container>
</Section>
