# Çalışan Sağlık ve Bilgi Yönetim Sistemi - Kurulum Talimatları

## Gereksinimler

- Docker ve Docker Compose (önerilen)
- VEYA Node.js (v18 veya üzeri)
- PostgreSQL veritabanı (Docker kullanmıyorsanız)
- npm veya yarn paket yöneticisi

---

## Docker ile Kurulum (Önerilen)

### 1. Docker Konteynerlerini Başlatın

```bash
docker-compose up -d
```

Bu komut:
- PostgreSQL veritabanını başlatır
- Uygulamayı build eder ve başlatır
- Veritabanı şemasını uygular
- Admin kullanıcısını oluşturur

### 2. Uygulamaya Erişin

Tarayıcınızda `http://localhost:3000` adresine gidin

### 3. Docker Konteynerlerini Durdurun

```bash
docker-compose down
```

### 4. Veritabanını Sıfırlamak İsterseniz

```bash
docker-compose down -v
docker-compose up -d
```

---

## Yerel Kurulum (Docker olmadan)

### 1. Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. Çevre Değişkenlerini Ayarlayın

`.env` dosyasını oluşturun veya düzenleyin:

```env
DATABASE_URL="postgresql://kullanici:parola@localhost:5432/veritabani_adi"
```

### 3. Veritabanı Şemasını Oluşturun

**Windows için:**
```bash
init-db.bat
```

**Linux/Mac için:**
```bash
chmod +x init-db.sh
./init-db.sh
```

VEYA manuel olarak:
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 4. Uygulamayı Başlatın

Geliştirme modunda:
```bash
npm run dev
```

Üretim modunda:
```bash
npm run build
npm start
```

## Kullanım

### Giriş Yapma

1. Tarayıcınızda `http://localhost:3000` adresine gidin
2. Giriş ekranında kullanıcı adı ve şifrenizi girin
3. "Giriş Yap" butonuna tıklayın

### Admin İşlemleri

Admin kullanıcı olarak giriş yaptıktan sonra şu özelliklere erişebilirsiniz:

1. **Dashboard:** Tüm çalışanların istatistiklerini görüntüleyin
2. **Çalışanlar:** Çalışan listesini görüntüleyin ve Yönetici/Psikolog Bilgileri bölümünü doldurun
3. **Kullanıcılar:** Kullanıcıların rollerini yönetin (Çalışan, Psikolog, Yönetici)
4. **CSV Yükle:** CSV formatında kullanıcıları sisteme yükleyin

### CSV Kullanıcı Yükleme

CSV dosyası şu formatta olmalıdır:

```csv
Adı Soyadı,Birim,Kullanıcı Adı
Ahmet Yılmaz,İnsan Kaynakları,ahmet.yilmaz
Ayşe Demir,Finans,ayse.demir
Mehmet Kaya,Üretim,mehmet.kaya
```

**Not:** CSV şablonunu "CSV Yükle" sekmesinden indirebilirsiniz.

Yüklenen kullanıcılar için varsayılan şifre: `kullanıcıadi123`

### Çalışan İşlemleri

Çalışan olarak giriş yaptığınızda:

1. **Form:** Kişisel bilgilerinizi doldurun
2. **Dashboard:** İstatistikleri görüntüleyin (sadece okuma yetkisi)

### Psikolog İşlemleri

Psikolog olarak giriş yaptığınızda:

1. **Form:** Kişisel bilgilerinizi doldurun
2. **Dashboard:** İstatistikleri görüntüleyin
3. **Çalışanlar:** Çalışan listesini görüntüleyin ve Yönetici/Psikolog Bilgileri bölümünü doldurun

## Roller ve Yetkiler

### Admin (Yönetici)
- Dashboard'u görüntüleme
- Çalışan listesini görüntüleme
- Çalışanların Yönetici/Psikolog Bilgileri bölümünü doldurma
- Kullanıcı rollerini yönetme
- CSV ile kullanıcı yükleme

### Manager (Psikolog)
- Dashboard'u görüntüleme
- Çalışan listesini görüntüleme
- Çalışanların Yönetici/Psikolog Bilgileri bölümünü doldurma

### Employee (Çalışan)
- Dashboard'u görüntüleme
- Sadece kendi kişisel bilgilerini doldurma
- Yönetici/Psikolog Bilgileri bölümünü görüntüleme yetkisi yok

## Veritabanı Yapısı

### User Modeli
- `id`: Benzersiz tanımlayıcı
- `username`: Kullanıcı adı (benzersiz)
- `password`: Şifre (hashlenmiş)
- `fullName`: Ad Soyad
- `role`: Rol (admin, manager, employee)
- `createdAt`: Oluşturma tarihi
- `updatedAt`: Güncelleme tarihi

### Employee Modeli
- `id`: Benzersiz tanımlayıcı
- `userId`: İlişkili kullanıcı ID'si (opsiyonel)
- Kişisel bilgiler (ad, yaş, cinsiyet, adres, vb.)
- Acil durum bilgileri
- Yönetici/Psikolog tarafından doldurulan bilgiler
- `employeeSectionComplete`: Çalışan bölümü tamamlandı mı?
- `adminSectionComplete`: Yönetici bölümü tamamlandı mı?

## Sorun Giderme

Detaylı sorun giderme kılavuzu için [`DOCKER_TROUBLESHOOTING.md`](DOCKER_TROUBLESHOOTING.md) dosyasına bakın.

### Hızlı Çözümler

#### Docker Build Hatası
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

#### Docker Sıfırlama
```bash
docker-compose down -v
docker-compose up -d
```

#### Logları Görüntüleme
```bash
docker-compose logs -f
```

### Yerel Kurulum ile İlgili Sorunlar

#### Veritabanı Bağlantı Hatası

`.env` dosyasındaki `DATABASE_URL`'in doğru olduğundan emin olun.

#### Prisma Migrate Hatası

```bash
npx prisma migrate reset
```

#### Seed Hatası

```bash
npx prisma db seed --force
```

#### Port Zaten Kullanımda

Farklı bir port kullanın:
```bash
PORT=3001 npm run dev
```

## Güvenlik Notları

- Şifreler bcrypt ile hashlenir
- Admin kullanıcısının şifresini production ortamında değiştirmeyi unutmayın
- Kullanıcıların varsayılan şifrelerini ilk girişte değiştirmeleri önerilir

## Destek

Sorun yaşarsanız, lütfen proje issues bölümünü kontrol edin veya geliştirici ile iletişime geçin.
