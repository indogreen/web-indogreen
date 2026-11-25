import { describe, it, expect, vi, beforeEach } from 'vitest';
import { load } from './+page.server.ts';
import { api, ApiClientError } from '$lib/server/api';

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

describe('/kebijakan-privasi page loader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('throws 404 when page is not found in CMS', async () => {
    vi.mocked(api.getPage).mockRejectedValueOnce(
      new ApiClientError('Page not found', 404, 'RESOURCE_NOT_FOUND')
    );

    await expect(load({ fetch: vi.fn() } as any)).rejects.toMatchObject({
      status: 404
    });
  });

  it('throws 404 when page content is empty', async () => {
    vi.mocked(api.getPage).mockResolvedValueOnce({
      id: 2,
      title: 'Kebijakan Privasi',
      slug: 'kebijakan-privasi',
      content: '   '
    });

    await expect(load({ fetch: vi.fn() } as any)).rejects.toMatchObject({
      status: 404
    });
  });

  it('returns page data when published in CMS', async () => {
    const mockPage = {
      id: 2,
      title: 'Kebijakan Privasi Resmi',
      slug: 'kebijakan-privasi',
      content: '<p>Teks kebijakan privasi lengkap.</p>'
    };

    vi.mocked(api.getPage).mockResolvedValueOnce(mockPage);

    const result: any = await load({ fetch: vi.fn() } as any);
    expect(result.page.title).toBe('Kebijakan Privasi Resmi');
  });
});
