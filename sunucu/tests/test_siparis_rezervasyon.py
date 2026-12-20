
from datetime import date, timedelta
from decimal import Decimal


# ============================================================
# SIPARIS TESTLERI
# ============================================================

def test_musteri_bos_siparis_olusturabilir(
    istemci,
    musteri_baslik
):
    cevap = istemci.post(
        "/siparisler",
        headers=musteri_baslik
    )

    assert cevap.status_code == 201

    veri = cevap.json()

    assert veri["durum"] == "taslak"
    assert Decimal(str(veri["toplamTutar"])) == Decimal("0")


def test_giris_yapmadan_siparis_olusturulamaz(istemci):
    cevap = istemci.post("/siparisler")

    assert cevap.status_code == 401


def test_personel_musteri_siparisi_olusturamaz(
    istemci,
    personel_baslik
):
    cevap = istemci.post(
        "/siparisler",
        headers=personel_baslik
    )

    assert cevap.status_code == 403


def test_musteri_siparise_urun_ekleyebilir(
    istemci,
    musteri_baslik,
    kimlikler
):
    siparis = istemci.post(
        "/siparisler",
        headers=musteri_baslik
    ).json()

    cevap = istemci.post(
        f"/siparisler/{siparis['id']}/kalemler",
        headers=musteri_baslik,
        json={
            "urunId": kimlikler["urun"],
            "adet": 2
        }
    )

    assert cevap.status_code == 200

    veri = cevap.json()

    assert len(veri["kalemler"]) == 1
    assert veri["kalemler"][0]["adet"] == 2


def test_baska_musterinin_siparisine_urun_eklenemez(
    istemci,
    musteri_baslik,
    diger_musteri_baslik,
    kimlikler
):
    siparis = istemci.post(
        "/siparisler",
        headers=musteri_baslik
    ).json()

    cevap = istemci.post(
        f"/siparisler/{siparis['id']}/kalemler",
        headers=diger_musteri_baslik,
        json={
            "urunId": kimlikler["urun"],
            "adet": 1
        }
    )

    assert cevap.status_code == 403


def test_satis_disindaki_urun_siparise_eklenemez(
    istemci,
    musteri_baslik,
    kimlikler
):
    siparis = istemci.post(
        "/siparisler",
        headers=musteri_baslik
    ).json()

    cevap = istemci.post(
        f"/siparisler/{siparis['id']}/kalemler",
        headers=musteri_baslik,
        json={
            "urunId": kimlikler["satista_olmayan_urun"],
            "adet": 1
        }
    )

    assert cevap.status_code == 409


def test_bos_siparis_onaylanamaz(
    istemci,
    musteri_baslik
):
    siparis = istemci.post(
        "/siparisler",
        headers=musteri_baslik
    ).json()

    cevap = istemci.post(
        f"/siparisler/{siparis['id']}/onayla",
        headers=musteri_baslik
    )

    assert cevap.status_code == 409


def test_siparis_onayinda_fiyat_veritabanindan_hesaplanir(
    istemci,
    musteri_baslik,
    kimlikler
):
    siparis = istemci.post(
        "/siparisler",
        headers=musteri_baslik
    ).json()

    ekleme = istemci.post(
        f"/siparisler/{siparis['id']}/kalemler",
        headers=musteri_baslik,
        json={
            "urunId": kimlikler["urun"],
            "adet": 2
        }
    )

    assert ekleme.status_code == 200

    cevap = istemci.post(
        f"/siparisler/{siparis['id']}/onayla",
        headers=musteri_baslik
    )

    assert cevap.status_code == 200

    veri = cevap.json()

    assert veri["durum"] == "alindi"
    assert Decimal(str(veri["toplamTutar"])) == Decimal("440.00")
    assert Decimal(
        str(veri["kalemler"][0]["birimFiyat"])
    ) == Decimal("220.00")


def test_musteri_kendi_siparisini_iptal_edebilir(
    istemci,
    musteri_baslik,
    kimlikler
):
    siparis = istemci.post(
        "/siparisler",
        headers=musteri_baslik
    ).json()

    istemci.post(
        f"/siparisler/{siparis['id']}/kalemler",
        headers=musteri_baslik,
        json={
            "urunId": kimlikler["urun"],
            "adet": 1
        }
    )

    istemci.post(
        f"/siparisler/{siparis['id']}/onayla",
        headers=musteri_baslik
    )

    cevap = istemci.patch(
        f"/siparisler/{siparis['id']}/durum",
        headers=musteri_baslik,
        json={"yeniDurum": "iptal"}
    )

    assert cevap.status_code == 200
    assert cevap.json()["durum"] == "iptal"


def test_personel_siparis_durumlarini_sirasiyle_degistirebilir(
    istemci,
    musteri_baslik,
    personel_baslik,
    kimlikler
):
    siparis = istemci.post(
        "/siparisler",
        headers=musteri_baslik
    ).json()

    istemci.post(
        f"/siparisler/{siparis['id']}/kalemler",
        headers=musteri_baslik,
        json={
            "urunId": kimlikler["urun"],
            "adet": 1
        }
    )

    istemci.post(
        f"/siparisler/{siparis['id']}/onayla",
        headers=musteri_baslik
    )

    for durum in ["hazirlaniyor", "hazir", "teslim"]:
        cevap = istemci.patch(
            f"/siparisler/{siparis['id']}/durum",
            headers=personel_baslik,
            json={"yeniDurum": durum}
        )

        assert cevap.status_code == 200
        assert cevap.json()["durum"] == durum


def test_gecersiz_siparis_durum_gecisi_reddedilir(
    istemci,
    musteri_baslik,
    personel_baslik,
    kimlikler
):
    siparis = istemci.post(
        "/siparisler",
        headers=musteri_baslik
    ).json()

    istemci.post(
        f"/siparisler/{siparis['id']}/kalemler",
        headers=musteri_baslik,
        json={
            "urunId": kimlikler["urun"],
            "adet": 1
        }
    )

    istemci.post(
        f"/siparisler/{siparis['id']}/onayla",
        headers=musteri_baslik
    )

    cevap = istemci.patch(
        f"/siparisler/{siparis['id']}/durum",
        headers=personel_baslik,
        json={"yeniDurum": "teslim"}
    )

    assert cevap.status_code == 409


# ============================================================
# REZERVASYON TESTLERI
# ============================================================

def test_musteri_rezervasyon_olusturabilir(
    istemci,
    musteri_baslik
):
    cevap = istemci.post(
        "/rezervasyonlar",
        headers=musteri_baslik,
        json={
            "tarih": str(date.today() + timedelta(days=1)),
            "saatDilimi": "19:00",
            "kisiSayisi": 2
        }
    )

    assert cevap.status_code == 201

    veri = cevap.json()

    assert veri["durum"] == "aktif"
    assert veri["saatDilimi"] == "19:00"
    assert veri["kisiSayisi"] == 2


def test_giris_yapmadan_rezervasyon_olusturulamaz(istemci):
    cevap = istemci.post(
        "/rezervasyonlar",
        json={
            "tarih": str(date.today() + timedelta(days=1)),
            "saatDilimi": "19:00",
            "kisiSayisi": 2
        }
    )

    assert cevap.status_code == 401


def test_personel_musteri_rezervasyonu_olusturamaz(
    istemci,
    personel_baslik
):
    cevap = istemci.post(
        "/rezervasyonlar",
        headers=personel_baslik,
        json={
            "tarih": str(date.today() + timedelta(days=1)),
            "saatDilimi": "19:00",
            "kisiSayisi": 2
        }
    )

    assert cevap.status_code == 403


def test_ayni_masa_icin_cakisan_rezervasyon_yapilamaz(
    istemci,
    musteri_baslik,
    diger_musteri_baslik
):
    govde = {
        "tarih": str(date.today() + timedelta(days=1)),
        "saatDilimi": "19:00",
        "kisiSayisi": 2
    }

    ilk_cevap = istemci.post(
        "/rezervasyonlar",
        headers=musteri_baslik,
        json=govde
    )

    assert ilk_cevap.status_code == 201

    ikinci_cevap = istemci.post(
        "/rezervasyonlar",
        headers=diger_musteri_baslik,
        json=govde
    )

    assert ikinci_cevap.status_code == 409


def test_gecmis_tarihe_rezervasyon_yapilamaz(
    istemci,
    musteri_baslik
):
    cevap = istemci.post(
        "/rezervasyonlar",
        headers=musteri_baslik,
        json={
            "tarih": str(date.today() - timedelta(days=1)),
            "saatDilimi": "19:00",
            "kisiSayisi": 2
        }
    )

    assert cevap.status_code == 422


def test_musteri_kendi_rezervasyonunu_iptal_edebilir(
    istemci,
    musteri_baslik
):
    rezervasyon = istemci.post(
        "/rezervasyonlar",
        headers=musteri_baslik,
        json={
            "tarih": str(date.today() + timedelta(days=1)),
            "saatDilimi": "19:00",
            "kisiSayisi": 2
        }
    ).json()

    cevap = istemci.patch(
        f"/rezervasyonlar/{rezervasyon['id']}/iptal",
        headers=musteri_baslik
    )

    assert cevap.status_code == 200
    assert cevap.json()["durum"] == "iptal"


def test_baska_musterinin_rezervasyonu_iptal_edilemez(
    istemci,
    musteri_baslik,
    diger_musteri_baslik
):
    rezervasyon = istemci.post(
        "/rezervasyonlar",
        headers=musteri_baslik,
        json={
            "tarih": str(date.today() + timedelta(days=1)),
            "saatDilimi": "19:00",
            "kisiSayisi": 2
        }
    ).json()

    cevap = istemci.patch(
        f"/rezervasyonlar/{rezervasyon['id']}/iptal",
        headers=diger_musteri_baslik
    )

    assert cevap.status_code == 403


def test_personel_masa_olusturabilir(
    istemci,
    personel_baslik
):
    cevap = istemci.post(
        "/masalar",
        headers=personel_baslik,
        json={
            "no": 2,
            "kapasite": 4,
            "bolum": "Test Bahcesi"
        }
    )

    assert cevap.status_code == 201
    assert cevap.json()["no"] == 2


def test_personel_gunluk_rezervasyonlari_gorebilir(
    istemci,
    musteri_baslik,
    personel_baslik
):
    tarih = date.today() + timedelta(days=1)

    olusturma_cevabi = istemci.post(
        "/rezervasyonlar",
        headers=musteri_baslik,
        json={
            "tarih": str(tarih),
            "saatDilimi": "19:00",
            "kisiSayisi": 2
        }
    )

    assert olusturma_cevabi.status_code == 201

    cevap = istemci.get(
        f"/rezervasyonlar?tarih={tarih}",
        headers=personel_baslik
    )

    assert cevap.status_code == 200
    assert len(cevap.json()) == 1
    assert cevap.json()[0]["tarih"] == str(tarih)


# ============================================================
# E6 - GUNLUK SATIS RAPORU TESTLERI
# ============================================================

def test_personel_gunluk_satis_raporunu_gorebilir(
    istemci,
    musteri_baslik,
    personel_baslik,
    kimlikler
):
    # Musteri siparis olusturur.
    siparis_cevabi = istemci.post(
        "/siparisler",
        headers=musteri_baslik
    )

    assert siparis_cevabi.status_code == 201

    siparis = siparis_cevabi.json()
    siparis_id = siparis["id"]

    # Siparise iki adet urun eklenir.
    ekleme_cevabi = istemci.post(
        f"/siparisler/{siparis_id}/kalemler",
        headers=musteri_baslik,
        json={
            "urunId": kimlikler["urun"],
            "adet": 2
        }
    )

    assert ekleme_cevabi.status_code == 200

    # Siparis onaylanir.
    onay_cevabi = istemci.post(
        f"/siparisler/{siparis_id}/onayla",
        headers=musteri_baslik
    )

    assert onay_cevabi.status_code == 200

    # Personel siparisi teslim durumuna getirir.
    for durum in ["hazirlaniyor", "hazir", "teslim"]:
        durum_cevabi = istemci.patch(
            f"/siparisler/{siparis_id}/durum",
            headers=personel_baslik,
            json={"yeniDurum": durum}
        )

        assert durum_cevabi.status_code == 200

    # Bugunun satis raporu alinir.
    tarih = date.today()

    rapor_cevabi = istemci.get(
        f"/raporlar/gunluk-satis?tarih={tarih}",
        headers=personel_baslik
    )

    assert rapor_cevabi.status_code == 200

    rapor = rapor_cevabi.json()

    assert rapor["tarih"] == str(tarih)
    assert rapor["siparisSayisi"] == 1
    assert Decimal(str(rapor["toplamGelir"])) == Decimal("440.00")

    assert len(rapor["enCokSatilanUrunler"]) == 1

    satilan_urun = rapor["enCokSatilanUrunler"][0]

    assert satilan_urun["urunId"] == kimlikler["urun"]
    assert satilan_urun["satilanAdet"] == 2
    assert Decimal(
        str(satilan_urun["toplamGelir"])
    ) == Decimal("440.00")


def test_musteri_gunluk_satis_raporunu_goremez(
    istemci,
    musteri_baslik
):
    cevap = istemci.get(
        f"/raporlar/gunluk-satis?tarih={date.today()}",
        headers=musteri_baslik
    )

    assert cevap.status_code == 403


def test_satis_olmayan_gun_icin_bos_rapor_doner(
    istemci,
    personel_baslik
):
    # Test veritabaninda siparis bulunmayan gelecek bir tarih secilir.
    tarih = date.today() + timedelta(days=365)

    cevap = istemci.get(
        f"/raporlar/gunluk-satis?tarih={tarih}",
        headers=personel_baslik
    )

    assert cevap.status_code == 200

    rapor = cevap.json()

    assert rapor["tarih"] == str(tarih)
    assert Decimal(str(rapor["toplamGelir"])) == Decimal("0")
    assert rapor["siparisSayisi"] == 0
    assert rapor["enCokSatilanUrunler"] == []
