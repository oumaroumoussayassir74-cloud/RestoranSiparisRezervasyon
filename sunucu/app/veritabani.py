from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Veritabanı dosyasının konumu
PROJE_KLASORU = Path(__file__).resolve().parent.parent
VERITABANI_YOLU = PROJE_KLASORU / "restoran.db"

# SQLite bağlantı adresi
VERITABANI_ADRESI = f"sqlite:///{VERITABANI_YOLU.as_posix()}"

# SQLAlchemy veritabanı motoru
motor = create_engine(
    VERITABANI_ADRESI,
    connect_args={"check_same_thread": False}
)


# Bütün veritabanı modellerinin temel sınıfı
class VeritabaniTabani(DeclarativeBase):
    pass


# Veritabanı oturumlarını oluşturacak yapı
OturumYerel = sessionmaker(
    bind=motor,
    autoflush=False,
    autocommit=False
)


# API isteklerinde kullanılacak veritabanı bağlantısı
def veritabani_baglantisi():
    veritabani = OturumYerel()

    try:
        yield veritabani
    finally:
        veritabani.close()
