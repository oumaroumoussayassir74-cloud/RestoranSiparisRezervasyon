
from decimal import Decimal

from sqlalchemy import select

from app.veritabani import OturumYerel
from app.modeller.modeller import Kullanici, Kategori, Urun
from app.guvenlik import sifre_ozeti_olustur


def kullanici_olustur(
    veritabani,
    kullanici_adi: str,
    sifre: str,
    rol: str
):
    kullanici = veritabani.scalar(
        select(Kullanici).where(
            Kullanici.kullanici_adi == kullanici_adi
        )
    )

    if kullanici is None:
        kullanici = Kullanici(
            kullanici_adi=kullanici_adi,
            sifre_ozeti=sifre_ozeti_olustur(sifre),
            rol=rol
        )
        veritabani.add(kullanici)
        print(f"{rol.capitalize()} hesabi olusturuldu: {kullanici_adi}")
    else:
        print(f"Hesap zaten mevcut: {kullanici_adi}")

    return kullanici


def tohum_verilerini_olustur():
    veritabani = OturumYerel()

    try:
        # 1. Demo kullanicilari
        kullanici_olustur(
            veritabani,
            "musteri_demo",
            "Musteri12345",
            "musteri"
        )

        kullanici_olustur(
            veritabani,
            "personel_demo",
            "Personel12345",
            "personel"
        )

        # 2. Menu kategorileri
        kategori_verileri = [
            ("Yemekler", 1),
            ("Icecekler", 2),
            ("Tatlilar", 3),
            ("Kahvaltiliklar", 4)
        ]

        for ad, sira in kategori_verileri:
            kategori = veritabani.scalar(
                select(Kategori).where(Kategori.ad == ad)
            )

            if kategori is None:
                veritabani.add(
                    Kategori(ad=ad, sira=sira)
                )
                print(f"Kategori eklendi: {ad}")
            else:
                print(f"Kategori zaten mevcut: {ad}")

        veritabani.flush()

        # 3. Ornek urunler
        urun_verileri = [
            (
                "Izgara Tavuk",
                "Izgara tavuk ve pilav",
                Decimal("220.00"),
                "Yemekler",
                True
            ),
            (
                "Kofte",
                "Izgara kofte ve garnitur",
                Decimal("250.00"),
                "Yemekler",
                True
            ),
            (
                "Ayran",
                "Soguk ayran",
                Decimal("35.00"),
                "Icecekler",
                True
            ),
            (
                "Limonata",
                "Ev yapimi limonata",
                Decimal("60.00"),
                "Icecekler",
                True
            ),
            (
                "Sutlac",
                "Firinda sutlac",
                Decimal("90.00"),
                "Tatlilar",
                True
            ),
            (
                "Menemen",
                "Domates, biber ve yumurta ile hazirlanan menemen",
                Decimal("175.00"),
                "Kahvaltiliklar",
                False
            )
        ]

        for ad, aciklama, fiyat, kategori_adi, mevcut in urun_verileri:
            urun = veritabani.scalar(
                select(Urun).where(Urun.ad == ad)
            )

            if urun is None:
                kategori = veritabani.scalar(
                    select(Kategori).where(
                        Kategori.ad == kategori_adi
                    )
                )

                if kategori is None:
                    raise ValueError(
                        f"Kategori bulunamadi: {kategori_adi}"
                    )

                urun = Urun(
                    kategori_id=kategori.id,
                    ad=ad,
                    aciklama=aciklama,
                    fiyat=fiyat,
                    mevcut=mevcut
                )

                veritabani.add(urun)
                print(f"Urun eklendi: {ad}")
            else:
                print(f"Urun zaten mevcut: {ad}")

        # 4. Degisiklikleri kaydet
        veritabani.commit()

        print("\n===================================")
        print("TOHUM VERILERI BASARIYLA OLUSTURULDU")
        print("===================================")
        print("Demo musteri: musteri_demo")
        print("Demo personel: personel_demo")
        print("===================================")

    except Exception:
        veritabani.rollback()
        raise

    finally:
        veritabani.close()


if __name__ == "__main__":
    tohum_verilerini_olustur()
