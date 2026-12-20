
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.veritabani import VeritabaniTabani


# 1. KULLANICILAR
class Kullanici(VeritabaniTabani):
    __tablename__ = "kullanicilar"

    __table_args__ = (
        CheckConstraint(
            "rol IN ('musteri', 'personel')",
            name="ck_kullanici_rol"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    kullanici_adi: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False, index=True
    )
    sifre_ozeti: Mapped[str] = mapped_column(String(255), nullable=False)
    rol: Mapped[str] = mapped_column(
        String(20), nullable=False, default="musteri"
    )

    siparisler: Mapped[list["Siparis"]] = relationship(
        back_populates="kullanici"
    )
    rezervasyonlar: Mapped[list["Rezervasyon"]] = relationship(
        back_populates="kullanici"
    )


# 2. KATEGORILER
class Kategori(VeritabaniTabani):
    __tablename__ = "kategoriler"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    ad: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    sira: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    urunler: Mapped[list["Urun"]] = relationship(
        back_populates="kategori"
    )


# 3. URUNLER
class Urun(VeritabaniTabani):
    __tablename__ = "urunler"

    __table_args__ = (
        CheckConstraint("fiyat >= 0", name="ck_urun_fiyat"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategoriler.id"), nullable=False
    )
    ad: Mapped[str] = mapped_column(String(150), nullable=False)
    aciklama: Mapped[str | None] = mapped_column(Text, nullable=True)
    fiyat: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False
    )
    mevcut: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True
    )

    kategori: Mapped["Kategori"] = relationship(
        back_populates="urunler"
    )
    siparis_kalemleri: Mapped[list["SiparisKalemi"]] = relationship(
        back_populates="urun"
    )


# 4. SIPARISLER
class Siparis(VeritabaniTabani):
    __tablename__ = "siparisler"

    __table_args__ = (
        CheckConstraint(
            "durum IN ('taslak', 'alindi', 'hazirlaniyor', "
            "'hazir', 'teslim', 'iptal')",
            name="ck_siparis_durum"
        ),
        CheckConstraint("toplam >= 0", name="ck_siparis_toplam"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    kullanici_id: Mapped[int] = mapped_column(
        ForeignKey("kullanicilar.id"), nullable=False
    )
    olusturma_zamani: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now()
    )
    durum: Mapped[str] = mapped_column(
        String(30), nullable=False, default="taslak"
    )
    toplam: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False, default=Decimal("0.00")
    )

    kullanici: Mapped["Kullanici"] = relationship(
        back_populates="siparisler"
    )
    kalemler: Mapped[list["SiparisKalemi"]] = relationship(
        back_populates="siparis",
        cascade="all, delete-orphan"
    )


# 5. SIPARIS KALEMLERI
class SiparisKalemi(VeritabaniTabani):
    __tablename__ = "siparis_kalemleri"

    __table_args__ = (
        CheckConstraint("adet > 0", name="ck_siparis_kalemi_adet"),
        CheckConstraint("birim_fiyat >= 0", name="ck_siparis_kalemi_fiyat"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    siparis_id: Mapped[int] = mapped_column(
        ForeignKey("siparisler.id"), nullable=False
    )
    urun_id: Mapped[int] = mapped_column(
        ForeignKey("urunler.id"), nullable=False
    )
    adet: Mapped[int] = mapped_column(Integer, nullable=False)
    birim_fiyat: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False
    )

    siparis: Mapped["Siparis"] = relationship(
        back_populates="kalemler"
    )
    urun: Mapped["Urun"] = relationship(
        back_populates="siparis_kalemleri"
    )


# 6. MASALAR
class Masa(VeritabaniTabani):
    __tablename__ = "masalar"

    __table_args__ = (
        CheckConstraint("kapasite > 0", name="ck_masa_kapasite"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    no: Mapped[int] = mapped_column(Integer, unique=True, nullable=False)
    kapasite: Mapped[int] = mapped_column(Integer, nullable=False)
    bolum: Mapped[str] = mapped_column(String(100), nullable=False)

    rezervasyonlar: Mapped[list["Rezervasyon"]] = relationship(
        back_populates="masa"
    )


# 7. REZERVASYONLAR
class Rezervasyon(VeritabaniTabani):
    __tablename__ = "rezervasyonlar"

    __table_args__ = (
        CheckConstraint(
            "saat_dilimi IN ('12:00', '13:30', '19:00', '20:30')",
            name="ck_rezervasyon_saat"
        ),
        CheckConstraint("kisi_sayisi > 0", name="ck_rezervasyon_kisi"),
        CheckConstraint(
            "durum IN ('aktif', 'iptal')",
            name="ck_rezervasyon_durum"
        ),
        Index(
            "uq_aktif_rezervasyon_masa_tarih_saat",
            "masa_id",
            "tarih",
            "saat_dilimi",
            unique=True,
            sqlite_where=text("durum = 'aktif'")
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    masa_id: Mapped[int] = mapped_column(
        ForeignKey("masalar.id"), nullable=False
    )
    kullanici_id: Mapped[int] = mapped_column(
        ForeignKey("kullanicilar.id"), nullable=False
    )
    tarih: Mapped[datetime.date] = mapped_column(Date, nullable=False)
    saat_dilimi: Mapped[str] = mapped_column(String(5), nullable=False)
    kisi_sayisi: Mapped[int] = mapped_column(Integer, nullable=False)
    durum: Mapped[str] = mapped_column(
        String(20), nullable=False, default="aktif"
    )

    masa: Mapped["Masa"] = relationship(
        back_populates="rezervasyonlar"
    )
    kullanici: Mapped["Kullanici"] = relationship(
        back_populates="rezervasyonlar"
    )
