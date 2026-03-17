# CSV Upload ve Şifresiz Giriş Sistemi - Değişiklik Özeti

## Genel Bakış

Bu sistem, CSV formatında kullanıcı yüklemesini ve şifresiz giriş özelliğini desteklemek için güncellenmiştir. CSV ile yüklenen kullanıcılar sadece kullanıcı adlarıyla sisteme giriş yapabilirler.

## Yapılan Değişiklikler

### 1. Veritabanı Şeması Güncellemeleri (`prisma/schema.prisma`)

**Değişiklikler:**
- `User` modelinde `password` alanı opsiyonel hale getirildi (`String?`)
- Yeni alanlar eklendi:
  - `email String?` - Kullanıcının e-posta adresi
  - `department String?` - Kullanıcının departmanı
  - `title String?` - Kullanıcının unvanı

**Önceki Yapı:**
```prisma
model User {
  id        String   @id @default(cuid())
  username  String   @unique
  password  String
  fullName  String
  role      String   @default("employee")
  // ...
}
```

**Yeni Yapı:**
```prisma
model User {
  id        String   @id @default(cuid())
  username  String   @unique
  password  String?
  fullName  String
  role      String   @default("employee")
  email     String?
  department String?
  title     String?
  // ...
}
```

### 2. Kullanıcı API Güncellemeleri (`src/app/api/users/route.ts`)

**Değişiklikler:**
- CSV toplu yükleme işlemi güncellendi
- CSV ile yüklenen kullanıcılar için şifre oluşturma kaldırıldı
- CSV alanları (Mail, Department, Title) veritabanına kaydedilmeye başlandı

**Önceki Kod:**
```typescript
// Create user with default password (username + "123")
const defaultPassword = SamAccountName + "123"
const hashedPassword = await bcrypt.hash(defaultPassword, 10)

const user = await prisma.user.create({
  data: {
    username: SamAccountName,
    password: hashedPassword,
    fullName: DisplayName,
    role: "employee"
  }
})
```

**Yeni Kod:**
```typescript
// Create user without password (CSV import)
const user = await prisma.user.create({
  data: {
    username: SamAccountName,
    password: null, // No password for CSV imports
    fullName: DisplayName,
    email: Mail || null,
    department: Department || null,
    title: Title || null,
    role: "employee"
  }
})
```

### 3. Giriş API Güncellemeleri (`src/app/api/auth/login/route.ts`)

**Değişiklikler:**
- Şifresiz giriş desteği eklendi
- Kullanıcının şifresi yoksa sadece kullanıcı adı ile giriş yapabilir
- Şifresi olan kullanıcılar için şifre doğrulaması devam eder

**Yeni Mantık:**
```typescript
// If user has no password (CSV import), allow login with just username
if (!user.password) {
  const { password: _, ...userWithoutPassword } = user
  return NextResponse.json({
    user: userWithoutPassword,
    message: "Giriş başarılı"
  })
}

// If user has a password, require password verification
if (!password) {
  return NextResponse.json(
    { error: "Şifre gerekli" },
    { status: 400 }
  )
}
```

### 4. Giriş Formu Güncellemeleri (`src/components/LoginForm.tsx`)

**Değişiklikler:**
- Şifre alanı opsiyonel hale getirildi
- İki farklı giriş butonu eklendi:
  1. "Şifre ile Giriş" - Şifresi olan kullanıcılar için
  2. "Sadece Kullanıcı Adı ile Giriş" - CSV ile yüklenen kullanıcılar için
- Açıklama metni güncellendi

**Yeni UI:**
```tsx
<Label htmlFor="password">Şifre (Opsiyonel)</Label>
<Input
  id="password"
  type="password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  disabled={loading}
  placeholder="Şifrenizi giriniz (CSV ile yüklenenler için gerekli değil)"
/>

<div className="flex gap-2">
  <Button type="submit" className="flex-1" disabled={loading}>
    {loading ? "Giriş yapılıyor..." : "Şifre ile Giriş"}
  </Button>
  <Button 
    type="button" 
    variant="outline" 
    className="flex-1" 
    onClick={handleUsernameOnlyLogin}
    disabled={loading}
  >
    {loading ? "Giriş yapılıyor..." : "Sadece Kullanıcı Adı ile Giriş"}
  </Button>
</div>
```

## CSV Formatı

### Gerekli Sütunlar:
- `SamAccountName` - Kullanıcı adı (benzersiz olmalı)
- `DisplayName` - Kullanıcının tam adı

### Opsiyonel Sütunlar:
- `Name` - Kullanıcının adı
- `Mail` - E-posta adresi
- `Department` - Departman
- `Title` - Unvan

### Örnek CSV Dosyası:
```csv
SamAccountName,"Name","DisplayName","Mail","Department","Title"
cemal.kuzudisli,"cemalkuzudisli","Cemal Kuzudişli","cemal.kuzudisli@isu.edu.tr","Biyomedikal Müdürlüğü","Biyomedikal Müdür Yardımcısı."
ahmet.yilmaz,"ahmetyilmaz","Ahmet Yılmaz","ahmet.yilmaz@isu.edu.tr","IT Departmanı","Yazılım Geliştirici"
```

## Veritabanı Migrasyonu

### Gerekli İşlemler:

1. **Prisma Migrasyonu Oluşturun:**
```bash
npx prisma migrate dev --name add_optional_password_and_csv_fields
```

2. **Alternatif: Veritabanını Güncelleyin (Migrasyon olmadan):**
```bash
npx prisma db push
```

3. **Prisma Client'ı Yeniden Oluşturun:**
```bash
npx prisma generate
```

### Docker Kullanıyorsanız:

Docker container içinde migrasyonu çalıştırın:
```bash
docker-compose exec app npx prisma migrate dev --name add_optional_password_and_csv_fields
```

veya
```bash
docker-compose exec app npx prisma db push
```

## Kullanım

### 1. CSV ile Kullanıcı Yükleme:

1. Admin olarak sisteme giriş yapın
2. "Kullanıcı Yönetimi" sekmesine gidin
3. "Şablon İndir" butonuna tıklayarak CSV şablonunu indirin
4. CSV dosyasını düzenleyin ve kullanıcı bilgilerini girin
5. "CSV Yükle" butonuna tıklayın
6. Sistem kullanıcıları otomatik olarak oluşturacaktır (şifresiz)

### 2. Şifresiz Giriş:

1. CSV ile yüklenen kullanıcılar giriş sayfasına gider
2. Sadece kullanıcı adlarını girer (SamAccountName)
3. "Sadece Kullanıcı Adı ile Giriş" butonuna tıklar
4. Sisteme giriş yapar ve bilgilerini doldurmaya başlar

### 3. Şifreli Giriş (Admin/Manager):

1. Admin veya manager kullanıcıları giriş sayfasına gider
2. Kullanıcı adı ve şifresini girer
3. "Şifre ile Giriş" butonuna tıklar
4. Sisteme giriş yapar

## Güvenlik Notları

1. **Şifresiz Giriş:** CSV ile yüklenen kullanıcılar için şifre gerektirmez, bu da güvenlik riski oluşturabilir. Bu özelliği sadece güvenilir ağlarda kullanın.

2. **Kullanıcı Adı Güvenliği:** Kullanıcı adları (SamAccountName) benzersiz olmalıdır. CSV yükleme sırasında mevcut kullanıcı adları atlanır.

3. **Veri Doğrulama:** CSV dosyasındaki veriler doğrulanır, ancak ek doğrulama mekanizmaları eklenebilir.

4. **Oturum Yönetimi:** Kullanıcı oturumları localStorage'da saklanır. Daha güvenli bir sistem için HTTP-only cookies kullanılmalıdır.

## Test Senaryoları

### Senaryo 1: CSV ile Kullanıcı Yükleme
1. Admin olarak giriş yapın
2. CSV dosyasını yükleyin
3. Kullanıcıların başarıyla oluşturulduğunu doğrulayın
4. Kullanıcıların şifre alanının boş olduğunu doğrulayın

### Senaryo 2: Şifresiz Giriş
1. CSV ile yüklenen bir kullanıcı ile giriş yapın
2. Sadece kullanıcı adı ile giriş yapın
3. Başarılı giriş yapıldığını doğrulayın

### Senaryo 3: Şifreli Giriş
1. Admin veya manager ile giriş yapın
2. Kullanıcı adı ve şifre ile giriş yapın
3. Başarılı giriş yapıldığını doğrulayın

### Senaryo 4: Hatalı Giriş Denemeleri
1. Var olmayan kullanıcı adı ile giriş yapmayı deneyin
2. Şifresi olan kullanıcı için şifre olmadan giriş yapmayı deneyin
3. Hatalı şifre ile giriş yapmayı deneyin
4. Hata mesajlarının doğru görüntülendiğini doğrulayın

## Sorun Giderme

### Sorun: Migrasyon Başarısız Oluyor
**Çözüm:**
```bash
npx prisma migrate reset
npx prisma migrate dev --name add_optional_password_and_csv_fields
```

### Sorun: CSV Yükleme Çalışmıyor
**Çözüm:**
- CSV formatının doğru olduğunu kontrol edin
- SamAccountName ve DisplayName alanlarının dolu olduğunu doğrulayın
- Konsol hatalarını kontrol edin

### Sorun: Şifresiz Giriş Çalışmıyor
**Çözüm:**
- Kullanıcının veritabanında password alanının null olduğunu doğrulayın
- Login API'sinin doğru güncellendiğini kontrol edin
- Browser console hatalarını kontrol edin

## Özet

Bu güncelleme ile sistem şu özellikleri kazanmıştır:

✅ CSV formatında toplu kullanıcı yükleme
✅ CSV ile yüklenen kullanıcılar için şifresiz giriş
✅ Ek kullanıcı bilgileri (email, department, title) saklama
✅ Esnek giriş sistemi (şifreli ve şifresiz)
✅ Kullanıcı dostu arayüz

Sistem artık CSV ile yüklenen kullanıcıların hızlı bir şekilde sisteme giriş yapmasını ve bilgilerini doldurmasını sağlıyor.
