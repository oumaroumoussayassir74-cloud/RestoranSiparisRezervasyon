# Restoran Sipariş ve Masa Rezervasyonu

Web Programlama Dönem Projesi 3 kapsamında geliştirilen restoran sipariş ve masa rezervasyon uygulamasıdır.

Uygulama; ziyaretçilerin menüyü görüntülemesini, müşterilerin sipariş vermesini ve masa rezervasyonu yapmasını, personelin ise menüyü, siparişleri, masaları, rezervasyonları ve günlük satış raporlarını yönetmesini sağlar.

## 1. Kullanılan Teknolojiler

### Backend
- Python 3.12
- FastAPI
- SQLAlchemy 2
- Pydantic 2
- SQLite
- bcrypt
- PyJWT
- pytest

### Frontend
- React 19
- TypeScript
- Vite
- React Router
- React Context API
- CSS

## 2. Proje Klasör Yapısı

```text
RestoranSiparisRezervasyon/
│
├── sunucu/
│   ├── app/
│   │   ├── modeller/
│   │   ├── rotalar/
│   │   ├── semalar/
│   │   ├── yardimcilar/
│   │   ├── ayarlar.py
│   │   ├── guvenlik.py
│   │   ├── main.py
│   │   ├── tohum.py
│   │   └── veritabani.py
│   ├── tests/
│   ├── .env.example
│   └── requirements.txt
│
├── istemci/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Projeyi GitHub'dan İndirme

```powershell
git clone https://github.com/oumaroumoussayassir74-cloud/RestoranSiparisRezervasyon.git
cd RestoranSiparisRezervasyon
```

Daha sonra backend ve frontend kurulum adımlarını takip edebilirsiniz.

## 3. Gereksinimler

Projeyi çalıştırmadan önce aşağıdaki yazılımların kurulu olması gerekir:

- Python 3.12
- Node.js 22 veya üzeri
- npm
- Git

## 4. Backend Kurulumu

PowerShell üzerinden proje klasörüne girin:

```powershell
cd RestoranSiparisRezervasyon
```

Sanal ortam oluşturun:

```powershell
py -3.12 -m venv sunucu/.venv
```

Sanal ortamı etkinleştirin:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
.\sunucu\.venv\Scripts\Activate.ps1
```

Backend klasörüne geçin:

```powershell
cd sunucu
```

Gerekli Python paketlerini yükleyin:

```powershell
python -m pip install -r requirements.txt
```

### Ortam değişkenleri

`.env.example` dosyasını kopyalayarak `.env` isimli dosya oluşturun:

```powershell
Copy-Item .env.example .env
```

`.env` dosyasındaki `SECRET_KEY` değerini kendinize ait güçlü ve rastgele bir anahtarla değiştirin.

Örnek anahtar üretme komutu:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Üretilen anahtarı `.env` dosyasına yazın. Gerçek `.env` dosyası GitHub'a yüklenmemelidir.

## 5. Örnek Verilerin Oluşturulması

Backend klasöründeyken aşağıdaki komutu çalıştırın:

```powershell
$env:PYTHONPATH = (Get-Location).Path
python -m app.tohum
```

Bu komut örnek müşteri ve personel hesaplarını, menü kategorilerini ve ürünleri oluşturur.

Komut tekrar çalıştırıldığında mevcut kullanıcı, kategori ve ürün kayıtlarını yeniden oluşturmaz. Mevcut hesapların şifrelerini değiştirmez.

## 6. Backend'in Çalıştırılması

Backend klasöründeyken:

```powershell
python -m uvicorn app.main:uygulama --reload
```

Backend adresi:

```text
http://127.0.0.1:8000
```

Swagger API dokümantasyonu:

```text
http://127.0.0.1:8000/docs
```

Sağlık kontrolü:

```text
http://127.0.0.1:8000/saglik
```

## 7. Frontend Kurulumu ve Çalıştırılması

Yeni bir PowerShell terminali açın ve istemci klasörüne geçin:

```powershell
cd RestoranSiparisRezervasyon/istemci
```

Paketleri yükleyin:

```powershell
npm.cmd install
```

Frontend'i başlatın:

```powershell
npm.cmd run dev
```

Uygulama Vite tarafından gösterilen yerel adreste açılır. Varsayılan adres:

```text
http://localhost:5173
```

## 8. Demo Hesapları

Tohum verisi komutuyla oluşturulan örnek hesaplar:

| Rol | Kullanıcı adı | Şifre |
|---|---|---|
| Müşteri | `musteri_demo` | `Musteri12345` |
| Personel | `personel_demo` | `Personel12345` |

**Not:** Tohum komutu mevcut hesapların şifrelerini değiştirmez. Hesap daha önce oluşturulmuşsa o hesabın mevcut şifresi geçerlidir.

## 9. Uygulama Özellikleri

### Ziyaretçi
- Menü kategorilerini görüntüleme
- Ürünleri, açıklamaları ve fiyatları görüntüleme
- Satışta olmayan ürünleri ayırt etme

### Müşteri
- Kayıt olma ve giriş yapma
- Sepete ürün ekleme
- Sepetin tarayıcıda saklanması
- Sipariş oluşturma ve onaylama
- Kendi siparişlerini görüntüleme
- Uygun durumdaki siparişini iptal etme
- Masa rezervasyonu oluşturma
- Kendi rezervasyonlarını görüntüleme ve iptal etme

### Personel

- Ürün ekleme ve düzenleme
- Ürün fiyatlarını değiştirme
- Ürünlerin satış durumunu değiştirme
- Masa tanımlama
- Aktif siparişleri görüntüleme
- Sipariş durumlarını ilerletme
- Tamamlanan siparişlerin geçmişini görüntüleme
- Teslim edilen siparişleri görüntüleme
- İptal edilen siparişleri görüntüleme
- Günlük rezervasyonları görüntüleme
- Günlük satış raporunu görüntüleme

### Dil desteği
- Türkçe
- English
- Français

### Sipariş durumları

Siparişlerin durum geçişleri aşağıdaki sıraya göre gerçekleştirilir:

```text
alindi → hazirlaniyor → hazir → teslim
   |
   └──→ iptal
```

Müşteri yalnızca kendi siparişini, sipariş henüz `alindi` durumundayken iptal edebilir.

### Rezervasyon saatleri

Rezervasyon için kullanılabilen saat dilimleri:

- 12:00
- 13:30
- 19:00
- 20:30

Aynı masa için aynı tarih ve saat diliminde birden fazla aktif rezervasyon oluşturulması engellenir.

## 10. Önemli API Uç Noktaları

| HTTP | Endpoint | Açıklama |
|---|---|---|
| POST | `/auth/kayit` | Kullanıcı kaydı |
| POST | `/auth/token` | Kullanıcı girişi |
| GET | `/auth/ben` | Oturumdaki kullanıcı |
| GET | `/menu` | Menü görüntüleme |
| POST | `/kategoriler` | Kategori oluşturma |
| POST | `/urunler` | Ürün oluşturma |
| PUT | `/urunler/{urun_id}` | Ürün düzenleme |
| PATCH | `/urunler/{urun_id}/mevcut` | Ürün satış durumu |
| POST | `/siparisler` | Taslak sipariş oluşturma |
| POST | `/siparisler/{siparis_id}/kalemler` | Siparişe ürün ekleme |
| POST | `/siparisler/{siparis_id}/onayla` | Siparişi onaylama |
| PATCH | `/siparisler/{siparis_id}/durum` | Sipariş durumunu değiştirme |
| GET | `/siparislerim` | Müşterinin siparişleri |
| GET | `/siparisler` | Personel sipariş listesi |
| GET | `/siparisler/gecmis` | Personel tamamlanan sipariş geçmişi |
| POST | `/masalar` | Masa oluşturma |
| POST | `/rezervasyonlar` | Rezervasyon oluşturma |
| GET | `/rezervasyonlarim` | Müşterinin rezervasyonları |
| GET | `/rezervasyonlar` | Günlük personel rezervasyonları |
| PATCH | `/rezervasyonlar/{rezervasyon_id}/iptal` | Rezervasyon iptali |
| GET | `/raporlar/gunluk-satis` | Günlük satış raporu |

Yetki gerektiren işlemlerde JWT Bearer token kullanılır.

## 11. Testler

### Backend testleri

`sunucu` klasöründe:

```powershell
$env:PYTHONPATH = (Get-Location).Path
pytest -v
```

### Frontend TypeScript kontrolü

`istemci` klasöründe:

```powershell
npx.cmd tsc --noEmit
```

### Frontend production build

```powershell
npm.cmd run build
```

Son doğrulama sonuçları:

| Kontrol | Sonuç |
|---|---|
| Backend otomatik testleri | 31/31 başarılı |
| TypeScript kontrolü | Başarılı |
| Frontend production build | Başarılı |
| Personel sipariş geçmişi API testi | Başarılı |
| Rezervasyon saat dilimi düzeltmesi | Doğrulandı |

Son kontrollerde backend testleri yaklaşık 32,88 saniyede,
frontend production build işlemi yaklaşık 559 ms'de tamamlanmıştır.

## 12. Veritabanı

Uygulama geliştirme aşamasında SQLite kullanır.

Veritabanı dosyası:

```text
sunucu/restoran.db
```

Veritabanı dosyası Git deposuna eklenmez. İlk çalıştırmada veritabanı yapılandırmasına göre oluşturulur.

Veritabanında kullanıcılar, kategoriler, ürünler, siparişler, sipariş kalemleri, masalar ve rezervasyonlar için tablolar bulunur.

Aktif rezervasyonların aynı masa, tarih ve saat diliminde çakışmasını önlemek için veritabanı seviyesinde benzersiz kısmi indeks kullanılır.

## 13. Güvenlik

- Parolalar bcrypt ile hashlenir.
- Kimlik doğrulama JWT ile gerçekleştirilir.
- Müşteri ve personel rolleri birbirinden ayrılır.
- Müşteriler yalnızca kendi sipariş ve rezervasyon kayıtlarına erişebilir.
- Personel işlemleri backend tarafında rol kontrolünden geçirilir.
- Sipariş ve rezervasyon işlemlerinde sunucu tarafında doğrulama yapılır.
- Sipariş fiyatları istemciden alınmak yerine sunucu tarafından veritabanından hesaplanır.
- Gerçek gizli anahtar `.env` dosyasında tutulur.

## 14. Bilinen Geliştirme Ortamı Sınırları

Proje geliştirme ve test aşamasında yerel bilgisayarda çalışacak şekilde yapılandırılmıştır. Backend ve frontend ayrı terminallerde başlatılır. Veritabanı olarak SQLite kullanılır.

## 15. Yapay Zekâ Kullanımı

Projenin geliştirme sürecinde ChatGPT'den teknik konuları açıklama, hata ayıklama, kod inceleme ve dokümantasyon hazırlama konularında destek alınmıştır. Projenin kodları ve çalışma sonuçları geliştirici tarafından incelenip test edilmiştir.

## 16. Geliştirici

- **Ad Soyad:** Yassir Oumarou Moussa
- **Proje:** Restoran Sipariş ve Masa Rezervasyonu
- **Ders:** Web Programlama
- **Proje türü:** Dönem Projesi 3
- **Yıl:** 2026

### GitHub Deposu

[RestoranSiparisRezervasyon](https://github.com/oumaroumoussayassir74-cloud/RestoranSiparisRezervasyon)