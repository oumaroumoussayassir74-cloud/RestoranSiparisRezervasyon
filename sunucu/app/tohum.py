
from decimal import Decimal

from sqlalchemy import select

from app.veritabani import OturumYerel
from app.modeller.modeller import Kullanici, Kategori, Urun
from app.guvenlik import sifre_ozeti_olustur


def tohum_verilerini_olustur():
    veritabani = OturumYerel()

    try:
        # Personel hesabı oluştur
        personel = veritabani.scalar(
            select(Kullanici).where(
                Kullanici.kullanici_adi == "personel_demo"
            )
        )

        if personel is None:
            personel = Kullanici(
                kullanici_adi="personel_demo",
                sifre_ozeti=sifre_ozeti_olustur("Personel12345"),
                rol="personel"
            )
            veritabani.add(personel)
            print("Personel hesabi olusturuldu.")
        else:
            print("Personel hesabi zaten mevcut.")

        # Menü kategorileri
        kategori_verileri = [
            ("Yemekler", 1),
            ("Icecekler", 2),
            ("Tatlilar", 3)
        ]

        for ad, sira in kategori_verileri:
            kategori = veritabani.scalar(
                select(Kategori).where(Kategori.ad == ad)
            )

            if kategori is None:
                veritabani.add(Kategori(ad=ad, sira=sira))
                print(f"Kategori eklendi: {ad}")

        veritabani.flush()

        # Örnek ürünler
        urun_verileri = [
            ("Izgara Tavuk", "Izgara tavuk ve pilav", Decimal("220.00"), "Yemekler"),
            ("Kofte", "Izgara kofte ve garnitur", Decimal("250.00"), "Yemekler"),
            ("Ayran", "Soguk ayran", Decimal("35.00"), "Icecekler"),
            ("Limonata", "Ev yapimi limonata", Decimal("60.00"), "Icecekler"),
            ("Sutlac", "Firinda sutlac", Decimal("90.00"), "Tatlilar")
        ]

        for ad, aciklama, fiyat, kategori_adi in urun_verileri:
            urun = veritabani.scalar(
                select(Urun).where(Urun.ad == ad)
            )

            if urun is None:
                kategori = veritabani.scalar(
                    select(Kategori).where(
                        Kategori.ad == kategori_adi
                    )
                )

                veritabani.add(
                    Urun(
                        kategori_id=kategori.id,
                        ad=ad,
                        aciklama=aciklama,
                        fiyat=fiyat,
                        mevcut=True
                    )
                )
                print(f"Urun eklendi: {ad}")

        veritabani.commit()
        print("\nTohum verileri basariyla olusturuldu!")

    except Exception:
        veritabani.rollback()
        raise

    finally:
        veritabani.close()


if __name__ == "__main__":
    tohum_verilerini_olustur()
