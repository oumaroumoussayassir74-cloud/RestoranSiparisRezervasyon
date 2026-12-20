
from datetime import date, timedelta

from sqlalchemy import inspect
from sqlalchemy.exc import IntegrityError

from app.modeller.modeller import Rezervasyon


def test_aktif_rezervasyon_icin_benzersiz_indeks_var(test_ortami):
    istemci = test_ortami["istemci"]

    motor = istemci.app.dependency_overrides

    # Test veritabanındaki indeksleri kontrol etmek için
    # SQLAlchemy model tablosunun indeks tanımını inceliyoruz.
    indeksler = inspect(Rezervasyon).local_table.indexes

    indeks = next(
        (
            eleman for eleman in indeksler
            if eleman.name == "uq_aktif_rezervasyon_masa_tarih_saat"
        ),
        None
    )

    assert indeks is not None
    assert indeks.unique is True

    # İndeks yalnızca aktif rezervasyonlara uygulanmalıdır.
    assert indeks.dialect_options["sqlite"]["where"] is not None


def test_iptal_edilen_rezervasyon_yerine_yenisi_olusturulabilir(
    istemci,
    musteri_baslik
):
    tarih = date.today() + timedelta(days=1)

    ilk_cevap = istemci.post(
        "/rezervasyonlar",
        headers=musteri_baslik,
        json={
            "tarih": str(tarih),
            "saatDilimi": "19:00",
            "kisiSayisi": 2
        }
    )

    assert ilk_cevap.status_code == 201

    rezervasyon_id = ilk_cevap.json()["id"]

    iptal_cevabi = istemci.patch(
        f"/rezervasyonlar/{rezervasyon_id}/iptal",
        headers=musteri_baslik
    )

    assert iptal_cevabi.status_code == 200

    yeni_cevap = istemci.post(
        "/rezervasyonlar",
        headers=musteri_baslik,
        json={
            "tarih": str(tarih),
            "saatDilimi": "19:00",
            "kisiSayisi": 2
        }
    )

    assert yeni_cevap.status_code == 201
    assert yeni_cevap.json()["id"] != rezervasyon_id
