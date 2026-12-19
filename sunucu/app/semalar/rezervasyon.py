
from datetime import date

from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.alias_generators import to_camel


class RezervasyonOlustur(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    tarih: date
    saat_dilimi: str
    kisi_sayisi: int = Field(gt=0, le=20)

    @field_validator("tarih")
    @classmethod
    def tarih_kontrol(cls, deger):
        if deger < date.today():
            raise ValueError("Geçmiş tarih için rezervasyon yapılamaz.")
        return deger

    @field_validator("saat_dilimi")
    @classmethod
    def saat_kontrol(cls, deger):
        izinli_saatler = ["12:00", "13:30", "19:00", "20:30"]

        if deger not in izinli_saatler:
            raise ValueError("Geçersiz rezervasyon saat dilimi.")

        return deger


class RezervasyonCevap(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True
    )

    id: int
    masa_id: int
    kullanici_id: int
    tarih: date
    saat_dilimi: str
    kisi_sayisi: int
    durum: str


class MasaOlustur(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    no: int = Field(gt=0)
    kapasite: int = Field(gt=0, le=20)
    bolum: str = Field(min_length=2, max_length=50)
