import { findRedirect } from '../src/lib/redirects.ts';

/**
 * Daftar 48 skenario URL dari docs/06-content-migration.md Seksi 5.
 */
const PARITY_CASES = [
  { no: 1, source: '/', expectedStatus: 200, expectedTarget: '/' },
  { no: 2, source: '/produk', expectedStatus: 200, expectedTarget: '/produk' },
  { no: 3, source: '/produk/', expectedStatus: 301, expectedTarget: '/produk' },
  { no: 4, source: '/produk/1', expectedStatus: 301, expectedTarget: '/produk/pju-tenaga-surya' },
  { no: 5, source: '/produk/1/', expectedStatus: 301, expectedTarget: '/produk/pju-tenaga-surya' },
  {
    no: 6,
    source: '/produk/1/1',
    expectedStatus: 301,
    expectedTarget: '/produk/pju-tenaga-surya/pju-two-in-one-helios-series'
  },
  {
    no: 7,
    source: '/produk/1/1/',
    expectedStatus: 301,
    expectedTarget: '/produk/pju-tenaga-surya/pju-two-in-one-helios-series'
  },
  {
    no: 8,
    source: '/produk/1/2',
    expectedStatus: 301,
    expectedTarget: '/produk/pju-tenaga-surya/pju-two-in-one-mars-series'
  },
  {
    no: 9,
    source: '/produk/1/2/',
    expectedStatus: 301,
    expectedTarget: '/produk/pju-tenaga-surya/pju-two-in-one-mars-series'
  },
  {
    no: 10,
    source: '/produk/1/3',
    expectedStatus: 301,
    expectedTarget: '/produk/pju-tenaga-surya/pju-two-in-one-jupiter-series'
  },
  {
    no: 11,
    source: '/produk/1/3/',
    expectedStatus: 301,
    expectedTarget: '/produk/pju-tenaga-surya/pju-two-in-one-jupiter-series'
  },
  {
    no: 12,
    source: '/produk/1/4',
    expectedStatus: 301,
    expectedTarget: '/produk/pju-tenaga-surya/pju-all-in-one-mars-series'
  },
  {
    no: 13,
    source: '/produk/1/4/',
    expectedStatus: 301,
    expectedTarget: '/produk/pju-tenaga-surya/pju-all-in-one-mars-series'
  },
  {
    no: 14,
    source: '/produk/1/5',
    expectedStatus: 301,
    expectedTarget: '/produk/pju-tenaga-surya'
  },
  { no: 15, source: '/produk/2', expectedStatus: 301, expectedTarget: '/produk/plts-residential' },
  {
    no: 16,
    source: '/produk/2/1',
    expectedStatus: 301,
    expectedTarget: '/produk/plts-residential'
  },
  { no: 17, source: '/produk/3', expectedStatus: 301, expectedTarget: '/produk/solar-home-system' },
  {
    no: 18,
    source: '/produk/3/1',
    expectedStatus: 301,
    expectedTarget: '/produk/solar-home-system'
  },
  {
    no: 19,
    source: '/produk/4',
    expectedStatus: 301,
    expectedTarget: '/produk/aksesoris-kelistrikan'
  },
  {
    no: 20,
    source: '/produk/4/1',
    expectedStatus: 301,
    expectedTarget: '/produk/aksesoris-kelistrikan'
  },
  { no: 21, source: '/produk/5', expectedStatus: 301, expectedTarget: '/produk' },
  { no: 22, source: '/solusi', expectedStatus: 200, expectedTarget: '/solusi' },
  { no: 23, source: '/solusi/', expectedStatus: 301, expectedTarget: '/solusi' },
  { no: 24, source: '/solusi/0/', expectedStatus: 301, expectedTarget: '/produk/plts-residential' },
  { no: 25, source: '/solusi/1', expectedStatus: 301, expectedTarget: '/solusi/plts-on-grid' },
  { no: 26, source: '/solusi/1/', expectedStatus: 301, expectedTarget: '/solusi/plts-on-grid' },
  {
    no: 27,
    source: '/solusi/1/PLTS%20ON-GRID',
    expectedStatus: 301,
    expectedTarget: '/solusi/plts-on-grid'
  },
  {
    no: 28,
    source: '/solusi/2',
    expectedStatus: 301,
    expectedTarget: '/solusi/plts-on-grid-hybrid'
  },
  {
    no: 29,
    source: '/solusi/2/',
    expectedStatus: 301,
    expectedTarget: '/solusi/plts-on-grid-hybrid'
  },
  {
    no: 30,
    source: '/solusi/2/PLTS%20ON-GRID%20HYBRID',
    expectedStatus: 301,
    expectedTarget: '/solusi/plts-on-grid-hybrid'
  },
  { no: 31, source: '/solusi/3', expectedStatus: 301, expectedTarget: '/solusi/plts-off-grid' },
  { no: 32, source: '/solusi/3/', expectedStatus: 301, expectedTarget: '/solusi/plts-off-grid' },
  {
    no: 33,
    source: '/solusi/3/PLTS%20OFF-GRID',
    expectedStatus: 301,
    expectedTarget: '/solusi/plts-off-grid'
  },
  {
    no: 34,
    source: '/solusi/4',
    expectedStatus: 301,
    expectedTarget: '/solusi/plts-off-grid-hybrid'
  },
  {
    no: 35,
    source: '/solusi/4/',
    expectedStatus: 301,
    expectedTarget: '/solusi/plts-off-grid-hybrid'
  },
  {
    no: 36,
    source: '/solusi/4/PLTS%20OFF-GRID%20HYBRID',
    expectedStatus: 301,
    expectedTarget: '/solusi/plts-off-grid-hybrid'
  },
  { no: 37, source: '/solusi/5', expectedStatus: 301, expectedTarget: '/solusi/backup-power-ups' },
  { no: 38, source: '/solusi/5/', expectedStatus: 301, expectedTarget: '/solusi/backup-power-ups' },
  {
    no: 39,
    source: '/solusi/5/Backup%20Power',
    expectedStatus: 301,
    expectedTarget: '/solusi/backup-power-ups'
  },
  { no: 40, source: '/solusi/6', expectedStatus: 301, expectedTarget: '/solusi' },
  { no: 41, source: '/about-us-one.html', expectedStatus: 301, expectedTarget: '/tentang-kami' },
  { no: 42, source: '/contact-one.html', expectedStatus: 301, expectedTarget: '/kontak' },
  { no: 43, source: '/about', expectedStatus: 301, expectedTarget: '/tentang-kami' },
  { no: 44, source: '/contact', expectedStatus: 301, expectedTarget: '/kontak' },
  {
    no: 45,
    source: '/produk/about-us-one.html',
    expectedStatus: 301,
    expectedTarget: '/tentang-kami'
  },
  { no: 46, source: '/solusi/contact-one.html', expectedStatus: 301, expectedTarget: '/kontak' },
  { no: 47, source: '/img/produk/', expectedStatus: 410, expectedTarget: '' },
  { no: 48, source: '/img/solusi/', expectedStatus: 410, expectedTarget: '' }
];

let passed = 0;
let failed = 0;

for (const item of PARITY_CASES) {
  const result = findRedirect(item.source);

  let actualStatus = 200;
  let actualTarget = item.source;
  let loopSafe = true;

  if (result) {
    actualStatus = result.status;
    actualTarget = result.destination;
    if (result.status === 301 && findRedirect(result.destination) !== null) {
      loopSafe = false;
    }
  }

  const ok =
    actualStatus === item.expectedStatus && actualTarget === item.expectedTarget && loopSafe;

  if (ok) {
    passed++;
  } else {
    failed++;
    console.error(
      `[FAIL] #${item.no} ${item.source} -> got ${actualStatus} (${actualTarget}), expected ${item.expectedStatus} (${item.expectedTarget}), loopSafe=${loopSafe}`
    );
  }
}

console.log(`Parity Check Summary: ${passed}/${PARITY_CASES.length} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
}
