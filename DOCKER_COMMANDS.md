# Docker Komutları Hızlı Referans

## Temel Komutlar

### Uygulamayı Başlat
```bash
docker-compose up -d
```

### Uygulamayı Durdur
```bash
docker-compose down
```

### Uygulamayı Yeniden Başlat
```bash
docker-compose restart
```

### Logları Görüntüle
```bash
docker-compose logs -f
```

### Sadece Uygulama Loglarını Görüntüle
```bash
docker-compose logs -f app
```

### Sadece Veritabanı Loglarını Görüntüle
```bash
docker-compose logs -f postgres
```

## Bakım ve Temizlik

### Konteynerleri ve Volumeleri Sil (Veri Kaybı!)
```bash
docker-compose down -v
```

### Tüm İmajları Temizle
```bash
docker system prune -a
```

### Kullanılmayan Volumeleri Temizle
```bash
docker volume prune
```

## Build ve Güncelleme

### Sıfırdan Build Et
```bash
docker-compose build --no-cache
docker-compose up -d
```

### Kod Değişikliklerinden Sonra Yeniden Başlat
```bash
docker-compose down
docker-compose up -d --build
```

## Veritabanı İşlemleri

### Veritabanı Shell'e Gir
```bash
docker-compose exec postgres psql -U postgres -d employee_health
```

### Veritabanını Yedekle
```bash
docker-compose exec postgres pg_dump -U postgres employee_health > backup.sql
```

### Veritabanını Geri Yükle
```bash
docker-compose exec -T postgres psql -U postgres employee_health < backup.sql
```

### Veritabanını Sıfırla
```bash
docker-compose down -v
docker-compose up -d
```

## Sorun Giderme

### Tüm Konteynerleri Görüntüle
```bash
docker ps -a
```

### Konteyner İçine Gir
```bash
docker-compose exec app sh
```

### Konteyner Durumunu Kontrol Et
```bash
docker-compose ps
```

### Kaynak Kullanımını Görüntüle
```bash
docker stats
```

## Geliştirme

### Hot Reload ile Başlat (Development)
```bash
docker-compose up
```

### Production Build
```bash
docker-compose -f docker-compose.yml build
docker-compose up -d
```

## Environment Değişkenleri

### Environment Değişkenlerini Görüntüle
```bash
docker-compose config
```

### Environment Değişkenlerini Dosyadan Yükle
```bash
docker-compose --env-file .env.prod up -d
```

## Ağ İşlemleri

### Ağları Görüntüle
```bash
docker network ls
```

### Proje Ağını Sil
```bash
docker network rm employee-health-system_default
```

## Yararlı İpuçları

1. **Her zaman `-d` flag'i kullanın:** Konteynerleri arka planda çalıştırır
2. **Logları takip edin:** `docker-compose logs -f` ile gerçek zamanlı logları görün
3. **Volumeleri yedekleyin:** `docker-compose down -v` komutundan önce verilerinizi yedekleyin
4. **Cache'i temizleyin:** Build sorunları yaşıyorsanız `--no-cache` kullanın
5. **Port çakışmalarını kontrol edin:** 3000 ve 5432 portlarının kullanımda olmadığından emin olun
