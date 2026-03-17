#!/bin/sh
set -e

echo "========================================"
echo "  Psikososyal Risk Analizi Sistemi"
echo "========================================"

echo "[1/3] Veritabanı şeması uygulanıyor..."
./node_modules/.bin/prisma db push --skip-generate
echo "      OK"

echo "[2/3] Veritabanı seed ediliyor (admin kullanıcısı)..."
node prisma/seed.mjs
echo "      OK"

echo "[3/3] Uygulama başlatılıyor (port ${PORT})..."
exec ./node_modules/.bin/next start -p "${PORT}" -H "0.0.0.0"
