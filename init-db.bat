@echo off
echo Veritabani baslatiliyor...

REM Prisma Client'i olustur
echo Prisma Client olusturuluyor...
npx prisma generate

REM Veritabanini push et
echo Veritabani semasi uygulanuyor...
npx prisma db push

REM Admin kullanicisini olustur
echo Admin kullanicisi olusturuluyor...
npx prisma db seed

echo Veritabani basariyla baslatildi!
pause
