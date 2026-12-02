import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { api, ApiClientError } from '$lib/server/api';

export const load: PageServerLoad = async ({ fetch }) => {
  try {
    const page = await api.getPage('kebijakan-privasi', fetch);
    if (!page || !page.content || page.content.trim() === '') {
      error(404, 'Halaman Kebijakan Privasi belum dipublikasikan oleh pihak legal.');
    }
    return { page };
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'status' in err && err.status === 404) {
      error(404, 'Halaman Kebijakan Privasi belum dipublikasikan oleh pihak legal.');
    }
    if (err instanceof ApiClientError && err.status === 404) {
      error(404, 'Halaman Kebijakan Privasi belum dipublikasikan oleh pihak legal.');
    }
    error(404, 'Halaman Kebijakan Privasi belum dipublikasikan oleh pihak legal.');
  }
};
