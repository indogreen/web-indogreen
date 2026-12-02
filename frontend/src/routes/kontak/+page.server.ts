import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { api, ApiClientError } from '$lib/server/api';
import type { InquiryPayload } from '$lib/types';

function formatSlugToTitle(slug: string): string {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export const load: PageServerLoad = async ({ url, parent }) => {
  const { settings } = await parent();

  const produkSlug = url.searchParams.get('produk') || '';
  const solusiSlug = url.searchParams.get('solusi') || '';

  let defaultSubject = '';
  if (produkSlug) {
    defaultSubject = `Permohonan Penawaran: ${formatSlugToTitle(produkSlug)}`;
  } else if (solusiSlug) {
    defaultSubject = `Konsultasi Rekayasa: ${formatSlugToTitle(solusiSlug)}`;
  }

  return {
    settings,
    prefill: {
      product_slug: produkSlug,
      solution_slug: solusiSlug,
      subject: defaultSubject
    }
  };
};

export const actions: Actions = {
  default: async ({ request, fetch }) => {
    const formData = await request.formData();

    const getString = (key: string): string => {
      const val = formData.get(key);
      return typeof val === 'string' ? val.trim() : '';
    };

    const fullName = getString('full_name');
    const email = getString('email');
    const phoneWhatsapp = getString('phone_whatsapp');
    const companyOrganization = getString('company_organization');
    const subject = getString('subject');
    const messageContent = getString('message_content');
    const consent = formData.get('consent') === 'on' || formData.get('consent') === 'true';
    const productSlug = getString('product_slug');
    const solutionSlug = getString('solution_slug');
    const websiteUrl = getString('website_url');

    const values = {
      full_name: fullName,
      email,
      phone_whatsapp: phoneWhatsapp,
      company_organization: companyOrganization,
      subject,
      message_content: messageContent,
      consent,
      product_slug: productSlug,
      solution_slug: solutionSlug
    };

    // 1. Honeypot check: bot otomatis yang mengisi field tersembunyi ditolak secara senyap
    if (websiteUrl) {
      return {
        success: true,
        message:
          'Permohonan konsultasi Anda berhasil dikirimkan. Tim sales engineering PT. Indogreen akan segera menghubungi Anda.'
      };
    }

    // 2. Server-side validation in Indonesian
    const errors: Record<string, string[]> = {};
    if (!fullName) {
      errors.full_name = ['Nama lengkap wajib diisi.'];
    }
    if (!email) {
      errors.email = ['Alamat email wajib diisi.'];
    } else if (!email.includes('@') || !email.includes('.')) {
      errors.email = ['Format alamat email tidak valid.'];
    }
    if (!subject) {
      errors.subject = ['Subjek permohonan wajib diisi.'];
    }
    if (!messageContent) {
      errors.message_content = ['Pesan kebutuhan atau spesifikasi proyek wajib diisi.'];
    } else if (messageContent.length < 10) {
      errors.message_content = ['Pesan kebutuhan minimal 10 karakter.'];
    }
    if (!consent) {
      errors.consent = ['Persetujuan pemrosesan data pribadi wajib disetujui.'];
    }

    if (Object.keys(errors).length > 0) {
      return fail(422, {
        errors,
        values,
        message: 'Mohon periksa kembali isian formulir yang ditandai merah.'
      });
    }

    // 3. Dispatch to Laravel Backend API via typed ApiClient
    const payload: InquiryPayload = {
      full_name: fullName,
      email,
      phone_whatsapp: phoneWhatsapp || undefined,
      company_organization: companyOrganization || undefined,
      product_slug: productSlug || null,
      solution_slug: solutionSlug || null,
      subject,
      message_content: messageContent,
      consent: true,
      website_url: ''
    };

    try {
      const response = await api.submitInquiry(payload, fetch);
      return {
        success: true,
        message:
          response.message ||
          'Permohonan konsultasi Anda berhasil dikirimkan. Tim sales engineering PT. Indogreen akan segera menghubungi Anda.'
      };
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        if (err.status === 422) {
          return fail(422, {
            errors: err.errors || {},
            values,
            message: err.message || 'Data yang dikirimkan tidak valid.'
          });
        }
        if (err.status === 429) {
          return fail(429, {
            errors: {},
            values,
            message:
              'Terlalu banyak permohonan dari perangkat Anda. Silakan tunggu beberapa saat sebelum mencoba kembali.'
          });
        }
        return fail(err.status, {
          errors: {},
          values,
          message:
            err.message ||
            'Terjadi kendala pada server backend. Silakan coba kembali atau hubungi kami langsung via WhatsApp.'
        });
      }

      return fail(500, {
        errors: {},
        values,
        message:
          'Terjadi gangguan internal saat memproses permohonan. Silakan hubungi kami via WhatsApp atau telepon.'
      });
    }
  }
};
