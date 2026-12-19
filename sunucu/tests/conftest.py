import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import uygulama
from app.veritabani import VeritabaniTabani, veritabani_baglantisi
from app.modeller.modeller import Kullanici, Kategori, Urun, Masa
from app.guvenlik import sifre_ozeti_olustur, erisim_tokeni_olustur


@pytest.fixture
def test_ortami():
    motor = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )

    TestOturumu = sessionmaker(
        bind=motor,
        autoflush=False,
        autocommit=False
    )

    VeritabaniTabani.metadata.create_all(bind=motor)

    veritabani = TestOturumu()

    musteri = Kullanici(
        kullanici_adi="test_musteri",
        sifre_ozeti=sifre_ozeti_olustur("Test12345"),
        rol="musteri"
    )

    diger_musteri = Kullanici(
        kullanici_adi="diger_musteri",
        sifre_ozeti=sifre_ozeti_olustur("Test12345"),
        rol="musteri"
    )

    personel = Kullanici(
        kullanici_adi="test_personel",
        sifre_ozeti=sifre_ozeti_olustur("Test12345"),
        rol="personel"
    )

    kategori = Kategori(
        ad="Test Yemekleri",
        sira=1
    )

    veritabani.add_all([
        musteri,
        diger_musteri,
        personel,
        kategori
    ])

    veritabani.commit()

    veritabani.refresh(musteri)
    veritabani.refresh(diger_musteri)
    veritabani.refresh(personel)
    veritabani.refresh(kategori)

    urun = Urun(
        kategori_id=kategori.id,
        ad="Test Izgara Tavuk",
        aciklama="Test ürünü",
        fiyat=220,
        mevcut=True
    )

    satista_olmayan_urun = Urun(
        kategori_id=kategori.id,
        ad="Test Menemen",
        aciklama="Satışta olmayan ürün",
        fiyat=175,
        mevcut=False
    )

    masa = Masa(
        no=1,
        kapasite=4,
        bolum="Test Salonu"
    )

    veritabani.add_all([
        urun,
        satista_olmayan_urun,
        masa
    ])

    veritabani.commit()

    veritabani.refresh(urun)
    veritabani.refresh(satista_olmayan_urun)
    veritabani.refresh(masa)

    kimlikler = {
        "musteri": musteri.id,
        "diger_musteri": diger_musteri.id,
        "personel": personel.id,
        "urun": urun.id,
        "satista_olmayan_urun": satista_olmayan_urun.id,
        "masa": masa.id
    }

    def test_veritabani_baglantisi():
        try:
            yield veritabani
        finally:
            pass

    uygulama.dependency_overrides[
        veritabani_baglantisi
    ] = test_veritabani_baglantisi

    with TestClient(uygulama) as istemci:
        yield {
            "istemci": istemci,
            "kimlikler": kimlikler,
            "musteri_baslik": {
                "Authorization": (
                    "Bearer " +
                    erisim_tokeni_olustur(musteri.id)
                )
            },
            "diger_musteri_baslik": {
                "Authorization": (
                    "Bearer " +
                    erisim_tokeni_olustur(diger_musteri.id)
                )
            },
            "personel_baslik": {
                "Authorization": (
                    "Bearer " +
                    erisim_tokeni_olustur(personel.id)
                )
            }
        }

    uygulama.dependency_overrides.clear()
    veritabani.close()
    motor.dispose()


@pytest.fixture
def istemci(test_ortami):
    return test_ortami["istemci"]


@pytest.fixture
def kimlikler(test_ortami):
    return test_ortami["kimlikler"]


@pytest.fixture
def musteri_baslik(test_ortami):
    return test_ortami["musteri_baslik"]


@pytest.fixture
def diger_musteri_baslik(test_ortami):
    return test_ortami["diger_musteri_baslik"]


@pytest.fixture
def personel_baslik(test_ortami):
    return test_ortami["personel_baslik"]
