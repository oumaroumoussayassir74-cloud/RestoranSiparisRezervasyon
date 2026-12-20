
def test_yeni_kullanici_kaydi(istemci):
    cevap = istemci.post(
        "/auth/kayit",
        json={
            "kullaniciAdi": "yeni_test_kullanici",
            "sifre": "YeniTest12345"
        }
    )

    assert cevap.status_code == 201

    veri = cevap.json()

    assert veri["kullaniciAdi"] == "yeni_test_kullanici"
    assert veri["rol"] == "musteri"
    assert "sifre" not in veri
    assert "sifreOzeti" not in veri


def test_ayni_kullanici_adiyla_ikinci_kayit_engellenir(istemci):
    cevap = istemci.post(
        "/auth/kayit",
        json={
            "kullaniciAdi": "test_musteri",
            "sifre": "YeniTest12345"
        }
    )

    assert cevap.status_code == 409


def test_dogru_bilgilerle_giris_yapilir(istemci):
    cevap = istemci.post(
        "/auth/token",
        data={
            "username": "test_musteri",
            "password": "Test12345"
        }
    )

    assert cevap.status_code == 200

    veri = cevap.json()

    assert "access_token" in veri
    assert veri["token_type"] == "bearer"


def test_yanlis_sifreyle_giris_engellenir(istemci):
    cevap = istemci.post(
        "/auth/token",
        data={
            "username": "test_musteri",
            "password": "YanlisSifre123"
        }
    )

    assert cevap.status_code == 401
    assert cevap.headers.get("www-authenticate") == "Bearer"


def test_giris_yapan_kullanici_bilgilerini_gorur(
    istemci,
    musteri_baslik
):
    cevap = istemci.get(
        "/auth/ben",
        headers=musteri_baslik
    )

    assert cevap.status_code == 200

    veri = cevap.json()

    assert veri["kullaniciAdi"] == "test_musteri"
    assert veri["rol"] == "musteri"
    assert "sifre" not in veri
    assert "sifreOzeti" not in veri


def test_gecersiz_token_ile_kullanici_bilgisi_alinamaz(istemci):
    cevap = istemci.get(
        "/auth/ben",
        headers={
            "Authorization": "Bearer gecersiz_token"
        }
    )

    assert cevap.status_code == 401
