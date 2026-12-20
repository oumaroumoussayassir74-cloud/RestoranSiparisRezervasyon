
from datetime import datetime, date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class SiparisKalemiEkle(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    urun_id: int = Field(gt=0)
    adet: int = Field(gt=0, le=100)


class SiparisKalemiCevap(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True
    )

    id: int
    urun_id: int
    adet: int
    birim_fiyat: Decimal


class SiparisCevap(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True
    )

    id: int
    kullanici_id: int
    olusturma_zamani: datetime
    durum: str
    toplam_tutar: Decimal = Field(
        validation_alias="toplam",
        serialization_alias="toplamTutar"
    )
    kalemler: list[SiparisKalemiCevap] = Field(default_factory=list)


class SiparisDurumGuncelle(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    yeni_durum: str


# E6 - Günlük satış raporu modelleri

class UrunSatisRaporu(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    urun_id: int
    urun_adi: str
    satilan_adet: int
    toplam_gelir: Decimal


class GunlukSatisRaporu(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    tarih: date
    toplam_gelir: Decimal
    siparis_sayisi: int
    en_cok_satilan_urunler: list[UrunSatisRaporu] = Field(
        default_factory=list
    )
