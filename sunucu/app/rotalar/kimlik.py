
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.veritabani import veritabani_baglantisi
from app.modeller.modeller import Kullanici
from app.semalar.kullanici import (
    KullaniciKayit,
    KullaniciCevap,
    TokenCevap
)
from app.guvenlik import (
    sifre_ozeti_olustur,
    sifre_dogrula,
    erisim_tokeni_olustur,
    giris_yapan_kullanici
)


router = APIRouter(
    prefix="/auth",
    tags=["Kimlik ve Kullanici Islemleri"]
)


# Yeni müşteri kaydı
@router.post(
    "/kayit",
    response_model=KullaniciCevap,
    status_code=status.HTTP_201_CREATED
)
def kullanici_kayit(
    girdi: KullaniciKayit,
    veritabani: Session = Depends(veritabani_baglantisi)
):
    sorgu = select(Kullanici).where(
        Kullanici.kullanici_adi == girdi.kullanici_adi
    )

    mevcut_kullanici = veritabani.scalar(sorgu)

    if mevcut_kullanici is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Bu kullanici adi zaten kullaniliyor."
        )

    yeni_kullanici = Kullanici(
        kullanici_adi=girdi.kullanici_adi,
        sifre_ozeti=sifre_ozeti_olustur(girdi.sifre),
        rol="musteri"
    )

    veritabani.add(yeni_kullanici)

    try:
        veritabani.commit()
        veritabani.refresh(yeni_kullanici)

    except IntegrityError:
        veritabani.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Bu kullanici adi zaten kullaniliyor."
        )

    return yeni_kullanici


# OAuth2 formu ile giriş
@router.post(
    "/token",
    response_model=TokenCevap
)
def kullanici_giris(
    form: OAuth2PasswordRequestForm = Depends(),
    veritabani: Session = Depends(veritabani_baglantisi)
):
    sorgu = select(Kullanici).where(
        Kullanici.kullanici_adi == form.username
    )

    kullanici = veritabani.scalar(sorgu)

    if (
        kullanici is None
        or not sifre_dogrula(form.password, kullanici.sifre_ozeti)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Kullanici adi veya sifre hatali.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    token = erisim_tokeni_olustur(kullanici.id)

    return {
        "access_token": token,
        "token_type": "bearer"
    }


# Giriş yapan kullanıcının bilgilerini getir
@router.get(
    "/ben",
    response_model=KullaniciCevap
)
def kullanici_bilgilerim(
    kullanici: Kullanici = Depends(giris_yapan_kullanici)
):
    return kullanici
