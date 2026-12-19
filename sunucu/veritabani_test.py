from sqlalchemy import text

from app.veritabani import motor, VERITABANI_YOLU

try:
    with motor.connect() as baglanti:
        sonuc = baglanti.execute(text("SELECT 1"))
        deger = sonuc.scalar()

    print("Veritabani baglantisi basarili!")
    print(f"Test sonucu: {deger}")
    print(f"Veritabani dosyasi: {VERITABANI_YOLU}")

except Exception as hata:
    print("Veritabani baglantisi basarisiz!")
    print(f"Hata: {hata}")
