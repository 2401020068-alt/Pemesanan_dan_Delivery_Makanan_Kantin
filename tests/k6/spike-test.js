import { visitNextPage } from './public-pages.js';

// Spike Test: lonjakan mendadak dari 5 ke 100 VU, total durasi 1 menit 20 detik
export const options = {
  stages: [
    { duration: '15s', target: 5 },
    { duration: '10s', target: 100 },
    { duration: '30s', target: 100 },
    { duration: '15s', target: 5 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    checks: ['rate>0.95'],
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2500'],
  },
};

export default function () {
  visitNextPage(1);
}
