from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.alias_generators import to_camel


class KullaniciKayit(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True
    )

    kullanici_adi: str = Field(min_length=3, max_length=50)
    sifre: str = Field(min_length=8, max_length=72)

    @field_validator("sifre")
    @classmethod
    def sifre_bayt_kontrolu(cls, deger: str) -> str:
        if len(deger.encode("utf-8")) > 72:
            raise ValueError("Sifre UTF-8 olarak en fazla 72 bayt olabilir.")
        return deger


class KullaniciCevap(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True
    )

    id: int
    kullanici_adi: str
    rol: str


class TokenCevap(BaseModel):
    access_token: str
    token_type: str = "bearer"
