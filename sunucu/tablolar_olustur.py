from sqlalchemy import inspect

from app.veritabani import motor, VeritabaniTabani

# Modellerin tamamını SQLAlchemy'ye tanıt
from app.modeller.modeller import (
    Kullanici,
    Kategori,
    Urun,
    Siparis,
    SiparisKalemi,
    Masa,
    Rezervasyon,
)

# Veritabanı tablolarını oluştur
VeritabaniTabani.metadata.create_all(bind=motor)

# Oluşturulan tabloları kontrol et
denetleyici = inspect(motor)
tablolar = denetleyici.get_table_names()

print("Veritabani tablolari basariyla olusturuldu!")
print("\nOlusturulan tablolar:")

for tablo in tablolar:
    print(f"- {tablo}")

print(f"\nToplam tablo sayisi: {len(tablolar)}")
