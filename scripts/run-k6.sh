#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
TEST_TYPE="${1:-}"
BASE_URL="${BASE_URL:-http://127.0.0.1:8000}"

if ! command -v k6 >/dev/null 2>&1; then
  echo "Error: k6 tidak ditemukan di PATH. Pastikan k6 sudah terpasang."
  exit 1
fi

case "${TEST_TYPE}" in
  smoke)
    TEST_FILE="${PROJECT_DIR}/tests/k6/smoke-test.js"
    LABEL="Smoke Test (1 VU, 1 iterasi / 32 endpoint)"
    ;;
  load)
    TEST_FILE="${PROJECT_DIR}/tests/k6/load-test.js"
    LABEL="Load Test (naik sampai 25 VU, durasi 2 menit)"
    ;;
  stress)
    TEST_FILE="${PROJECT_DIR}/tests/k6/stress-test.js"
    LABEL="Stress Test (naik sampai 75 VU, durasi 3 menit 30 detik)"
    ;;
  spike)
    TEST_FILE="${PROJECT_DIR}/tests/k6/spike-test.js"
    LABEL="Spike Test (lonjakan 5 -> 100 VU, durasi 1 menit 20 detik)"
    ;;
  soak)
    TEST_FILE="${PROJECT_DIR}/tests/k6/soak-test.js"
    LABEL="Soak Test (stabil 20 VU, durasi 12 menit)"
    ;;
  *)
    echo "Penggunaan: bash scripts/run-k6.sh [smoke|load|stress|spike|soak]"
    echo "Opsional  : BASE_URL=http://127.0.0.1:8000 bash scripts/run-k6.sh load"
    exit 1
    ;;
esac

echo "================================================================"
echo "  KantinKu Performance Test (k6)"
echo "  Skenario : ${LABEL}"
echo "  Target   : ${BASE_URL}"
echo "  Skrip    : ${TEST_FILE}"
echo "================================================================"

exec k6 run -e "BASE_URL=${BASE_URL}" "${TEST_FILE}"
