import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/svelte';
import TentangKamiPage from './+page.svelte';
import { load } from './+page.server.ts';
import { api } from '$lib/server/api';
import { DEFAULT_SITE_SETTINGS } from '$lib/server/api';

vi.mock('$lib/server/api', async () => {
  const actual = await vi.importActual<typeof import('$lib/server/api')>('$lib/server/api');
  return {
    ...actual,
    api: {
      ...actual.api,
      getPage: vi.fn()
    }
  };
});

describe('/tentang-kami page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads page content from api.getPage', async () => {
    const mockPage = {
      id: 1,
      title: 'Tentang PT. Indogreen',
      slug: 'tentang-kami',
      content: '<p>Konten tentang kami resmi.</p>',
      seo_title: 'Profil EBT',
      seo_description: 'Deskripsi profil'
    };

    vi.mocked(api.getPage).mockResolvedValueOnce(mockPage);

    const result: any = await load({
      fetch: vi.fn(),
      parent: () => Promise.resolve({ settings: DEFAULT_SITE_SETTINGS })
    } as any);

    expect(result.page.title).toBe('Tentang PT. Indogreen');
    expect(result.settings.company_name).toBe(DEFAULT_SITE_SETTINGS.company_name);
  });

  it('renders 60/40 layout container and sidebar with office info', () => {
    const mockData = {
      page: {
        id: 1,
        title: 'Tentang PT. Indogreen Technology And Management',
        slug: 'tentang-kami',
        content:
          '<p>Perusahaan EBT terdepan di Indonesia dengan <a href="/kontak">link kontak</a>.</p>',
        seo_title: 'Tentang Kami',
        seo_description: 'Deskripsi'
      },
      settings: DEFAULT_SITE_SETTINGS
    };

    const { getByTestId, getByText } = render(TentangKamiPage, {
      props: {
        data: mockData as any
      }
    });

    expect(getByTestId('about-us-container')).toBeInTheDocument();
    expect(getByTestId('about-us-prose')).toBeInTheDocument();
    expect(getByTestId('about-us-sidebar')).toBeInTheDocument();
    expect(getByText('Tentang PT. Indogreen Technology And Management')).toBeInTheDocument();
    expect(getByText('Kantor Utama Bogor')).toBeInTheDocument();
    expect(getByText('Kantor Perwakilan Bisnis Jakarta')).toBeInTheDocument();
  });
});
