import http from 'k6/http';
import { check, sleep } from 'k6';
import exec from 'k6/execution';

export const BASE_URL = (__ENV.BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

/**
 * Daftar seluruh tampilan KantinKu (sesuai folder ss tampilan kantinku)
 * dan endpoint REST API v1 (sesuai branch feature/audit-rest-api-mysql).
 * Semua pengujian hanya menggunakan request GET (read-only / aman,
 * tidak membuat pesanan, akun, pembayaran, sengketa, atau log baru).
 */
export const ENDPOINTS = [
  // Publik & Autentikasi (HTML)
  { name: 'Landing Page', path: '/', type: 'html', group: 'public' },
  { name: 'Login', path: '/login', type: 'html', group: 'auth' },
  { name: 'Register', path: '/register', type: 'html', group: 'auth' },

  // Pembeli / Buyer (HTML)
  { name: 'Buyer - Beranda', path: '/buyer', type: 'html', group: 'buyer' },
  { name: 'Buyer - Daftar Kantin', path: '/buyer/canteens', type: 'html', group: 'buyer' },
  { name: 'Buyer - Detail Warung Bu Siti', path: '/buyer/canteens/s1', type: 'html', group: 'buyer' },
  { name: 'Buyer - Katalog Menu Kantin', path: '/buyer/menu', type: 'html', group: 'buyer' },
  { name: 'Buyer - Keranjang Belanja', path: '/buyer/cart', type: 'html', group: 'buyer' },
  { name: 'Buyer - Riwayat Pesanan', path: '/buyer/orders', type: 'html', group: 'buyer' },
  { name: 'Buyer - Sengketa & Bantuan', path: '/buyer/disputes', type: 'html', group: 'buyer' },
  { name: 'Buyer - Profil Saya', path: '/buyer/profile', type: 'html', group: 'buyer' },

  // Penjual / Seller (HTML)
  { name: 'Seller - Dashboard', path: '/seller', type: 'html', group: 'seller' },
  { name: 'Seller - Warung & Menu', path: '/seller/shop', type: 'html', group: 'seller' },
  { name: 'Seller - Verifikasi Pembayaran', path: '/seller/payments', type: 'html', group: 'seller' },
  { name: 'Seller - Profil Penjual', path: '/seller/profile', type: 'html', group: 'seller' },

  // Driver / Kurir (HTML)
  { name: 'Driver - Dashboard', path: '/driver', type: 'html', group: 'driver' },
  { name: 'Driver - Tugas Pengantaran', path: '/driver/deliveries?tab=ongoing', type: 'html', group: 'driver' },
  { name: 'Driver - Riwayat Selesai', path: '/driver/deliveries?tab=done', type: 'html', group: 'driver' },
  { name: 'Driver - Profil Driver', path: '/driver/profile', type: 'html', group: 'driver' },

  // Admin (HTML)
  { name: 'Admin - Dashboard', path: '/admin', type: 'html', group: 'admin' },
  { name: 'Admin - Persetujuan Penjual', path: '/admin/sellers', type: 'html', group: 'admin' },
  { name: 'Admin - Persetujuan Warung', path: '/admin/shops', type: 'html', group: 'admin' },
  { name: 'Admin - Manajemen Pengguna', path: '/admin/users', type: 'html', group: 'admin' },
  { name: 'Admin - Laporan Kantin Digital', path: '/admin/reports', type: 'html', group: 'admin' },
  { name: 'Admin - Sengketa Transaksi', path: '/admin/disputes', type: 'html', group: 'admin' },
  { name: 'Admin - Log Aktivitas & Audit', path: '/admin/logs', type: 'html', group: 'admin' },
  { name: 'Admin - Profil Administrator', path: '/admin/profile', type: 'html', group: 'admin' },

  // REST API v1 Read-Only (JSON - branch feature/audit-rest-api-mysql)
  { name: 'API v1 - Daftar Kantin', path: '/api/v1/canteens', type: 'json', group: 'api' },
  { name: 'API v1 - Detail Warung s1', path: '/api/v1/canteens/s1', type: 'json', group: 'api' },
  { name: 'API v1 - Katalog Menu', path: '/api/v1/menus', type: 'json', group: 'api' },
  { name: 'API v1 - Detail Pesanan ORD-1001', path: '/api/v1/orders/ORD-1001', type: 'json', group: 'api' },
  { name: 'API v1 - Ringkasan Keranjang', path: '/api/v1/cart', type: 'json', group: 'api' },
];

function getContentType(res) {
  return (res.headers['Content-Type'] || res.headers['content-type'] || '').toLowerCase();
}

function isValidJsonSuccess(res) {
  try {
    return res.json('status') === 'success';
  } catch (_) {
    return false;
  }
}

export function hitEndpoint(endpoint) {
  const url = `${BASE_URL}${endpoint.path}`;
  const params = {
    tags: {
      page: endpoint.name,
      group: endpoint.group,
      response_type: endpoint.type,
    },
    headers: {
      Accept: endpoint.type === 'json' ? 'application/json' : 'text/html,application/xhtml+xml',
    },
  };

  const res = http.get(url, params);

  if (endpoint.type === 'json') {
    check(res, {
      'HTTP status 200': (r) => r.status === 200,
      'Respons berupa JSON valid': (r) =>
        getContentType(r).includes('application/json') && isValidJsonSuccess(r),
    });
  } else {
    check(res, {
      'HTTP status 200': (r) => r.status === 200,
      'Respons berupa HTML valid': (r) =>
        getContentType(r).includes('text/html') &&
        typeof r.body === 'string' &&
        r.body.toLowerCase().includes('<html'),
    });
  }

  return res;
}

/**
 * Mengakses satu endpoint secara bergantian (round-robin) di setiap iterasi VU.
 * Dipakai oleh load, stress, spike, dan soak test.
 */
export function visitNextPage(pauseSeconds = 1) {
  const index = exec.scenario.iterationInTest % ENDPOINTS.length;
  hitEndpoint(ENDPOINTS[index]);
  sleep(pauseSeconds);
}

/**
 * Mengakses seluruh endpoint secara berurutan dalam satu iterasi.
 * Dipakai oleh smoke test untuk memverifikasi semua halaman dan API aktif.
 */
export function visitAllPages() {
  for (const endpoint of ENDPOINTS) {
    hitEndpoint(endpoint);
  }
}
