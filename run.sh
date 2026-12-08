#!/usr/bin/env bash
# Mac / Linux launcher.  Run with:  bash run.sh
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Download it from https://nodejs.org (LTS), then run again."
  exit 1
fi

[ -d node_modules ] || npm install
npx playwright install chromium firefox webkit

while true; do
  echo ""
  echo "=============================================="
  echo "   Playwright Automation - choose what to run"
  echo "=============================================="
  echo " 1. Run ALL main tests (UI + API, fast)"
  echo " 2. WATCH the browser while tests run (headed)"
  echo " 3. Interactive UI Mode"
  echo " 4. Smoke tests only"
  echo " 5. API tests only"
  echo " 6. Cross-browser (Chrome + Firefox + Safari)"
  echo " 7. Open last HTML report"
  echo " 0. Exit"
  read -rp " Your choice: " choice
  case $choice in
    1) npm test; npm run report ;;
    2) npm run test:headed; npm run report ;;
    3) npm run test:ui ;;
    4) npm run test:smoke; npm run report ;;
    5) npm run test:api; npm run report ;;
    6) npm run test:cross-browser; npm run report ;;
    7) npm run report ;;
    0) exit 0 ;;
  esac
done
