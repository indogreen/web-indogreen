import { describe, expect, it } from 'vitest';
import { findRedirect } from './redirects.js';

describe('findRedirect - 301 Redirect & 410 Gone Map (48 Legacy URLs)', () => {
  it('does not redirect root or canonical routes (no loops)', () => {
    expect(findRedirect('/')).toBeNull();
    expect(findRedirect('/produk')).toBeNull();
    expect(findRedirect('/solusi')).toBeNull();
    expect(findRedirect('/tentang-kami')).toBeNull();
    expect(findRedirect('/kontak')).toBeNull();
    expect(findRedirect('/produk/pju-tenaga-surya')).toBeNull();
    expect(findRedirect('/solusi/plts-on-grid')).toBeNull();
  });

  it('normalizes trailing slashes on catalog and solution roots', () => {
    expect(findRedirect('/produk/')).toMatchObject({ status: 301, destination: '/produk' });
    expect(findRedirect('/solusi/')).toMatchObject({ status: 301, destination: '/solusi' });
  });

  it('redirects all PJU product legacy numeric URLs', () => {
    const cases: Array<[string, string]> = [
      ['/produk/1', '/produk/pju-tenaga-surya'],
      ['/produk/1/', '/produk/pju-tenaga-surya'],
      ['/produk/1/1', '/produk/pju-tenaga-surya/pju-two-in-one-helios-series'],
      ['/produk/1/1/', '/produk/pju-tenaga-surya/pju-two-in-one-helios-series'],
      ['/produk/1/2', '/produk/pju-tenaga-surya/pju-two-in-one-mars-series'],
      ['/produk/1/2/', '/produk/pju-tenaga-surya/pju-two-in-one-mars-series'],
      ['/produk/1/3', '/produk/pju-tenaga-surya/pju-two-in-one-jupiter-series'],
      ['/produk/1/3/', '/produk/pju-tenaga-surya/pju-two-in-one-jupiter-series'],
      ['/produk/1/4', '/produk/pju-tenaga-surya/pju-all-in-one-mars-series'],
      ['/produk/1/4/', '/produk/pju-tenaga-surya/pju-all-in-one-mars-series'],
      ['/produk/1/5', '/produk/pju-tenaga-surya'],
      ['/produk/1/9', '/produk/pju-tenaga-surya']
    ];

    for (const [src, dest] of cases) {
      expect(findRedirect(src)).toMatchObject({ status: 301, destination: dest });
    }
  });

  it('redirects other product categories and out-of-bounds slots', () => {
    const cases: Array<[string, string]> = [
      ['/produk/2', '/produk/plts-residential'],
      ['/produk/2/1', '/produk/plts-residential'],
      ['/produk/3', '/produk/solar-home-system'],
      ['/produk/3/1', '/produk/solar-home-system'],
      ['/produk/4', '/produk/aksesoris-kelistrikan'],
      ['/produk/4/2', '/produk/aksesoris-kelistrikan'],
      ['/produk/5', '/produk'],
      ['/produk/9', '/produk']
    ];

    for (const [src, dest] of cases) {
      expect(findRedirect(src)).toMatchObject({ status: 301, destination: dest });
    }
  });

  it('redirects all solution URLs including raw and percent-encoded spaces', () => {
    const cases: Array<[string, string]> = [
      ['/solusi/0/', '/produk/plts-residential'],
      ['/solusi/1', '/solusi/plts-on-grid'],
      ['/solusi/1/', '/solusi/plts-on-grid'],
      ['/solusi/1/PLTS ON-GRID', '/solusi/plts-on-grid'],
      ['/solusi/1/PLTS%20ON-GRID', '/solusi/plts-on-grid'],
      ['/solusi/2', '/solusi/plts-on-grid-hybrid'],
      ['/solusi/2/', '/solusi/plts-on-grid-hybrid'],
      ['/solusi/2/PLTS%20ON-GRID%20HYBRID', '/solusi/plts-on-grid-hybrid'],
      ['/solusi/3', '/solusi/plts-off-grid'],
      ['/solusi/3/', '/solusi/plts-off-grid'],
      ['/solusi/3/PLTS%20OFF-GRID', '/solusi/plts-off-grid'],
      ['/solusi/4', '/solusi/plts-off-grid-hybrid'],
      ['/solusi/4/', '/solusi/plts-off-grid-hybrid'],
      ['/solusi/4/PLTS%20OFF-GRID%20HYBRID', '/solusi/plts-off-grid-hybrid'],
      ['/solusi/5', '/solusi/backup-power-ups'],
      ['/solusi/5/', '/solusi/backup-power-ups'],
      ['/solusi/5/BACKUP POWER', '/solusi/backup-power-ups'],
      ['/solusi/5/Backup%20Power', '/solusi/backup-power-ups'],
      ['/solusi/6', '/solusi'],
      ['/solusi/9', '/solusi']
    ];

    for (const [src, dest] of cases) {
      expect(findRedirect(src)).toMatchObject({ status: 301, destination: dest });
    }
  });

  it('redirects legacy static HTML pages and broken relative links', () => {
    expect(findRedirect('/about-us-one.html')).toMatchObject({
      status: 301,
      destination: '/tentang-kami'
    });
    expect(findRedirect('/contact-one.html')).toMatchObject({
      status: 301,
      destination: '/kontak'
    });
    expect(findRedirect('/about')).toMatchObject({ status: 301, destination: '/tentang-kami' });
    expect(findRedirect('/contact')).toMatchObject({ status: 301, destination: '/kontak' });
    expect(findRedirect('/produk/about-us-one.html')).toMatchObject({
      status: 301,
      destination: '/tentang-kami'
    });
    expect(findRedirect('/solusi/contact-one.html')).toMatchObject({
      status: 301,
      destination: '/kontak'
    });
    expect(findRedirect('/pencarian')).toMatchObject({ status: 301, destination: '/cari' });
  });

  it('returns 410 Gone for broken legacy asset directories', () => {
    expect(findRedirect('/img/produk/')).toMatchObject({ status: 410 });
    expect(findRedirect('/img/solusi/')).toMatchObject({ status: 410 });
  });

  it('prevents infinite redirect chains (target never triggers another redirect)', () => {
    const sampleSources = [
      '/produk/',
      '/produk/1',
      '/produk/1/1',
      '/produk/2/1',
      '/solusi/',
      '/solusi/0/',
      '/solusi/1/PLTS%20ON-GRID',
      '/solusi/5/Backup%20Power',
      '/about-us-one.html',
      '/contact-one.html'
    ];

    for (const src of sampleSources) {
      const first = findRedirect(src);
      expect(first).not.toBeNull();
      if (first && first.status === 301) {
        expect(findRedirect(first.destination)).toBeNull();
      }
    }
  });
});
