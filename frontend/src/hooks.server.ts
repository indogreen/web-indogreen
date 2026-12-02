import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { findRedirect } from '$lib/redirects.js';

export const handle: Handle = async ({ event, resolve }) => {
  const pathname = event.url.pathname;

  // 1. Pemeriksaan Peta Pengalihan 301 & 410 Gone (Single Source of Truth: $lib/redirects.ts)
  const redirect = findRedirect(pathname);
  if (redirect) {
    if (redirect.status === 410) {
      return new Response('410 Gone - Direktori aset lama telah dinonaktifkan.', {
        status: 410,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }

    const targetUrl = new URL(redirect.destination, event.url.origin).toString();
    return Response.redirect(targetUrl, 301);
  }

  // 2. Eksekusi request melalui SvelteKit
  const response = await resolve(event);

  // 3. Security Headers Dasar (sesuai docs/02-architecture.md)
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // 4. Cache Headers untuk Aset Statis
  if (pathname.startsWith('/_app/immutable/')) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (
    pathname.match(/\.(png|jpe?g|svg|webp|ico|woff2?|ttf)$/) ||
    pathname === '/indogreen.png' ||
    pathname === '/robots.txt'
  ) {
    response.headers.set('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=86400');
  }

  return response;
};

/**
 * Penanganan Error Terpusat (Centralized Server Error Handler)
 * Mencegah kebocoran stack trace teknis ke sisi publik
 */
export const handleError: HandleServerError = ({ error, event }) => {
  console.error(`[Server Error] Path: ${event.url.pathname}`, error);

  return {
    message: 'Terjadi gangguan internal pada server.'
  };
};
