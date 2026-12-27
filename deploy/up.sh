#!/usr/bin/env bash
# BIAHS পুনর্মিলনী — নতুন VPS-এ এক-কমান্ডে চালু করার হেল্পার।
# ব্যবহার:  cd deploy && bash up.sh
set -e
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  echo "❌ deploy/.env নেই। আগে চালান:  cp .env.production.example .env  তারপর nano .env"
  exit 1
fi

# uploads/ is bind-mounted into the backend container, which runs as the
# non-root `node` user (uid 1000). Make sure that dir is writable, otherwise
# image uploads fail with EACCES.
mkdir -p ../backend/uploads && chown -R 1000:1000 ../backend/uploads 2>/dev/null || true
chmod -R 777 ../backend/uploads 2>/dev/null || true  # survive ownership resets from tar re-extracts

echo "==> ইমেজ বিল্ড হচ্ছে (backend + web)…"
docker compose build

echo "==> কন্টেইনার চালু হচ্ছে (mongo + backend + web)…"
docker compose up -d

echo "==> ১৫ সেকেন্ড অপেক্ষা…"
sleep 15
docker compose ps

echo ""
echo "✅ চালু হয়েছে। web → 127.0.0.1:14000 (সামনে Caddy/Nginx বসান)।"
echo "   প্রথমবার ডেমো অ্যাকাউন্ট তৈরি করতে:  docker compose exec backend npm run seed"
