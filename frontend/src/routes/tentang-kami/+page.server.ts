import type { PageServerLoad } from './$types';
import { api } from '$lib/server/api';
import type { CmsPage } from '$lib/types';

const FALLBACK_ABOUT_PAGE: CmsPage = {
  id: 1,
  title: 'Tentang PT. Indogreen Technology And Management',
  slug: 'tentang-kami',
  content: `
    <p class="lead"><strong>PT. INDOGREEN TECHNOLOGY AND MANAGEMENT</strong> adalah perusahaan berbadan hukum resmi yang bergerak dalam pembangunan dan pengembangan Energi Baru dan Terbarukan (EBT) di Indonesia. Kami mendedikasikan rekayasa teknologi tenaga surya terbaik untuk mendukung elektrifikasi nasional yang berkelanjutan dan andal.</p>
    <h2>Konsentrasi Rekayasa & Portofolio EBT</h2>
    <p>Fokus utama spesialisasi kami mencakup perancangan, integrasi perangkat keras, instalasi lapangan, serta pemeliharaan sistem tenaga surya terpadu:</p>
    <ul>
      <li><strong>Lampu Penerangan Jalan Umum (PJU) Tenaga Surya:</strong> Sistem mandiri Two-In-One (TIO) dan All-In-One (AIO) untuk jalan arteri, pedesaan, kawasan pertambangan, dan industri. Seri unggulan meliputi Helios, Jupiter, dan Mars.</li>
      <li><strong>Pembangkit Listrik Tenaga Surya (PLTS) Atap:</strong> Solusi On-Grid, Off-Grid, dan Hybrid untuk sektor residensial, gedung komersial, pabrik, dan institusi pemerintahan.</li>
      <li><strong>Solar Home System (SHS):</strong> Paket elektrifikasi mandiri modular untuk masyarakat di daerah 3T (Terdepan, Terluar, Tertinggal).</li>
      <li><strong>Aksesoris & Komponen Teruji:</strong> Inverter cerdas berstandar internasional, baterai lithium LiFePO4, serta modul surya Tier-1 efisiensi tinggi.</li>
    </ul>
    <h2>Visi & Misi Perusahaan</h2>
    <h3>Visi</h3>
    <p>Menjadi mitra pengembang solusi energi baru dan terbarukan terdepan di Indonesia yang terpercaya, inovatif, dan berstandar rekayasa mutu tinggi untuk mempercepat tercapainya target Net Zero Emission.</p>
    <h3>Misi</h3>
    <ol>
      <li>Menyediakan perangkat dan sistem energi terbarukan berkualitas tinggi yang berdaya tahan lama serta teruji di iklim tropis Indonesia.</li>
      <li>Memberikan layanan purna jual profesional, responsif, dan berkelanjutan untuk menjamin keandalan investasi energi klien jangka panjang.</li>
      <li>Mendorong kemandirian energi nasional melalui adopsi teknologi ramah lingkungan yang hemat biaya.</li>
    </ol>
    <h2>Komitmen Kualitas & Layanan Purna Jual</h2>
    <p>Setiap produk dan instalasi sistem kami didukung oleh jaminan purna jual komprehensif, ketersediaan suku cadang asli, dan teknisi lapangan berpengalaman. Untuk konsultasi spesifikasi teknis atau pengajuan penawaran tender proyek, silakan <a href="/kontak">hubungi tim sales engineering kami</a> atau kunjungi langsung kantor operasional kami.</p>
  `,
  seo_title: 'Profil Korporasi EBT | PT. Indogreen Technology And Management',
  seo_description:
    'Profil resmi PT. Indogreen Technology And Management, pengembang dan penyedia sistem Energi Baru dan Terbarukan (EBT) berkualitas tinggi di Indonesia.'
};

export const load: PageServerLoad = async ({ fetch, parent }) => {
  const { settings } = await parent();

  try {
    const page = await api.getPage('tentang-kami', fetch);
    return {
      page,
      settings
    };
  } catch {
    // Graceful fallback if backend is offline during development/SSR
    return {
      page: FALLBACK_ABOUT_PAGE,
      settings
    };
  }
};
