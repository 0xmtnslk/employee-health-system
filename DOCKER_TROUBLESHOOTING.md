# Docker Sorun Giderme Kılavuzu

## Build Hataları

### Hata: "process "/bin/sh -c npm run build" did not complete successfully"

Bu hata genellikle TypeScript derleme hatalarından kaynaklanır. Çözümler:

#### 1. Cache Temizleyip Yeniden Build Edin
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

#### 2. TypeScript Hatalarını Görüntüleyin
```bash
docker-compose build 2>&1 | tee build-output.log
```

#### 3. Yerel Olarak Test Edin
```bash
npm install
npm run build
```

## Konteyner Başlatma Hataları

### Hata: "Container exited with code 1"

#### 1. Logları Kontrol Edin
```bash
docker-compose logs app
```

#### 2. Veritabanı Bağlantısını Kontrol Edin
```bash
docker-compose exec postgres pg_isready -U postgres
```

#### 3. Environment Değişkenlerini Kontrol Edin
```bash
docker-compose config
```

## Port Çakışmaları

### Hata: "port is already allocated"

#### 1. Kullanılan Portları Görüntüleyin (Windows)
```cmd
netstat -ano | findstr :3000
netstat -ano | findstr :5432
```

#### 2. Kullanılan Portları Görüntüleyin (Linux/Mac)
```bash
lsof -i :3000
lsof -i :5432
```

#### 3. Portları Değiştirin
`docker-compose.yml` dosyasında portları değiştirin:
```yaml
services:
  postgres:
    ports:
      - "5433:5432"  # 5432 yerine 5433 kullanın
  app:
    ports:
      - "3001:3000"  # 3000 yerine 3001 kullanın
```

## Veritabanı Hataları

### Hata: "Can't reach database server"

#### 1. PostgreSQL Konteynerini Kontrol Edin
```bash
docker ps | grep postgres
```

#### 2. PostgreSQL Loglarını Görüntüleyin
```bash
docker-compose logs postgres
```

#### 3. Veritabanını Sıfırlayın
```bash
docker-compose down -v
docker-compose up -d
```

## Performans Sorunları

### Uygulama Yavaş Çalışıyor

#### 1. Kaynak Kullanımını Kontrol Edin
```bash
docker stats
```

#### 2. Docker Kaynaklarını Artırın
Docker Desktop ayarlarında:
- Memory: 4GB veya daha fazla
- CPUs: 4 veya daha fazla

#### 3. Build Cache'ini Temizleyin
```bash
docker system prune -a
```

## Windows Özel Sorunları

### WSL2 Hataları

#### 1. WSL2'yi Güncelleyin
Windows Terminal'de:
```bash
wsl --update
```

#### 2. Docker Desktop'ı Yeniden Başlatın
Docker Desktop > Restart

#### 3. WSL2 Backend'ini Değiştirin
Docker Desktop > Settings > Resources > WSL Integration

## Linux/Mac Özel Sorunları

### İzin Hataları

#### 1. Docker İzinlerini Kontrol Edin
```bash
groups
```

#### 2. Docker'ı Root Olarak Çalıştırın
```bash
sudo docker-compose up -d
```

## Geliştirme Modu Sorunları

### Hot Reload Çalışmıyor

#### 1. Volume Mount'ı Kontrol Edin
`docker-compose.yml` dosyasında volume mount doğru ayarlanmış olmalı:
```yaml
volumes:
  - ./prisma:/app/prisma
```

#### 2. Development Modunda Başlatın
```bash
docker-compose up  # -d flag'i kullanmayın
```

## Temizlik Komutları

### Tüm Docker Kaynaklarını Temizle
```bash
docker-compose down -v
docker system prune -a
docker volume prune
```

### Sadece Proje Kaynaklarını Temizle
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

## Yararlı İpuçları

1. **Her zaman logları kontrol edin:** `docker-compose logs -f`
2. **Cache'i temizleyin:** Build sorunlarında `--no-cache` kullanın
3. **Portları kontrol edin:** Çakışmaları önlemek için
4. **Kaynakları izleyin:** `docker stats` ile
5. **Yerel olarak test edin:** Docker'den önce yerel build'i deneyin

## Destek

Sorun devam ederse:
1. Docker Desktop sürümünü güncelleyin
2. Docker'ı tamamen yeniden başlatın
3. Sistem loglarını kontrol edin: `docker system events`
4. Proje issues bölümünü kontrol edin
