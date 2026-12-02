export interface RedirectMatch {
  status: 301 | 410;
  destination: string;
  reason: string;
}

/**
 * Pemetaan URL eksak (Single Source of Truth untuk pengalihan statis & produk/solusi lama).
 * Mengacu pada docs/06-content-migration.md Seksi 5 (48 aturan) + rute legacy tambahan.
 */
const EXACT_REDIRECTS: Record<string, { destination: string; reason: string }> = {
  // Normalisasi & legacy HTML
  '/about-us-one.html': { destination: '/tentang-kami', reason: 'Perbaikan broken link 404 lama' },
  '/contact-one.html': { destination: '/kontak', reason: 'Perbaikan broken link 404 lama' },
  '/about': { destination: '/tentang-kami', reason: 'Pengalihan variasi URL umum' },
  '/contact': { destination: '/kontak', reason: 'Pengalihan variasi URL umum' },
  '/product-list.html': { destination: '/produk', reason: 'Rute katalog legacy' },
  '/services-one.html': { destination: '/solusi', reason: 'Rute solusi legacy' },
  '/pencarian': { destination: '/cari', reason: 'Normalisasi rute pencarian' },

  // Produk kategori & detail lama
  '/produk/1': { destination: '/produk/pju-tenaga-surya', reason: 'Kategori PJU ke slug semantik' },
  '/produk/1/1': {
    destination: '/produk/pju-tenaga-surya/pju-two-in-one-helios-series',
    reason: 'Detail PJU Helios Two-in-One'
  },
  '/produk/1/2': {
    destination: '/produk/pju-tenaga-surya/pju-two-in-one-mars-series',
    reason: 'Detail PJU Mars Two-in-One'
  },
  '/produk/1/3': {
    destination: '/produk/pju-tenaga-surya/pju-two-in-one-jupiter-series',
    reason: 'Detail PJU Jupiter Two-in-One'
  },
  '/produk/1/4': {
    destination: '/produk/pju-tenaga-surya/pju-all-in-one-mars-series',
    reason: 'Detail PJU Mars All-in-One'
  },
  '/produk/2': { destination: '/produk/plts-residential', reason: 'Kategori PLTS Residensial' },
  '/produk/3': { destination: '/produk/solar-home-system', reason: 'Kategori Solar Home System' },
  '/produk/4': {
    destination: '/produk/aksesoris-kelistrikan',
    reason: 'Kategori Aksesoris Kelistrikan'
  },

  // Solusi EBT lama
  '/solusi/0': { destination: '/produk/plts-residential', reason: 'Anomali link beranda lama' },
  '/solusi/1': { destination: '/solusi/plts-on-grid', reason: 'Detail solusi PLTS On-Grid' },
  '/solusi/2': {
    destination: '/solusi/plts-on-grid-hybrid',
    reason: 'Detail solusi PLTS On-Grid Hybrid'
  },
  '/solusi/3': { destination: '/solusi/plts-off-grid', reason: 'Detail solusi PLTS Off-Grid' },
  '/solusi/4': {
    destination: '/solusi/plts-off-grid-hybrid',
    reason: 'Detail solusi PLTS Off-Grid Hybrid'
  },
  '/solusi/5': {
    destination: '/solusi/backup-power-ups',
    reason: 'Detail solusi Backup Power / UPS'
  }
};

/**
 * Prefix direktori aset rusak yang dinonaktifkan permanen (410 Gone).
 */
const GONE_PATHS = new Set(['/img/produk', '/img/produk/', '/img/solusi', '/img/solusi/']);

/**
 * Mencari aturan pengalihan 301 atau 410 Gone untuk pathname yang diberikan.
 * Melakukan normalisasi decodeURIComponent, trailing slash, serta pencegahan redirect loop.
 */
export function findRedirect(rawPathname: string): RedirectMatch | null {
  if (!rawPathname || rawPathname === '/') {
    return null;
  }

  // 1. Cek 410 Gone untuk direktori aset rusak
  if (GONE_PATHS.has(rawPathname)) {
    return {
      status: 410,
      destination: '',
      reason: 'Direktori aset lama dinonaktifkan permanen (410 Gone)'
    };
  }

  let decodedPathname: string;
  try {
    decodedPathname = decodeURIComponent(rawPathname);
  } catch {
    decodedPathname = rawPathname;
  }

  // Normalisasi trailing slash (kecuali root '/')
  const normalized =
    decodedPathname.length > 1 && decodedPathname.endsWith('/')
      ? decodedPathname.slice(0, -1)
      : decodedPathname;

  // 2. Normalisasi trailing slash untuk /produk/ dan /solusi/
  if (rawPathname === '/produk/' || rawPathname === '/solusi/') {
    const dest = rawPathname.slice(0, -1);
    return guardAntiLoop(rawPathname, {
      status: 301,
      destination: dest,
      reason: 'Normalisasi trailing slash'
    });
  }

  // 3. Cek pemetaan eksak
  const exact = EXACT_REDIRECTS[normalized];
  if (exact) {
    return guardAntiLoop(rawPathname, {
      status: 301,
      destination: exact.destination,
      reason: exact.reason
    });
  }

  // 4. Sub-path broken links relatif (/*/about-us-one.html, /*/contact-one.html)
  if (normalized.endsWith('/about-us-one.html')) {
    return guardAntiLoop(rawPathname, {
      status: 301,
      destination: '/tentang-kami',
      reason: 'Tautan relatif rusak sub-direktori'
    });
  }
  if (normalized.endsWith('/contact-one.html')) {
    return guardAntiLoop(rawPathname, {
      status: 301,
      destination: '/kontak',
      reason: 'Tautan relatif rusak sub-direktori'
    });
  }

  // 5. Pola kategori & slot dummy produk (/produk/1/5..9, /produk/2/*, /produk/3/*, /produk/4/*, /produk/5..9)
  if (/^\/produk\/1\/[5-9](\/.*)?$/.test(normalized)) {
    return guardAntiLoop(rawPathname, {
      status: 301,
      destination: '/produk/pju-tenaga-surya',
      reason: 'Slot dummy produk PJU lama dialihkan ke kategori PJU'
    });
  }
  if (/^\/produk\/2\/.+$/.test(normalized)) {
    return guardAntiLoop(rawPathname, {
      status: 301,
      destination: '/produk/plts-residential',
      reason: 'Sub-halaman numerik PLTS Residensial'
    });
  }
  if (/^\/produk\/3\/.+$/.test(normalized)) {
    return guardAntiLoop(rawPathname, {
      status: 301,
      destination: '/produk/solar-home-system',
      reason: 'Sub-halaman numerik Solar Home System'
    });
  }
  if (/^\/produk\/4\/.+$/.test(normalized)) {
    return guardAntiLoop(rawPathname, {
      status: 301,
      destination: '/produk/aksesoris-kelistrikan',
      reason: 'Sub-halaman numerik Aksesoris Kelistrikan'
    });
  }
  if (/^\/produk\/[5-9](\/.*)?$/.test(normalized)) {
    return guardAntiLoop(rawPathname, {
      status: 301,
      destination: '/produk',
      reason: 'Kategori dummy di luar batas dialihkan ke katalog produk'
    });
  }

  // 6. Pola solusi EBT lama berspasi atau slot dummy (/solusi/1/PLTS*, /solusi/6..9)
  const solusiSubMatch = normalized.match(/^\/solusi\/([1-5])\/.+$/);
  if (solusiSubMatch) {
    const map: Record<string, string> = {
      '1': '/solusi/plts-on-grid',
      '2': '/solusi/plts-on-grid-hybrid',
      '3': '/solusi/plts-off-grid',
      '4': '/solusi/plts-off-grid-hybrid',
      '5': '/solusi/backup-power-ups'
    };
    const dest = map[solusiSubMatch[1]];
    if (dest) {
      return guardAntiLoop(rawPathname, {
        status: 301,
        destination: dest,
        reason: 'Pengalihan anomali URL solusi lama ke slug semantik'
      });
    }
  }

  if (/^\/solusi\/[6-9](\/.*)?$/.test(normalized)) {
    return guardAntiLoop(rawPathname, {
      status: 301,
      destination: '/solusi',
      reason: 'Slot dummy solusi lama dialihkan ke katalog solusi'
    });
  }

  return null;
}

/**
 * Mencegah redirect loop dengan memastikan destination tidak sama dengan source pathname.
 */
function guardAntiLoop(sourcePathname: string, match: RedirectMatch): RedirectMatch | null {
  if (match.destination === sourcePathname) {
    return null;
  }
  return match;
}
