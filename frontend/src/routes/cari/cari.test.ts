import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/svelte';
import CariPage from './+page.svelte';
import { load as cariLoad } from './+page.server.ts';
import { load as pencarianLoad } from '../pencarian/+page.server.ts';
import { api } from '$lib/server/api';

vi.mock('$lib/server/api', async () => {
  const actual = await vi.importActual<typeof import('$lib/server/api')>('$lib/server/api');
  return {
    ...actual,
    api: {
      ...actual.api,
      search: vi.fn()
    }
  };
});

describe('/cari page & search', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads search results when q parameter is provided', async () => {
    const mockResults = {
      products: [
        {
          id: 1,
          name: 'PJU Two-In-One Helios Series',
          slug: 'pju-two-in-one-helios-series',
          category_slug: 'pju-tenaga-surya',
          category_name: 'PJU Tenaga Surya',
          short_description: 'Lampu PJU hemat daya'
        }
      ],
      solutions: [
        {
          id: 1,
          name: 'PLTS On-Grid System',
          slug: 'plts-on-grid',
          system_type: 'On-Grid',
          summary: 'Sistem PLTS tersambung PLN'
        }
      ],
      categories: []
    };

    vi.mocked(api.search).mockResolvedValueOnce(mockResults);

    const url = new URL('http://localhost/cari?q=Helios');
    const result: any = await cariLoad({ url, fetch: vi.fn() } as any);

    expect(result.query).toBe('Helios');
    expect(result.results.products).toHaveLength(1);
    expect(result.results.solutions).toHaveLength(1);
    expect(api.search).toHaveBeenCalledWith('Helios', expect.any(Function));
  });

  it('returns empty results when q is blank', async () => {
    const url = new URL('http://localhost/cari');
    const result: any = await cariLoad({ url, fetch: vi.fn() } as any);

    expect(result.query).toBe('');
    expect(result.results.products).toHaveLength(0);
    expect(api.search).not.toHaveBeenCalled();
  });

  it('redirects /pencarian to /cari with 301', async () => {
    const url = new URL('http://localhost/pencarian?q=Helios');
    try {
      await pencarianLoad({ url } as any);
      expect.fail('Should have thrown redirect');
    } catch (err: any) {
      expect(err.status).toBe(301);
      expect(err.location).toBe('/cari?q=Helios');
    }
  });

  it('renders search results correctly in UI', () => {
    const mockData = {
      query: 'Helios',
      results: {
        products: [
          {
            id: 1,
            name: 'PJU Two-In-One Helios Series',
            slug: 'pju-two-in-one-helios-series',
            category_slug: 'pju-tenaga-surya',
            category_name: 'PJU Tenaga Surya',
            short_description: 'Lampu PJU hemat daya'
          }
        ],
        solutions: [
          {
            id: 1,
            name: 'PLTS On-Grid System',
            slug: 'plts-on-grid',
            summary: 'Sistem PLTS tersambung PLN'
          }
        ],
        categories: []
      }
    };

    const { getByTestId, getByText } = render(CariPage, {
      props: {
        data: mockData as any
      }
    });

    expect(getByTestId('search-results-container')).toBeInTheDocument();
    expect(getByText('PJU Two-In-One Helios Series')).toBeInTheDocument();
    expect(getByText('PLTS On-Grid System')).toBeInTheDocument();
  });

  it('renders empty state when query returns 0 results', () => {
    const mockData = {
      query: 'NonExistentProduct',
      results: {
        products: [],
        solutions: [],
        categories: []
      }
    };

    const { getByTestId, getByText } = render(CariPage, {
      props: {
        data: mockData as any
      }
    });

    expect(getByTestId('search-empty-state')).toBeInTheDocument();
    expect(getByText('Tidak Ada Hasil Ditemukan')).toBeInTheDocument();
  });
});
