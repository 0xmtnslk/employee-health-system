#!/bin/bash

echo "Veritabanı başlatılıyor..."

# Prisma Client'ı oluştur
echo "Prisma Client oluşturuluyor..."
npx prisma generate

# Veritabanını push et
echo "Veritabanı şeması uygulanıyor..."
npx prisma db push

# Admin kullanıcısını oluştur
echo "Admin kullanıcısı oluşturuluyor..."
npx prisma db seed

echo "Veritabanı başarıyla başlatıldı!"
