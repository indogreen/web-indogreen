import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { api, ApiClientError } from '$lib/server/api';

export const GET: RequestHandler = async ({ url, fetch }) => {
  const query = (url.searchParams.get('q') || '').trim();

  if (!query) {
    return json({
      products: [],
      solutions: [],
      categories: []
    });
  }

  try {
    const results = await api.search(query, fetch);
    return json(results);
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      return json(
        { message: err.message, products: [], solutions: [], categories: [] },
        { status: err.status }
      );
    }
    return json(
      { message: 'Gagal mengambil data pencarian.', products: [], solutions: [], categories: [] },
      { status: 500 }
    );
  }
};
