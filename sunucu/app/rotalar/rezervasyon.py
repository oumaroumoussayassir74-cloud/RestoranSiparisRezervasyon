
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.veritabani import veritabani_baglantisi
from app.modeller.modeller import Masa, Rezervasyon
from app.guvenlik import rol_gerekli
from app.semalar.rezervasyon import (
    RezervasyonOlustur,
    RezervasyonCevap,
    MasaOlustur
)


router = APIRouter(tags=["Rezervasyonlar"])


# 1. PERSONEL YENİ MASA OLUŞTURUR
@router.post(
    "/masalar",
    status_code=status.HTTP_201_CREATED
)
def masa_olustur(
    veri: MasaOlustur,
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("personel"))
):
    mevcut_masa = veritabani.scalar(
        select(Masa).where(Masa.no == veri.no)
    )

    if mevcut_masa:
        raise HTTPException(
            status_code=409,
            detail="Bu masa numarası zaten kullanılıyor."
        )

    masa = Masa(
        no=veri.no,
        kapasite=veri.kapasite,
        bolum=veri.bolum
    )

    veritabani.add(masa)
    veritabani.commit()
    veritabani.refresh(masa)

    return {
        "id": masa.id,
        "no": masa.no,
        "kapasite": masa.kapasite,
        "bolum": masa.bolum
    }


# 2. MÜŞTERİ REZERVASYON OLUŞTURUR
@router.post(
    "/rezervasyonlar",
    response_model=RezervasyonCevap,
    status_code=status.HTTP_201_CREATED
)
def rezervasyon_olustur(
    veri: RezervasyonOlustur,
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("musteri"))
):
    try:
        # SQLite üzerinde yazma kilidini en başta al.
        # Böylece uygun masa kontrolü ve ekleme aynı işlemde yapılır.
        veritabani.connection().exec_driver_sql("BEGIN IMMEDIATE")

        if veri.tarih < date.today():
            raise HTTPException(
                status_code=422,
                detail="Geçmiş tarih için rezervasyon yapılamaz."
            )

        # Kişi sayısına uygun masaları küçükten büyüğe sırala.
        masalar = veritabani.scalars(
            select(Masa)
            .where(Masa.kapasite >= veri.kisi_sayisi)
            .order_by(Masa.kapasite.asc(), Masa.no.asc())
        ).all()

        if not masalar:
            raise HTTPException(
                status_code=409,
                detail="Bu kişi sayısı için uygun masa bulunamadı."
            )

        secilen_masa = None

        for masa in masalar:
            cakisma = veritabani.scalar(
                select(Rezervasyon.id).where(
                    Rezervasyon.masa_id == masa.id,
                    Rezervasyon.tarih == veri.tarih,
                    Rezervasyon.saat_dilimi == veri.saat_dilimi,
                    Rezervasyon.durum == "aktif"
                )
            )

            if cakisma is None:
                secilen_masa = masa
                break

        if secilen_masa is None:
            raise HTTPException(
                status_code=409,
                detail="Bu tarih ve saatte uygun masa bulunmuyor."
            )

        rezervasyon = Rezervasyon(
            masa_id=secilen_masa.id,
            kullanici_id=kullanici.id,
            tarih=veri.tarih,
            saat_dilimi=veri.saat_dilimi,
            kisi_sayisi=veri.kisi_sayisi,
            durum="aktif"
        )

        veritabani.add(rezervasyon)
        veritabani.commit()
        veritabani.refresh(rezervasyon)

        return rezervasyon

    except Exception:
        veritabani.rollback()
        raise


# 3. MÜŞTERİ KENDİ REZERVASYONLARINI GÖRÜR
@router.get(
    "/rezervasyonlarim",
    response_model=list[RezervasyonCevap]
)
def rezervasyonlarimi_getir(
    sayfa: int = Query(default=1, ge=1),
    boyut: int = Query(default=10, ge=1, le=100),
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("musteri"))
):
    sorgu = (
        select(Rezervasyon)
        .where(Rezervasyon.kullanici_id == kullanici.id)
        .order_by(Rezervasyon.tarih.desc())
        .offset((sayfa - 1) * boyut)
        .limit(boyut)
    )

    return list(veritabani.scalars(sorgu).all())


# 4. MÜŞTERİ KENDİ REZERVASYONUNU İPTAL EDER
@router.patch(
    "/rezervasyonlar/{rezervasyon_id}/iptal",
    response_model=RezervasyonCevap
)
def rezervasyon_iptal_et(
    rezervasyon_id: int,
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("musteri"))
):
    rezervasyon = veritabani.get(Rezervasyon, rezervasyon_id)

    if rezervasyon is None:
        raise HTTPException(
            status_code=404,
            detail="Rezervasyon bulunamadı."
        )

    if rezervasyon.kullanici_id != kullanici.id:
        raise HTTPException(
            status_code=403,
            detail="Bu rezervasyon size ait değil."
        )

    if rezervasyon.durum != "aktif":
        raise HTTPException(
            status_code=409,
            detail="Bu rezervasyon zaten iptal edilmiş."
        )

    rezervasyon.durum = "iptal"
    veritabani.commit()
    veritabani.refresh(rezervasyon)

    return rezervasyon


# 5. PERSONEL GÜNLÜK REZERVASYONLARI GÖRÜR
@router.get(
    "/rezervasyonlar",
    response_model=list[RezervasyonCevap]
)
def gunluk_rezervasyonlari_getir(
    tarih: date = Query(default_factory=date.today),
    veritabani: Session = Depends(veritabani_baglantisi),
    kullanici=Depends(rol_gerekli("personel"))
):
    sorgu = (
        select(Rezervasyon)
        .where(
            Rezervasyon.tarih == tarih,
            Rezervasyon.durum == "aktif"
        )
        .order_by(Rezervasyon.saat_dilimi, Rezervasyon.masa_id)
    )

    return list(veritabani.scalars(sorgu).all())
