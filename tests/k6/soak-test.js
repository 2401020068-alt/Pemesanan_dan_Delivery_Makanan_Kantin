import { visitNextPage } from './public-pages.js';

// Soak Test: beban stabil pada 20 VU, total durasi 12 menit
export const options = {
  stages: [
    { duration: '1m', target: 20 },
    { duration: '10m', target: 20 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    checks: ['rate>0.99'],
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1000'],
  },
};

export default function () {
  visitNextPage(1);
}
