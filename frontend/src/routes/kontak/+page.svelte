<script lang="ts">
  import type { PageData, ActionData } from './$types';
  import { enhance } from '$app/forms';
  import Container from '$lib/components/ui/Container.svelte';
  import Section from '$lib/components/ui/Section.svelte';
  import TextInput from '$lib/components/ui/TextInput.svelte';
  import Textarea from '$lib/components/ui/Textarea.svelte';
  import Checkbox from '$lib/components/ui/Checkbox.svelte';
  import Button from '$lib/components/ui/Button.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import Badge from '$lib/components/ui/Badge.svelte';
  import SeoHead from '$lib/components/layout/SeoHead.svelte';
  import Breadcrumb from '$lib/components/layout/Breadcrumb.svelte';

  interface Props {
    data: PageData;
    form: ActionData;
  }

  let { data, form }: Props = $props();

  const settings = $derived(data.settings);
  const offices = $derived(settings?.offices ?? []);

  // Form field state (initialized with prefill or previous failed submission)
  let fullName = $state('');
  let email = $state('');
  let phoneWhatsapp = $state('');
  let companyOrganization = $state('');
  let subject = $state('');
  let messageContent = $state('');
  let consent = $state(false);
  let productSlug = $state('');
  let solutionSlug = $state('');

  // Local client-side error state
  let clientErrors = $state<Record<string, string>>({});
  let isSubmitting = $state(false);
  let submitSuccessMessage = $state<string | null>(null);

  // Initialize or update fields from prefill or form state
  $effect(() => {
    if (form?.values) {
      fullName = form.values.full_name || '';
      email = form.values.email || '';
      phoneWhatsapp = form.values.phone_whatsapp || '';
      companyOrganization = form.values.company_organization || '';
      subject = form.values.subject || '';
      messageContent = form.values.message_content || '';
      consent = Boolean(form.values.consent);
      productSlug = form.values.product_slug || '';
      solutionSlug = form.values.solution_slug || '';
    } else if (data.prefill) {
      if (data.prefill.subject) subject = data.prefill.subject;
      if (data.prefill.product_slug) productSlug = data.prefill.product_slug;
      if (data.prefill.solution_slug) solutionSlug = data.prefill.solution_slug;
    }
  });

  // Track server success message
  $effect(() => {
    if (form?.success) {
      submitSuccessMessage = form.message;
      // Reset form fields
      fullName = '';
      email = '';
      phoneWhatsapp = '';
      companyOrganization = '';
      subject = '';
      messageContent = '';
      consent = false;
      productSlug = '';
      solutionSlug = '';
      clientErrors = {};
    }
  });

  // Get field error from client or server
  function getFieldError(fieldName: string): string | undefined {
    if (clientErrors[fieldName]) {
      return clientErrors[fieldName];
    }
    const formErrors = form?.errors as Record<string, string[]> | undefined;
    if (formErrors && formErrors[fieldName]?.length) {
      return formErrors[fieldName][0];
    }
    return undefined;
  }

  function validateClientSide(): boolean {
    const errors: Record<string, string> = {};

    if (!fullName.trim()) {
      errors.full_name = 'Nama lengkap wajib diisi.';
    }
    if (!email.trim()) {
      errors.email = 'Alamat email wajib diisi.';
    } else if (!email.includes('@') || !email.includes('.')) {
      errors.email = 'Format alamat email tidak valid.';
    }
    if (!subject.trim()) {
      errors.subject = 'Subjek permohonan wajib diisi.';
    }
    if (!messageContent.trim()) {
      errors.message_content = 'Pesan kebutuhan atau spesifikasi proyek wajib diisi.';
    } else if (messageContent.trim().length < 10) {
      errors.message_content = 'Pesan kebutuhan minimal 10 karakter.';
    }
    if (!consent) {
      errors.consent = 'Persetujuan pemrosesan data pribadi wajib disetujui.';
    }

    clientErrors = errors;
    return Object.keys(errors).length === 0;
  }

  // WhatsApp contact link
  const rawWa = $derived(settings?.whatsapp || '+6281112345678');
  const cleanWa = $derived(rawWa.replace(/[^0-9]/g, ''));
  const waUrl = $derived(
    `https://wa.me/${cleanWa}?text=${encodeURIComponent(
      'Halo PT. Indogreen Technology, saya ingin berkonsultasi mengenai solusi energi surya.'
    )}`
  );
</script>

<SeoHead
  title="Hubungi Kami & Konsultasi Rekayasa EBT"
  description="Hubungi tim sales engineering PT. Indogreen Technology And Management untuk konsultasi proyek PLTS, pengadaan PJU surya, dan permohonan penawaran teknis."
/>

<Breadcrumb items={[{ label: 'Kontak' }]} />

<Section tone="light">
  <Container>
    <!-- Header Section -->
    <div class="mb-xl flex flex-col gap-xs">
      <span class="type-caption-xs font-bold text-accent-yellow-deep uppercase">
        Kanal Konsultasi &amp; Pengadaan Resmi
      </span>
      <h1 class="type-display-lg font-bold text-ink">Kontak &amp; Konsultasi Rekayasa EBT</h1>
      <p class="type-body-md max-w-3xl leading-relaxed text-body">
        Konsultasikan kebutuhan proyek penerangan jalan umum tenaga surya, instalasi PLTS atap
        gedung, atau pengadaan lelang LPSE dengan tim sales engineering kami. Kami siap memberikan
        analisis teknis dan penawaran terbaik.
      </p>
    </div>

    <!-- 2-Column Grid: Form Left (60%), Offices Right (40%) -->
    <div class="grid grid-cols-1 gap-xl desktop:grid-cols-12 desktop:items-start">
      <!-- Left Column: Inquiry Form (desktop: 7 cols) -->
      <div class="border border-hairline bg-canvas p-xl tablet:p-xxl desktop:col-span-7">
        <div class="border-b border-hairline pb-md">
          <h2 class="type-heading-xl font-bold text-ink">Formulir Permohonan Konsultasi</h2>
          <p class="type-body-sm mt-xxs text-mute">
            Isi formulir di bawah ini. Tim teknis kami akan menghubungi Anda dalam 1&times;24 jam
            kerja.
          </p>
        </div>

        <!-- Success Notification Banner -->
        {#if submitSuccessMessage}
          <div
            role="status"
            aria-live="polite"
            class="mt-md flex items-start gap-sm rounded-sm border border-primary bg-primary/10 p-md text-ink"
            data-testid="inquiry-success-alert"
          >
            <Icon name="check-circle" size={20} class="mt-0.5 shrink-0 text-primary" />
            <div class="flex flex-col gap-xxs">
              <span class="type-body-strong text-ink">Permohonan Berhasil Dikirimkan</span>
              <p class="type-body-sm text-body">{submitSuccessMessage}</p>
            </div>
          </div>
        {/if}

        <!-- Global Server Error Banner -->
        {#if form?.message && !form?.success}
          <div
            role="alert"
            aria-live="assertive"
            class="mt-md flex items-start gap-sm rounded-sm border border-error bg-error/10 p-md text-error"
            data-testid="inquiry-error-alert"
          >
            <Icon name="alert-circle" size={20} class="mt-0.5 shrink-0 text-error" />
            <div class="flex flex-col gap-xxs">
              <span class="type-body-strong">Gagal Mengirimkan Permohonan</span>
              <p class="type-body-sm text-error">{form.message}</p>
            </div>
          </div>
        {/if}

        <!-- Interactive Form with Progressive Enhancement -->
        <form
          method="POST"
          action="?/default"
          use:enhance={({ cancel }) => {
            if (!validateClientSide()) {
              cancel();
              return;
            }

            isSubmitting = true;
            submitSuccessMessage = null;

            return async ({ update }) => {
              isSubmitting = false;
              await update();
            };
          }}
          class="mt-lg flex flex-col gap-md"
          novalidate
          data-testid="inquiry-form"
        >
          <!-- Hidden Anti-Spam Honeypot Field -->
          <div class="hidden" aria-hidden="true" style="display: none;">
            <label for="website_url">Jangan isi bidang ini:</label>
            <input
              type="text"
              id="website_url"
              name="website_url"
              tabindex="-1"
              autocomplete="off"
            />
          </div>

          <!-- Hidden Prefill Association -->
          <input type="hidden" name="product_slug" value={productSlug} />
          <input type="hidden" name="solution_slug" value={solutionSlug} />

          <!-- Full Name -->
          <TextInput
            label="Nama Lengkap"
            name="full_name"
            id="full_name"
            placeholder="Contoh: Budi Santoso"
            bind:value={fullName}
            required
            error={getFieldError('full_name')}
          />

          <!-- Email & Phone Grid -->
          <div class="grid grid-cols-1 gap-md tablet:grid-cols-2">
            <TextInput
              label="Alamat Email"
              type="email"
              name="email"
              id="email"
              placeholder="budi@perusahaan.co.id"
              bind:value={email}
              required
              error={getFieldError('email')}
            />

            <TextInput
              label="Nomor Telepon / WhatsApp (Opsional)"
              type="tel"
              name="phone_whatsapp"
              id="phone_whatsapp"
              placeholder="+62 812 3456 7890"
              bind:value={phoneWhatsapp}
              error={getFieldError('phone_whatsapp')}
            />
          </div>

          <!-- Company / Organization -->
          <TextInput
            label="Nama Perusahaan / Instansi (Opsional)"
            name="company_organization"
            id="company_organization"
            placeholder="PT. Rekayasa Bangun Nusantara / Dinas PUPR"
            bind:value={companyOrganization}
            error={getFieldError('company_organization')}
          />

          <!-- Subject / Interest Topic -->
          <TextInput
            label="Subjek / Topik Kebutuhan"
            name="subject"
            id="subject"
            placeholder="Contoh: Pengadaan 50 Titik PJU Solar Cell Jalan Lingkar"
            bind:value={subject}
            required
            error={getFieldError('subject')}
          />

          <!-- Message Content -->
          <Textarea
            label="Rincian Kebutuhan atau Spesifikasi Proyek"
            name="message_content"
            id="message_content"
            rows={5}
            placeholder="Tuliskan spesifikasi teknis, perkiraan kuantitas, lokasi rencana instalasi, atau dokumen spesifikasi yang dibutuhkan..."
            bind:value={messageContent}
            required
            error={getFieldError('message_content')}
            hint="Minimal 10 karakter. Jelaskan lokasi proyek dan kebutuhan daya/kapasitas jika diketahui."
          />

          <!-- Privacy Consent Checkbox -->
          <Checkbox
            name="consent"
            id="consent"
            bind:checked={consent}
            required
            error={getFieldError('consent')}
          >
            <span class="type-body-sm leading-normal text-body">
              Saya menyetujui pemrosesan data pribadi saya oleh PT. Indogreen Technology And
              Management untuk keperluan penawaran teknis dan komunikasi layanan purna jual sesuai
              dengan ketentuan privasi yang berlaku.
            </span>
          </Checkbox>

          <!-- Submit Button: Exactly ONE solid green CTA per viewport -->
          <div class="pt-sm">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              class="w-full tablet:w-auto"
              data-testid="inquiry-submit-btn"
            >
              {#if isSubmitting}
                <span class="inline-flex items-center gap-xs">
                  <Icon name="clock" size={18} class="animate-spin text-black" />
                  Mengirimkan Permohonan...
                </span>
              {:else}
                Kirim Permohonan Konsultasi
              {/if}
            </Button>
          </div>
        </form>
      </div>

      <!-- Right Column: Office Cards, WhatsApp & Google Map Embed (desktop: 5 cols) -->
      <div class="flex flex-col gap-lg desktop:col-span-5">
        <!-- WhatsApp Quick Banner -->
        <div class="border border-hairline bg-canvas p-xl">
          <div class="flex items-center justify-between">
            <span class="type-caption-xs font-bold text-primary uppercase">Hotline Cepat</span>
            <Badge variant="default">Respon Cepat</Badge>
          </div>
          <h2 class="type-card-title mt-xs font-bold text-ink">Konsultasi Langsung via WhatsApp</h2>
          <p class="type-body-sm mt-xs text-mute">
            Butuh estimasi cepat atau konsultasi teknis langsung dengan teknisi sales engineering?
          </p>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="focus-ring mt-md flex items-center justify-center gap-xs rounded-sm border border-primary bg-transparent px-md py-sm font-bold text-ink transition-colors hover:bg-surface-soft"
            aria-label="Kirim pesan WhatsApp ke nomor resmi PT Indogreen"
            data-testid="whatsapp-direct-btn"
          >
            <Icon name="phone" size={18} class="text-primary" />
            <span>Chat WhatsApp: {settings?.whatsapp || '+62 811 1234 5678'}</span>
          </a>
        </div>

        <!-- Office Cards Loop -->
        {#each offices as office (office.id)}
          <div class="border border-hairline bg-canvas p-xl">
            <span class="type-caption-xs font-bold text-primary uppercase">
              {office.office_type_label ||
                (office.office_type === 'head_office' ? 'Kantor Utama' : 'Kantor Perwakilan')}
            </span>
            <h2 class="type-card-title mt-xs font-bold text-ink">{office.name}</h2>

            <div class="type-body-sm mt-md flex flex-col gap-sm text-body">
              <p class="flex items-start gap-xs">
                <Icon name="map-pin" size={18} class="mt-0.5 shrink-0 text-primary" />
                <span>{office.address}</span>
              </p>

              {#if office.phone}
                <p class="flex items-center gap-xs">
                  <Icon name="phone" size={18} class="shrink-0 text-primary" />
                  <a
                    href={`tel:${office.phone.replace(/[^0-9+]/g, '')}`}
                    class="hover:text-primary hover:underline"
                  >
                    {office.phone}
                  </a>
                </p>
              {/if}

              {#if office.email}
                <p class="flex items-center gap-xs">
                  <Icon name="mail" size={18} class="shrink-0 text-primary" />
                  <a href={`mailto:${office.email}`} class="hover:text-primary hover:underline">
                    {office.email}
                  </a>
                </p>
              {/if}

              <!-- External Map Link -->
              <p class="flex items-center gap-xs pt-xs">
                <Icon name="external-link" size={16} class="shrink-0 text-mute" />
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(office.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="type-caption-md font-bold text-primary uppercase hover:underline"
                >
                  Buka di Google Maps &rarr;
                </a>
              </p>
            </div>

            <!-- Embed Map (Only if available and lightweight with lazy loading) -->
            {#if office.map_embed_url}
              <div class="mt-md overflow-hidden rounded-sm border border-hairline">
                <iframe
                  src={office.map_embed_url}
                  title={`Peta Lokasi ${office.name}`}
                  width="100%"
                  height="180"
                  style="border:0;"
                  loading="lazy"
                  referrerpolicy="no-referrer-when-downgrade"
                  class="w-full grayscale-25 transition-all hover:grayscale-0"
                ></iframe>
              </div>
            {/if}
          </div>
        {/each}

        <!-- Operational Hours Card -->
        <div class="rounded-sm border border-hairline bg-surface-soft p-lg text-ink">
          <div class="flex items-center gap-xs">
            <Icon name="clock" size={18} class="text-primary" />
            <h3 class="type-card-title font-bold">Jam Layanan Operasional</h3>
          </div>
          <div class="type-body-sm mt-xs space-y-xxs text-mute">
            <p><strong>Senin &ndash; Jumat:</strong> 08.30 &ndash; 17.00 WIB</p>
            <p><strong>Sabtu &ndash; Minggu:</strong> Layanan Chat Offline</p>
            <p class="type-caption-sm text-stone">
              *Permohonan penawaran di luar jam kerja akan diproses pada hari kerja berikutnya.
            </p>
          </div>
        </div>
      </div>
    </div>
  </Container>
</Section>
