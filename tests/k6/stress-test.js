import { visitNextPage } from './public-pages.js';

// Stress Test: naik sampai 75 VU, total durasi 3 menit 30 detik
export const options = {
  stages: [
    { duration: '30s', target: 25 },
    { duration: '45s', target: 50 },
    { duration: '45s', target: 75 },
    { duration: '1m', target: 75 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    checks: ['rate>0.95'],
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function () {
  visitNextPage(1);
}
