import type { PageServerLoad } from './$types';
import { api } from '$lib/server/api';
import type { SearchResults } from '$lib/types';

export const load: PageServerLoad = async ({ url, fetch }) => {
  const query = (url.searchParams.get('q') || '').trim();

  if (!query) {
    return {
      query: '',
      results: {
        products: [],
        solutions: [],
        categories: []
      } as unknown as SearchResults
    };
  }

  try {
    const results = await api.search(query, fetch);
    return {
      query,
      results
    };
  } catch {
    return {
      query,
      results: {
        products: [],
        solutions: [],
        categories: []
      } as unknown as SearchResults
    };
  }
};
