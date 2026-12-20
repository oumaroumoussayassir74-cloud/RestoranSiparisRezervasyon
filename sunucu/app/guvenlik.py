
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ayarlar import ayarlar
from app.veritabani import veritabani_baglantisi
from app.modeller.modeller import Kullanici


# OAuth2 giriş adresi
oauth2_sema = OAuth2PasswordBearer(tokenUrl="/auth/token")


# Şifreyi bcrypt ile özetle
def sifre_ozeti_olustur(sifre: str) -> str:
    sifre_baytlari = sifre.encode("utf-8")
    ozet = bcrypt.hashpw(
        sifre_baytlari,
        bcrypt.gensalt()
    )
    return ozet.decode("utf-8")


# Girilen şifreyi kayıtlı özetle karşılaştır
def sifre_dogrula(
    girilen_sifre: str,
    kayitli_ozet: str
) -> bool:
    try:
        return bcrypt.checkpw(
            girilen_sifre.encode("utf-8"),
            kayitli_ozet.encode("utf-8")
        )
    except (ValueError, TypeError):
        return False


# JWT erişim token'ı oluştur
def erisim_tokeni_olustur(kullanici_id: int) -> str:
    simdi = datetime.now(timezone.utc)

    icerik = {
        "sub": str(kullanici_id),
        "iat": simdi,
        "exp": simdi + timedelta(
            minutes=ayarlar.ACCESS_TOKEN_EXPIRE_MINUTES
        )
    }

    return jwt.encode(
        icerik,
        ayarlar.SECRET_KEY,
        algorithm=ayarlar.ALGORITHM
    )


# Token üzerinden giriş yapan kullanıcıyı bul
def giris_yapan_kullanici(
    token: str = Depends(oauth2_sema),
    veritabani: Session = Depends(veritabani_baglantisi)
) -> Kullanici:

    kimlik_hatasi = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Gecersiz veya suresi dolmus giris tokeni.",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        icerik = jwt.decode(
            token,
            ayarlar.SECRET_KEY,
            algorithms=[ayarlar.ALGORITHM]
        )

        kullanici_alt_kimligi = icerik.get("sub")

        if not isinstance(kullanici_alt_kimligi, str):
            raise kimlik_hatasi

        kullanici_id = int(kullanici_alt_kimligi)

        if kullanici_id <= 0:
            raise kimlik_hatasi

    except (jwt.InvalidTokenError, TypeError, ValueError):
        raise kimlik_hatasi

    sorgu = select(Kullanici).where(
        Kullanici.id == kullanici_id
    )

    kullanici = veritabani.scalar(sorgu)

    if kullanici is None:
        raise kimlik_hatasi

    return kullanici


# Belirli rollere izin veren yetki kontrolü
def rol_gerekli(*izinli_roller: str):
    def rol_kontrolu(
        kullanici: Kullanici = Depends(giris_yapan_kullanici)
    ) -> Kullanici:

        if kullanici.rol not in izinli_roller:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Bu islem icin yetkiniz bulunmuyor."
            )

        return kullanici

    return rol_kontrolu
