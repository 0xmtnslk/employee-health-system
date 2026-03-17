# Çalışan Sağlık ve Bilgi Yönetim Sistemi

Bu sistem, çalışanların sağlık ve kişisel bilgilerinin toplanması, yönetilmesi ve analiz edilmesi için geliştirilmiş bir web uygulamasıdır.

## Özellikler

- **Çalışan Formu**: Çalışanların kişisel bilgilerini girebileceği kapsamlı bir form
- **Yönetici/Psikolog Bölümü**: Sağlık ve psikolojik durum değerlendirmeleri
- **Dashboard**: İstatistikler ve veri görselleştirmeleri
- **Docker Desteği**: Kolay kurulum ve dağıtım
- **Modern UI**: Next.js 14, TypeScript, Tailwind CSS ve shadcn/ui ile modern arayüz

## Teknoloji Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Charts**: Recharts
- **Containerization**: Docker, Docker Compose

## Kurulum

### Gereksinimler

- Docker ve Docker Compose
- Node.js 18+ (lokal geliştirme için)
- npm veya yarn

### Docker ile Kurulum

1. Projeyi klonlayın veya indirin:
```bash
cd employee-health-system
```

2. Docker Compose ile başlatın:
```bash
docker-compose up -d
```

3. Tarayıcınızda açın:
```
http://localhost:3000
```

### Lokal Geliştirme

1. Bağımlılıkları yükleyin:
```bash
npm install
```

2. PostgreSQL veritabanını başlatın (Docker ile):
```bash
docker-compose up -d postgres
```

3. Prisma Client'ı oluşturun:
```bash
npx prisma generate
```

4. Veritabanını migrate edin:
```bash
npx prisma db push
```

5. Geliştirme sunucusunu başlatın:
```bash
npm run dev
```

6. Tarayıcınızda açın:
```
http://localhost:3000
```

## Lokal Domain Ayarları

Uygulamayı özel bir domain ile çalıştırmak için:

### Windows

1. `C:\Windows\System32\drivers\etc\hosts` dosyasını yönetici olarak açın
2. Aşağıdaki satırı ekleyin:
```
127.0.0.1  employee-health.local
```

3. Kaydedin ve kapatın

4. Tarayıcınızda açın:
```
http://employee-health.local:3000
```

### macOS/Linux

1. `/etc/hosts` dosyasını yönetici olarak açın:
```bash
sudo nano /etc/hosts
```

2. Aşağıdaki satırı ekleyin:
```
127.0.0.1  employee-health.local
```

3. Kaydedin ve kapatın (Ctrl+X, Y, Enter)

4. Tarayıcınızda açın:
```
http://employee-health.local:3000
```

## Kullanım

### Form Doldurma

1. Ana sayfada "Form" sekmesine tıklayın
2. Çalışan bilgilerini doldurun:
   - Kişisel bilgiler (Ad, Yaş, Cinsiyet)
   - İletişim bilgileri (Telefon, Adres)
   - Acil durum kişileri
   - Medeni durum

3. Yönetici/Psikolog bölümünü doldurun:
   - Psikolojik hastalık geçmişi
   - Kronik hastalıklar
   - İlaç kullanımı
   - Bağımlılık durumu
   - Engellilik durumu

4. "Formu Kaydet" butonuna tıklayın

### Dashboard

1. "Dashboard" sekmesine tıklayın
2. İstatistikleri görüntüleyin:
   - Toplam çalışan sayısı
   - Tamamlanmış formlar
   - Hastalık dağılımları
   - Yaş, cinsiyet ve ilçe dağılımları

## API Endpoints

### Çalışanlar

- `GET /api/employees` - Tüm çalışanları getir
- `POST /api/employees` - Yeni çalışan ekle

### İstatistikler

- `GET /api/stats` - Dashboard istatistiklerini getir

## Veritabanı Şeması

### Employee Model

```prisma
model Employee {
  id                          String   @id @default(cuid())
  fullName                    String
  age                         Int
  gender                      String
  address                     String
  city                        String
  district                    String
  homePhone                   String?
  mobilePhone                 String
  emergencyName               String
  emergencyPhone              String
  emergencyRelation           String
  maritalStatus               String
  psychologicalIllness        Boolean
  psychologicalIllnessDetail  String?
  chronicIllness             Boolean
  chronicIllnessDetail       String?
  medication                 Boolean
  medications                Json
  selfHarm                   Boolean
  selfHarmDetail             String?
  addictionTreatment          Boolean
  addictionStatus            String
  disability                 String
  disabilityDetail           String?
  householdDisability         String
  householdDisabilityDetail  String?
  employeeSectionComplete    Boolean  @default(false)
  adminSectionComplete       Boolean  @default(false)
  createdAt                  DateTime @default(now())
  updatedAt                  DateTime @updatedAt
}
```

## Docker Komutları

### Servisleri Başlat
```bash
docker-compose up -d
```

### Servisleri Durdur
```bash
docker-compose down
```

### Logları Görüntüle
```bash
docker-compose logs -f
```

### Servisleri Yeniden Başlat
```bash
docker-compose restart
```

### Veritabanını Reset Et
```bash
docker-compose down -v
docker-compose up -d
```

## Proje Yapısı

```
employee-health-system/
├── prisma/
│   └── schema.prisma          # Veritabanı şeması
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── employees/      # Çalışan API
│   │   │   └── stats/         # İstatistik API
│   │   ├── globals.css         # Global stiller
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Ana sayfa
│   ├── components/
│   │   ├── ui/                # shadcn/ui bileşenleri
│   │   ├── EmployeeForm.tsx   # Çalışan formu
│   │   └── Dashboard.tsx      # Dashboard
│   ├── lib/
│   │   ├── data.ts            # İstanbul ilçeleri vb. veriler
│   │   ├── prisma.ts          # Prisma client
│   │   └── utils.ts           # Yardımcı fonksiyonlar
│   └── types/
│       └── index.ts           # TypeScript tipleri
├── Dockerfile                 # Docker imajı
├── docker-compose.yml         # Docker Compose yapılandırması
├── package.json              # Node.js bağımlılıkları
└── tsconfig.json             # TypeScript yapılandırması
```

## Geliştirme

### Yeni Özellik Ekleme

1. Veritabanı şemasını güncelleyin:
```bash
npx prisma db push
```

2. API endpoint'ini oluşturun
3. Frontend bileşenini geliştirin
4. Test edin

### Veritabanı Migrasyonları

```bash
# Migrasyon oluştur
npx prisma migrate dev --name migration_name

# Migrasyonları uygula
npx prisma migrate deploy

# Veritabanını reset et
npx prisma migrate reset
```

## Lisans

Bu proje özel lisans altında geliştirilmiştir.

## Destek

Sorularınız için lütfen proje yöneticisi ile iletişime geçin.
