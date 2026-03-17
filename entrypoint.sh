#!/bin/sh
set -e

echo "========================================"
echo "  Psikososyal Risk Analizi Sistemi"
echo "========================================"

# 1 — Veritabanı şeması (retry ile)
echo "[1/3] Veritabanı şeması uygulanıyor..."
RETRIES=0
until ./node_modules/.bin/prisma db push --skip-generate 2>&1; do
  RETRIES=$((RETRIES + 1))
  if [ "$RETRIES" -ge 15 ]; then
    echo "HATA: Veritabanına 15 denemede bağlanılamadı. Çıkılıyor."
    exit 1
  fi
  echo "  Veritabanı hazır değil, 3 saniye bekleniyor... ($RETRIES/15)"
  sleep 3
done
echo "      Şema hazır."

# 2 — Seed (admin kullanıcısı)
echo "[2/3] Admin kullanıcısı kontrol ediliyor..."
node prisma/seed.mjs
echo "      Seed tamam."

# 3 — Uygulama
echo "[3/3] Uygulama başlatılıyor (port ${PORT:-3000})..."
exec ./node_modules/.bin/next start -p "${PORT:-3000}" -H "0.0.0.0"
