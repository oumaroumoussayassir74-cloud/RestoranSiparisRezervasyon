from datetime import date, datetime, time, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.orm import Session, selectinload

from app.veritabani import veritabani_baglantisi
from app.modeller.modeller import Siparis, SiparisKalemi, Urun
from app.guvenlik import rol_gerekli
from app.semalar.siparis import (
    SiparisCevap,
    SiparisKalemiEkle,
    SiparisDurumGuncelle,
    GunlukSatisRaporu,
    UrunSatisRaporu
)


router = APIRouter(tags=["Siparişler"])


def siparis_getir(veritabani: Session, siparis_id: int):
    sorgu = (
        select(Siparis)
        .options(selectinload(Siparis.kalemler))
        .where(Siparis.id == siparis_id)
    )
    return veritabani.scalar(sorgu)


# 1. MÜŞTERİ İÇİN BOŞ TASLAK SİPARİŞ OLUŞTUR
@router.post(
    "/siparisler",
    response_model=SiparisCevap,
    status_code=status.HTTP_201_CREATED
)
def siparis_olustur(
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("musteri"))
):
    siparis = Siparis(
        kullanici_id=kullanici.id,
        durum="taslak",
        toplam=0
    )

    veritabani.add(siparis)
    veritabani.commit()
    veritabani.refresh(siparis)

    return siparis_getir(veritabani, siparis.id)


# 2. TASLAK SİPARİŞE ÜRÜN EKLE
@router.post(
    "/siparisler/{siparis_id}/kalemler",
    response_model=SiparisCevap
)
def siparise_urun_ekle(
    siparis_id: int,
    veri: SiparisKalemiEkle,
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("musteri"))
):
    siparis = siparis_getir(veritabani, siparis_id)

    if siparis is None:
        raise HTTPException(
            status_code=404,
            detail="Sipariş bulunamadı."
        )

    if siparis.kullanici_id != kullanici.id:
        raise HTTPException(
            status_code=403,
            detail="Bu sipariş size ait değil."
        )

    if siparis.durum != "taslak":
        raise HTTPException(
            status_code=409,
            detail="Yalnızca taslak siparişe ürün eklenebilir."
        )

    urun = veritabani.get(Urun, veri.urun_id)

    if urun is None:
        raise HTTPException(
            status_code=404,
            detail="Ürün bulunamadı."
        )

    if not urun.mevcut:
        raise HTTPException(
            status_code=409,
            detail="Bu ürün şu anda satışta değil."
        )

    mevcut_kalem = next(
        (
            kalem for kalem in siparis.kalemler
            if kalem.urun_id == urun.id
        ),
        None
    )

    if mevcut_kalem:
        if mevcut_kalem.adet + veri.adet > 100:
            raise HTTPException(
                status_code=422,
                detail="Bir üründen en fazla 100 adet sipariş edilebilir."
            )

        mevcut_kalem.adet += veri.adet
    else:
        yeni_kalem = SiparisKalemi(
            siparis_id=siparis.id,
            urun_id=urun.id,
            adet=veri.adet,
            birim_fiyat=0
        )
        veritabani.add(yeni_kalem)

    try:
        veritabani.commit()
    except Exception:
        veritabani.rollback()
        raise

    return siparis_getir(veritabani, siparis.id)


# 3. TASLAK SİPARİŞİ ONAYLA
@router.post(
    "/siparisler/{siparis_id}/onayla",
    response_model=SiparisCevap
)
def siparis_onayla(
    siparis_id: int,
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("musteri"))
):
    try:
        siparis = siparis_getir(veritabani, siparis_id)

        if siparis is None:
            raise HTTPException(
                status_code=404,
                detail="Sipariş bulunamadı."
            )

        if siparis.kullanici_id != kullanici.id:
            raise HTTPException(
                status_code=403,
                detail="Bu sipariş size ait değil."
            )

        if siparis.durum != "taslak":
            raise HTTPException(
                status_code=409,
                detail="Bu sipariş daha önce oluşturulmuş veya onaylanmış."
            )

        if not siparis.kalemler:
            raise HTTPException(
                status_code=409,
                detail="Boş sipariş onaylanamaz."
            )

        toplam = 0

        for kalem in siparis.kalemler:
            urun = veritabani.get(Urun, kalem.urun_id)

            if urun is None:
                raise HTTPException(
                    status_code=404,
                    detail="Siparişteki ürünlerden biri bulunamadı."
                )

            if not urun.mevcut:
                raise HTTPException(
                    status_code=409,
                    detail=f"{urun.ad} şu anda satışta değil."
                )

            # Fiyatı istemciden değil, veritabanından al.
            kalem.birim_fiyat = urun.fiyat
            toplam += urun.fiyat * kalem.adet

        siparis.toplam = toplam
        siparis.durum = "alindi"

        veritabani.commit()

        return siparis_getir(veritabani, siparis.id)

    except Exception:
        veritabani.rollback()
        raise


# 4. SİPARİŞ DURUMUNU GÜNCELLE VEYA MÜŞTERİ SİPARİŞİNİ İPTAL ETSİN
@router.patch(
    "/siparisler/{siparis_id}/durum",
    response_model=SiparisCevap
)
def siparis_durumunu_guncelle(
    siparis_id: int,
    veri: SiparisDurumGuncelle,
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("musteri", "personel"))
):
    siparis = siparis_getir(veritabani, siparis_id)

    if siparis is None:
        raise HTTPException(
            status_code=404,
            detail="Sipariş bulunamadı."
        )

    if kullanici.rol == "musteri":
        if siparis.kullanici_id != kullanici.id:
            raise HTTPException(
                status_code=403,
                detail="Bu sipariş size ait değil."
            )

        if siparis.durum != "alindi" or veri.yeni_durum != "iptal":
            raise HTTPException(
                status_code=409,
                detail="Müşteri yalnızca alınmış siparişi iptal edebilir."
            )

    elif kullanici.rol == "personel":
        izinli_gecisler = {
            "alindi": "hazirlaniyor",
            "hazirlaniyor": "hazir",
            "hazir": "teslim"
        }

        beklenen_durum = izinli_gecisler.get(siparis.durum)

        if beklenen_durum != veri.yeni_durum:
            raise HTTPException(
                status_code=409,
                detail="Geçersiz sipariş durum geçişi."
            )

    siparis.durum = veri.yeni_durum

    veritabani.commit()

    return siparis_getir(veritabani, siparis.id)


# 5. MÜŞTERİNİN KENDİ SİPARİŞLERİNİ LİSTELE
@router.get(
    "/siparislerim",
    response_model=list[SiparisCevap]
)
def siparislerimi_getir(
    sayfa: int = Query(default=1, ge=1),
    boyut: int = Query(default=10, ge=1, le=100),
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("musteri"))
):
    sorgu = (
        select(Siparis)
        .options(selectinload(Siparis.kalemler))
        .where(Siparis.kullanici_id == kullanici.id)
        .order_by(Siparis.olusturma_zamani.desc())
        .offset((sayfa - 1) * boyut)
        .limit(boyut)
    )

    return list(veritabani.scalars(sorgu).all())


# 6. PERSONELİN AKTİF SİPARİŞLERİNİ LİSTELE
@router.get(
    "/siparisler",
    response_model=list[SiparisCevap]
)
def aktif_siparisleri_getir(
    sayfa: int = Query(default=1, ge=1),
    boyut: int = Query(default=10, ge=1, le=100),
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("personel"))
):
    sorgu = (
        select(Siparis)
        .options(selectinload(Siparis.kalemler))
        .where(
            Siparis.durum.in_([
                "alindi",
                "hazirlaniyor",
                "hazir"
            ])
        )
        .order_by(Siparis.olusturma_zamani.asc())
        .offset((sayfa - 1) * boyut)
        .limit(boyut)
    )

    return list(veritabani.scalars(sorgu).all())


# 7. PERSONELİN TAMAMLANAN VE İPTAL EDİLEN SİPARİŞLERİ
@router.get(
    "/siparisler/gecmis",
    response_model=list[SiparisCevap]
)
def personel_siparis_gecmisi(
    sayfa: int = Query(default=1, ge=1),
    boyut: int = Query(default=10, ge=1, le=100),
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("personel"))
):
    sorgu = (
        select(Siparis)
        .options(selectinload(Siparis.kalemler))
        .where(Siparis.durum.in_(["teslim", "iptal"]))
        .order_by(Siparis.olusturma_zamani.desc(), Siparis.id.desc())
        .offset((sayfa - 1) * boyut)
        .limit(boyut)
    )
    return list(veritabani.scalars(sorgu).all())


# 8. E6 - PERSONEL İÇİN GÜNLÜK SATIŞ RAPORU
@router.get(
    "/raporlar/gunluk-satis",
    response_model=GunlukSatisRaporu
)
def gunluk_satis_raporu(
    tarih: date | None = Query(default=None),
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("personel"))
):
    rapor_tarihi = tarih or date.today()

    baslangic = datetime.combine(
        rapor_tarihi,
        time.min
    )

    bitis = baslangic + timedelta(days=1)

    # Yalnızca teslim edilmiş siparişlerin toplam geliri.
    toplam_gelir_sorgusu = select(
        func.coalesce(func.sum(Siparis.toplam), 0)
    ).where(
        Siparis.durum == "teslim",
        Siparis.olusturma_zamani >= baslangic,
        Siparis.olusturma_zamani < bitis
    )

    toplam_gelir = veritabani.scalar(
        toplam_gelir_sorgusu
    )

    # İlgili gündeki teslim edilmiş sipariş sayısı.
    siparis_sayisi_sorgusu = select(
        func.count(Siparis.id)
    ).where(
        Siparis.durum == "teslim",
        Siparis.olusturma_zamani >= baslangic,
        Siparis.olusturma_zamani < bitis
    )

    siparis_sayisi = veritabani.scalar(
        siparis_sayisi_sorgusu
    )

    # En çok satılan 5 ürün.
    urun_satis_sorgusu = (
        select(
            Urun.id,
            Urun.ad,
            func.sum(SiparisKalemi.adet).label("satilan_adet"),
            func.sum(
                SiparisKalemi.adet * SiparisKalemi.birim_fiyat
            ).label("toplam_gelir")
        )
        .join(
            SiparisKalemi,
            SiparisKalemi.urun_id == Urun.id
        )
        .join(
            Siparis,
            Siparis.id == SiparisKalemi.siparis_id
        )
        .where(
            Siparis.durum == "teslim",
            Siparis.olusturma_zamani >= baslangic,
            Siparis.olusturma_zamani < bitis
        )
        .group_by(Urun.id, Urun.ad)
        .order_by(
            func.sum(SiparisKalemi.adet).desc(),
            func.sum(
                SiparisKalemi.adet * SiparisKalemi.birim_fiyat
            ).desc()
        )
        .limit(5)
    )

    urun_satis_sonuclari = veritabani.execute(
        urun_satis_sorgusu
    ).all()

    en_cok_satilan_urunler = [
        UrunSatisRaporu(
            urun_id=sonuc.id,
            urun_adi=sonuc.ad,
            satilan_adet=sonuc.satilan_adet,
            toplam_gelir=sonuc.toplam_gelir
        )
        for sonuc in urun_satis_sonuclari
    ]

    return GunlukSatisRaporu(
        tarih=rapor_tarihi,
        toplam_gelir=toplam_gelir,
        siparis_sayisi=siparis_sayisi,
        en_cok_satilan_urunler=en_cok_satilan_urunler
    )
