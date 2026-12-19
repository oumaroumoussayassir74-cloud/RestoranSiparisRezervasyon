from pathlib import Path
import secrets

anahtar = secrets.token_urlsafe(48)

Path(".env").write_text(
    f"SECRET_KEY={anahtar}\n"
    "ALGORITHM=HS256\n"
    "ACCESS_TOKEN_EXPIRE_MINUTES=60\n",
    encoding="utf-8"
)

print(".env dosyasi guvenli anahtarla olusturuldu.")
