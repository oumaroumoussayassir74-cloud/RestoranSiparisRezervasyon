
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.veritabani import veritabani_baglantisi
from app.modeller.modeller import Kategori, Urun
from app.semalar.menu import (
    KategoriOlustur,
    KategoriCevap,
    UrunOlustur,
    UrunGuncelle,
    UrunCevap,
    MevcutGuncelle
)
from app.guvenlik import rol_gerekli


router = APIRouter(tags=["Menü ve Ürün Yönetimi"])


@router.get("/menu", response_model=list[KategoriCevap])
def menu_listele(veritabani: Session = Depends(veritabani_baglantisi)):
    sorgu = (
        select(Kategori)
        .options(selectinload(Kategori.urunler))
        .order_by(Kategori.sira, Kategori.id)
    )

    return veritabani.scalars(sorgu).all()


@router.post(
    "/kategoriler",
    response_model=KategoriCevap,
    status_code=status.HTTP_201_CREATED
)
def kategori_olustur(
    girdi: KategoriOlustur,
    veritabani: Session = Depends(veritabani_baglantisi),
    personel=Depends(rol_gerekli("personel"))
):
    mevcut_kategori = veritabani.scalar(
        select(Kategori).where(Kategori.ad == girdi.ad)
    )

    if mevcut_kategori:
        raise HTTPException(
            status_code=409,
            detail="Bu kategori zaten mevcut."
        )

    kategori = Kategori(
        ad=girdi.ad,
        sira=girdi.sira
    )

    veritabani.add(kategori)

    try:
        veritabani.commit()
        veritabani.refresh(kategori)
    except IntegrityError:
        veritabani.rollback()
        raise HTTPException(
            status_code=409,
            detail="Kategori oluşturulamadı."
        )

    return kategori


@router.post(
    "/urunler",
    response_model=UrunCevap,
    status_code=status.HTTP_201_CREATED
)
def urun_olustur(
    girdi: UrunOlustur,
    veritabani: Session = Depends(veritabani_baglantisi),
    personel=Depends(rol_gerekli("personel"))
):
    kategori = veritabani.scalar(
        select(Kategori).where(Kategori.id == girdi.kategori_id)
    )

    if kategori is None:
        raise HTTPException(
            status_code=404,
            detail="Kategori bulunamadı."
        )

    urun = Urun(
        kategori_id=girdi.kategori_id,
        ad=girdi.ad,
        aciklama=girdi.aciklama,
        fiyat=girdi.fiyat,
        mevcut=True
    )

    veritabani.add(urun)
    veritabani.commit()
    veritabani.refresh(urun)

    return urun


@router.put("/urunler/{urun_id}", response_model=UrunCevap)
def urun_guncelle(
    urun_id: int,
    girdi: UrunGuncelle,
    veritabani: Session = Depends(veritabani_baglantisi),
    personel=Depends(rol_gerekli("personel"))
):
    urun = veritabani.get(Urun, urun_id)

    if urun is None:
        raise HTTPException(
            status_code=404,
            detail="Ürün bulunamadı."
        )

    kategori = veritabani.get(Kategori, girdi.kategori_id)

    if kategori is None:
        raise HTTPException(
            status_code=404,
            detail="Kategori bulunamadı."
        )

    urun.kategori_id = girdi.kategori_id
    urun.ad = girdi.ad
    urun.aciklama = girdi.aciklama
    urun.fiyat = girdi.fiyat

    veritabani.commit()
    veritabani.refresh(urun)

    return urun


@router.patch("/urunler/{urun_id}/mevcut", response_model=UrunCevap)
def urun_mevcudiyetini_guncelle(
    urun_id: int,
    girdi: MevcutGuncelle,
    veritabani: Session = Depends(veritabani_baglantisi),
    personel=Depends(rol_gerekli("personel"))
):
    urun = veritabani.get(Urun, urun_id)

    if urun is None:
        raise HTTPException(
            status_code=404,
            detail="Ürün bulunamadı."
        )

    urun.mevcut = girdi.mevcut

    veritabani.commit()
    veritabani.refresh(urun)

    return urun
