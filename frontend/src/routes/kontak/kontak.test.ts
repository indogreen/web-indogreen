import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/svelte';
import KontakPage from './+page.svelte';
import { load, actions } from './+page.server.ts';
import { api, ApiClientError, DEFAULT_SITE_SETTINGS } from '$lib/server/api';

vi.mock('$lib/server/api', async () => {
  const actual = await vi.importActual<typeof import('$lib/server/api')>('$lib/server/api');
  return {
    ...actual,
    api: {
      ...actual.api,
      submitInquiry: vi.fn()
    }
  };
});

describe('/kontak page & server action', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('load function', () => {
    it('handles query param prefill for produk', async () => {
      const url = new URL('http://localhost/kontak?produk=pju-two-in-one-helios-series');
      const result: any = await load({
        url,
        parent: () => Promise.resolve({ settings: DEFAULT_SITE_SETTINGS })
      } as any);

      expect(result.prefill.product_slug).toBe('pju-two-in-one-helios-series');
      expect(result.prefill.subject).toContain(
        'Permohonan Penawaran: Pju Two In One Helios Series'
      );
    });

    it('handles query param prefill for solusi', async () => {
      const url = new URL('http://localhost/kontak?solusi=plts-on-grid');
      const result: any = await load({
        url,
        parent: () => Promise.resolve({ settings: DEFAULT_SITE_SETTINGS })
      } as any);

      expect(result.prefill.solution_slug).toBe('plts-on-grid');
      expect(result.prefill.subject).toContain('Konsultasi Rekayasa: Plts On Grid');
    });
  });

  describe('default action', () => {
    it('returns 422 with per-field errors when required fields are missing', async () => {
      const formData = new FormData();
      // empty form

      const request = new Request('http://localhost/kontak', {
        method: 'POST',
        body: formData
      });

      const response: any = await actions.default({ request, fetch: vi.fn() } as any);

      expect(response.status).toBe(422);
      expect(response.data.errors.full_name).toBeDefined();
      expect(response.data.errors.email).toBeDefined();
      expect(response.data.errors.subject).toBeDefined();
      expect(response.data.errors.message_content).toBeDefined();
      expect(response.data.errors.consent).toBeDefined();
    });

    it('returns 422 when email format is invalid', async () => {
      const formData = new FormData();
      formData.set('full_name', 'Budi Santoso');
      formData.set('email', 'not-an-email');
      formData.set('subject', 'Tanya PJU');
      formData.set('message_content', 'Pesan spesifikasi kebutuhan PJU minimal 10 karakter.');
      formData.set('consent', 'on');

      const request = new Request('http://localhost/kontak', {
        method: 'POST',
        body: formData
      });

      const response: any = await actions.default({ request, fetch: vi.fn() } as any);

      expect(response.status).toBe(422);
      expect(response.data.errors.email[0]).toBe('Format alamat email tidak valid.');
    });

    it('triggers honeypot and returns silent success when website_url is filled', async () => {
      const formData = new FormData();
      formData.set('website_url', 'http://spam-bot.com');
      formData.set('full_name', 'Spam Bot');

      const request = new Request('http://localhost/kontak', {
        method: 'POST',
        body: formData
      });

      const result: any = await actions.default({ request, fetch: vi.fn() } as any);

      expect(result.success).toBe(true);
      expect(api.submitInquiry).not.toHaveBeenCalled();
    });

    it('submits valid data to api.submitInquiry and returns success', async () => {
      const formData = new FormData();
      formData.set('full_name', 'Budi Santoso');
      formData.set('email', 'budi@ptbudi.co.id');
      formData.set('phone_whatsapp', '+628123456789');
      formData.set('company_organization', 'PT Budi Sejahtera');
      formData.set('subject', 'Pengadaan 100 Unit PJU');
      formData.set('message_content', 'Kami membutuhkan penawaran pengadaan 100 unit PJU Helios.');
      formData.set('consent', 'on');

      vi.mocked(api.submitInquiry).mockResolvedValueOnce({
        success: true,
        message: 'Permohonan konsultasi Anda berhasil dikirimkan.',
        data: { inquiry_id: 123, received_at: '2026-11-25T14:00:00Z' }
      });

      const request = new Request('http://localhost/kontak', {
        method: 'POST',
        body: formData
      });

      const result: any = await actions.default({ request, fetch: vi.fn() } as any);

      expect(result.success).toBe(true);
      expect(api.submitInquiry).toHaveBeenCalled();
    });

    it('mirrors 429 rate limit error from backend', async () => {
      const formData = new FormData();
      formData.set('full_name', 'Budi Santoso');
      formData.set('email', 'budi@ptbudi.co.id');
      formData.set('subject', 'Pengadaan 100 Unit PJU');
      formData.set('message_content', 'Kami membutuhkan penawaran pengadaan 100 unit PJU Helios.');
      formData.set('consent', 'on');

      vi.mocked(api.submitInquiry).mockRejectedValueOnce(
        new ApiClientError('Rate limit exceeded', 429, 'RATE_LIMIT_EXCEEDED')
      );

      const request = new Request('http://localhost/kontak', {
        method: 'POST',
        body: formData
      });

      const response: any = await actions.default({ request, fetch: vi.fn() } as any);

      expect(response.status).toBe(429);
      expect(response.data.message).toContain('Terlalu banyak permohonan');
    });
  });

  describe('UI rendering', () => {
    it('renders form inputs, offices, and whatsapp link', () => {
      const { getByTestId, getByLabelText, getByText } = render(KontakPage, {
        props: {
          data: {
            settings: DEFAULT_SITE_SETTINGS,
            prefill: { product_slug: '', solution_slug: '', subject: '' }
          },
          form: null
        } as any
      });

      expect(getByTestId('inquiry-form')).toBeInTheDocument();
      expect(getByLabelText(/Nama Lengkap/i)).toBeInTheDocument();
      expect(getByLabelText(/Alamat Email/i)).toBeInTheDocument();
      expect(getByLabelText(/Rincian Kebutuhan/i)).toBeInTheDocument();
      expect(getByTestId('inquiry-submit-btn')).toBeInTheDocument();

      // Office cards
      expect(getByText('Kantor Utama Bogor')).toBeInTheDocument();
      expect(getByText('Kantor Perwakilan Bisnis Jakarta')).toBeInTheDocument();
      expect(getByTestId('whatsapp-direct-btn')).toBeInTheDocument();
    });

    it('displays success alert when form submission succeeds', () => {
      const { getByTestId, getByText } = render(KontakPage, {
        props: {
          data: {
            settings: DEFAULT_SITE_SETTINGS,
            prefill: { product_slug: '', solution_slug: '', subject: '' }
          },
          form: {
            success: true,
            message: 'Permohonan berhasil dikirim!'
          }
        } as any
      });

      expect(getByTestId('inquiry-success-alert')).toBeInTheDocument();
      expect(getByText('Permohonan berhasil dikirim!')).toBeInTheDocument();
    });

    it('displays error alert when form submission fails', () => {
      const { getByTestId, getByText } = render(KontakPage, {
        props: {
          data: {
            settings: DEFAULT_SITE_SETTINGS,
            prefill: { product_slug: '', solution_slug: '', subject: '' }
          },
          form: {
            success: false,
            message: 'Silakan periksa kembali isian formulir Anda.',
            errors: {
              full_name: ['Nama lengkap wajib diisi.']
            }
          }
        } as any
      });

      expect(getByTestId('inquiry-error-alert')).toBeInTheDocument();
      expect(getByText('Silakan periksa kembali isian formulir Anda.')).toBeInTheDocument();
      expect(getByText('Nama lengkap wajib diisi.')).toBeInTheDocument();
    });
  });
});
