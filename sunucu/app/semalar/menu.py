
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class UrunCevap(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True
    )

    id: int
    kategori_id: int
    ad: str
    aciklama: str
    fiyat: Decimal
    mevcut: bool


class KategoriOlustur(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    ad: str = Field(min_length=2, max_length=100)
    sira: int = Field(ge=0)


class KategoriCevap(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True
    )

    id: int
    ad: str
    sira: int
    urunler: list[UrunCevap] = []


class UrunOlustur(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    kategori_id: int
    ad: str = Field(min_length=2, max_length=100)
    aciklama: str = Field(max_length=500)
    fiyat: Decimal = Field(gt=0)


class UrunGuncelle(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    kategori_id: int
    ad: str = Field(min_length=2, max_length=100)
    aciklama: str = Field(max_length=500)
    fiyat: Decimal = Field(gt=0)


class MevcutGuncelle(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    mevcut: bool
