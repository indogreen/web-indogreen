import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => {
  const q = url.searchParams.get('q');
  redirect(301, q ? `/cari?q=${encodeURIComponent(q)}` : '/cari');
};
