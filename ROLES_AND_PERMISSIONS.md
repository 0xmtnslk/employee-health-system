# Rol ve İzin Sistemi

## Kullanıcı Rolleri

Sistemde 3 farklı kullanıcı rolü bulunmaktadır:

### 1. Employee (Çalışan)
- **Yetkileri:**
  - Sadece kendi formunu doldurabilir
  - Sadece kendi bilgilerini görebilir
  - Formun "Çalışan Bilgileri" bölümünü doldurabilir
  - Formun "Yönetici/Psikolog Bilgileri" bölümünü göremez

### 2. Manager (Sorumlu)
- **Yetkileri:**
  - Tüm çalışanların formlarını görüntüleyebilir
  - Tüm çalışanların formlarını düzenleyebilir
  - Formun tamamını (hem çalışan hem de yönetici bölümlerini) doldurabilir
  - Dashboard istatistiklerini görebilir
  - **Göremediği menüler:** Kullanıcılar, CSV Yükle

### 3. Admin (Yönetici)
- **Yetkileri:**
  - Tüm çalışanların formlarını görüntüleyebilir
  - Tüm çalışanların formlarını düzenleyebilir
  - Formun tamamını (hem çalışan hem de yönetici bölümlerini) doldurabilir
  - Dashboard istatistiklerini görebilir
  - Kullanıcıları yönetebilir (ekleme, düzenleme, silme)
  - CSV üzerinden toplu kullanıcı yükleyebilir

## Giriş Bilgileri

### Admin Kullanıcısı
```
Kullanıcı Adı: admin
Şifre: artemis1723
```

### Manager Kullanıcısı
```
Kullanıcı Adı: manager
Şifre: manager123
```

### Çalışan Kullanıcıları
Çalışan kullanıcıları "Kullanıcılar" menüsünden veya CSV yükleme özelliği ile oluşturabilirsiniz.

## Menü Erişim Tablosu

| Menü | Employee | Manager | Admin |
|------|----------|---------|-------|
| Form | ✅ | ✅ | ✅ |
| Dashboard | ✅ | ✅ | ✅ |
| Çalışanlar | ❌ | ✅ | ✅ |
| Kullanıcılar | ❌ | ❌ | ✅ |
| CSV Yükle | ❌ | ❌ | ✅ |

## Form Bölümleri

### Çalışan Bölümü
- Adı Soyadı
- Yaş
- Cinsiyet
- İkametgah Adresi
- İl/İlçe
- Telefonlar
- Acil Durum Kişileri
- Medeni Durum

### Yönetici/Psikolog Bölümü (Sadece Manager ve Admin)
- Psikolojik hastalık durumu
- Kronik hastalık durumu
- İlaç kullanımı
- Kendine zarar verme davranışı
- Bağımlılık tedavisi durumu
- Engellilik durumu
- Hanedeki engelli birey durumu

## Kullanım Senaryoları

### Senaryo 1: Çalışan Kendi Formunu Doldurur
1. Çalışan olarak giriş yapın
2. "Form" menüsüne tıklayın
3. Sadece "Çalışan Bilgileri" bölümünü doldurun
4. Formu kaydedin
5. Formu daha sonra düzenleyebilirsiniz

### Senaryo 2: Manager Çalışan Formunu Tamamlar
1. Manager olarak giriş yapın
2. "Çalışanlar" menüsüne tıklayın
3. Listeden bir çalışan seçin
4. Formun tamamını (hem çalışan hem de yönetici bölümlerini) görüntüleyin ve düzenleyin
5. Formu kaydedin

### Senaryo 3: Admin Yeni Kullanıcı Oluşturur
1. Admin olarak giriş yapın
2. "Kullanıcılar" menüsüne tıklayın
3. Yeni kullanıcı butonuna tıklayın
4. Kullanıcı bilgilerini girin
5. Rolü seçin (employee, manager, veya admin)
6. Kaydedin

## Teknik Detaylar

### Role-Based Access Control (RBAC)
Sistem, kullanıcı rolüne göre erişim kontrolü yapar:

```typescript
// page.tsx - Satır 187-188
const canViewAdminSection = currentUser?.role === "admin" || currentUser?.role === "manager"
const canManageUsers = currentUser?.role === "admin"
```

### Form Görünürlüğü
Formun "Yönetici/Psikolog Bilgileri" bölümü sadece manager ve admin kullanıcılarına gösterilir:

```typescript
// page.tsx - Satır 321-322
<EmployeeForm 
  onSubmit={handleFormSubmit} 
  showAdminSection={canViewAdminSection} 
/>
```

### API Güvenliği
API endpoint'leri de role-based kontrol yapar (gerekirse eklenmelidir).

## Veritabanı Yapısı

### User Tablosu
```prisma
model User {
  id        String   @id @default(cuid())
  username  String   @unique
  password  String
  fullName  String
  role      String   @default("employee") // "admin", "manager", "employee"
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Employee Tablosu
```prisma
model Employee {
  id                String   @id @default(cuid())
  userId            String?
  user              User?    @relation(fields: [userId], references: [id])
  fullName          String
  age               Int
  gender            String
  // ... diğer alanlar
  employeeSectionComplete  Boolean  @default(false)
  adminSectionComplete     Boolean  @default(false)
}
```

## Sorun Giderme

### Sorun: Admin menülerini göremiyorum
**Çözüm:** 
1. Çıkış yapın
2. `admin` kullanıcısı ile tekrar giriş yapın
3. Tarayıcı önbelleğini temizleyin

### Sorun: Çalışanların formlarını göremiyorum
**Çözüm:**
1. Kullanıcınızın rolünün `manager` veya `admin` olduğunu kontrol edin
2. Çıkış yapıp tekrar giriş yapın

### Sorun: Formu kaydedemiyorum
**Çözüm:**
1. Tüm zorunlu alanları doldurduğunuzdan emin olun
2. Tarayıcı konsolunda hata mesajlarını kontrol edin
3. Docker konteynerlerinin çalıştığından emin olun: `docker ps`

## Docker Komutları

### Konteynerleri Başlat
```bash
docker-compose up -d
```

### Konteynerleri Durdur
```bash
docker-compose down
```

### Logları Görüntüle
```bash
docker logs employee-health-app
```

### Seed'i Tekrar Çalıştır
```bash
docker-compose down
docker-compose up -d --build
```

## İletişim ve Destek

Herhangi bir sorunuz için lütfen proje dokümantasyonunu kontrol edin veya geliştirici ekibiyle iletişime geçin.
