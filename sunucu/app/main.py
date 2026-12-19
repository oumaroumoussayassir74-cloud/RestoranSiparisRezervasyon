
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.rotalar.kimlik import router as kimlik_router
from app.rotalar.menu import router as menu_router
from app.rotalar.siparis import router as siparis_router
from app.rotalar.rezervasyon import router as rezervasyon_router


uygulama = FastAPI(
    title="Restoran Sipariş ve Masa Rezervasyonu",
    description="Restoran sipariş ve masa rezervasyon yönetim sistemi API.",
    version="1.0.0"
)


# React uygulamasının API'ye erişmesine izin verir.
uygulama.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# API rotaları
uygulama.include_router(kimlik_router)
uygulama.include_router(menu_router)
uygulama.include_router(siparis_router)
uygulama.include_router(rezervasyon_router)


@uygulama.get("/")
def ana_sayfa():
    return {
        "mesaj": "Restoran Sipariş ve Masa Rezervasyonu API çalışıyor!",
        "durum": "basarili"
    }


@uygulama.get("/saglik")
def saglik_kontrolu():
    return {
        "durum": "aktif",
        "mesaj": "Sunucu sorunsuz çalışıyor."
    }
