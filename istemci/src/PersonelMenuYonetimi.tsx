
import { useCallback, useEffect, useState } from 'react'

type Dil = 'tr' | 'en' | 'fr'

interface Kategori {
  id: number
  ad: string
}

interface Urun {
  id: number
  kategoriId: number
  ad: string
  aciklama: string
  fiyat: number
  mevcut: boolean
}

interface Props {
  dil: Dil
}

const API = 'http://127.0.0.1:8000'

const metinler = {
  tr: {
    baslik: 'Menü ve Ürün Yönetimi',
    aciklama: 'Ürünleri ekleyin, düzenleyin ve stok durumlarını yönetin.',
    kategori: 'Kategori',
    urunAdi: 'Ürün adı',
    aciklamaAlani: 'Ürün açıklaması',
    fiyat: 'Fiyat (TL)',
    ekle: 'Ürün Ekle',
    kaydet: 'Değişiklikleri Kaydet',
    duzenle: 'Düzenle',
    vazgec: 'Vazgeç',
    mevcut: 'Stokta',
    mevcutDegil: 'Stokta Yok',
    stokDegistir: 'Stok Durumunu Değiştir',
    yukleniyor: 'Menü yükleniyor...',
    bos: 'Henüz ürün bulunmuyor.',
    basariliEkle: 'Ürün başarıyla eklendi.',
    basariliGuncelle: 'Ürün başarıyla güncellendi.',
    hata: 'İşlem sırasında bir hata oluştu.',
    gerekli: 'Lütfen tüm alanları doğru doldurun.',
    personelGiris: 'Bu işlem için personel girişi gereklidir.'
  },
  en: {
    baslik: 'Menu and Product Management',
    aciklama: 'Add products, edit details and manage availability.',
    kategori: 'Category',
    urunAdi: 'Product name',
    aciklamaAlani: 'Product description',
    fiyat: 'Price (TRY)',
    ekle: 'Add Product',
    kaydet: 'Save Changes',
    duzenle: 'Edit',
    vazgec: 'Cancel',
    mevcut: 'Available',
    mevcutDegil: 'Sold Out',
    stokDegistir: 'Change Availability',
    yukleniyor: 'Loading menu...',
    bos: 'No products found.',
    basariliEkle: 'Product added successfully.',
    basariliGuncelle: 'Product updated successfully.',
    hata: 'An error occurred.',
    gerekli: 'Please complete all fields correctly.',
    personelGiris: 'Staff login is required.'
  },
  fr: {
    baslik: 'Gestion du menu et des produits',
    aciklama: 'Ajoutez des produits, modifiez-les et gérez leur disponibilité.',
    kategori: 'Catégorie',
    urunAdi: 'Nom du produit',
    aciklamaAlani: 'Description du produit',
    fiyat: 'Prix (TRY)',
    ekle: 'Ajouter le produit',
    kaydet: 'Enregistrer les modifications',
    duzenle: 'Modifier',
    vazgec: 'Annuler',
    mevcut: 'Disponible',
    mevcutDegil: 'Épuisé',
    stokDegistir: 'Changer la disponibilité',
    yukleniyor: 'Chargement du menu...',
    bos: 'Aucun produit trouvé.',
    basariliEkle: 'Produit ajouté avec succès.',
    basariliGuncelle: 'Produit modifié avec succès.',
    hata: 'Une erreur est survenue.',
    gerekli: 'Veuillez remplir correctement tous les champs.',
    personelGiris: 'La connexion du personnel est nécessaire.'
  }
}

export default function PersonelMenuYonetimi({ dil }: Props) {
  const t = metinler[dil]

  const [kategoriler, setKategoriler] = useState<Kategori[]>([])
  const [urunler, setUrunler] = useState<Urun[]>([])
  const [kategoriId, setKategoriId] = useState('')
  const [urunAdi, setUrunAdi] = useState('')
  const [aciklama, setAciklama] = useState('')
  const [fiyat, setFiyat] = useState('')
  const [duzenlenenId, setDuzenlenenId] = useState<number | null>(null)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [islemYapiliyor, setIslemYapiliyor] = useState(false)
  const [hata, setHata] = useState('')
  const [bilgi, setBilgi] = useState('')

  const tokenAl = () => localStorage.getItem('restoranErisimToken')

  const menuYukle = useCallback(async () => {
    const token = tokenAl()

    if (!token) {
      setHata(t.personelGiris)
      return
    }

    setYukleniyor(true)
    setHata('')

    try {
      const cevap = await fetch(`${API}/menu`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!cevap.ok) {
        throw new Error(`HTTP ${cevap.status}`)
      }

      const veri = await cevap.json()

      const kategoriListesi = Array.isArray(veri)
        ? veri
        : veri.kategoriler ?? []

      const yeniKategoriler: Kategori[] = kategoriListesi.map(
        (kategori: any) => ({
          id: kategori.id,
          ad: kategori.ad
        })
      )

      const yeniUrunler: Urun[] = kategoriListesi.flatMap(
        (kategori: any) => {
          const liste = kategori.urunler ?? []

          return liste.map((urun: any) => ({
            id: urun.id,
            kategoriId: urun.kategoriId ?? kategori.id,
            ad: urun.ad,
            aciklama: urun.aciklama ?? '',
            fiyat: Number(urun.fiyat),
            mevcut: Boolean(urun.mevcut)
          }))
        }
      )

      setKategoriler(yeniKategoriler)
      setUrunler(yeniUrunler)

      if (!kategoriId && yeniKategoriler.length > 0) {
        setKategoriId(String(yeniKategoriler[0].id))
      }
    } catch {
      setHata(t.hata)
    } finally {
      setYukleniyor(false)
    }
  }, [t.hata, kategoriId])

  useEffect(() => {
    void menuYukle()
  }, [menuYukle])

  function formuTemizle() {
    setDuzenlenenId(null)
    setUrunAdi('')
    setAciklama('')
    setFiyat('')
    setBilgi('')
  }

  function urunuDuzenlemeyeAl(urun: Urun) {
    setDuzenlenenId(urun.id)
    setKategoriId(String(urun.kategoriId))
    setUrunAdi(urun.ad)
    setAciklama(urun.aciklama)
    setFiyat(String(urun.fiyat))
    setBilgi('')
    setHata('')
  }

  async function urunKaydet(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const token = tokenAl()
    const fiyatSayisi = Number(fiyat)

    if (!token) {
      setHata(t.personelGiris)
      return
    }

    if (
      !kategoriId ||
      !urunAdi.trim() ||
      !aciklama.trim() ||
      !Number.isFinite(fiyatSayisi) ||
      fiyatSayisi < 0
    ) {
      setHata(t.gerekli)
      return
    }

    setIslemYapiliyor(true)
    setHata('')
    setBilgi('')

    const govde = {
      kategoriId: Number(kategoriId),
      ad: urunAdi.trim(),
      aciklama: aciklama.trim(),
      fiyat: fiyatSayisi,
      mevcut: true
    }

    try {
      const adres = duzenlenenId
        ? `${API}/urunler/${duzenlenenId}`
        : `${API}/urunler`

      const cevap = await fetch(adres, {
        method: duzenlenenId ? 'PUT' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(govde)
      })

      if (!cevap.ok) {
        const veri = await cevap.json().catch(() => ({}))
        throw new Error(veri.detail || `HTTP ${cevap.status}`)
      }

      const duzenlemeMi = duzenlenenId !== null

      formuTemizle()
      setBilgi(duzenlemeMi ? t.basariliGuncelle : t.basariliEkle)

      await menuYukle()
    } catch (err) {
      setHata(err instanceof Error ? err.message : t.hata)
    } finally {
      setIslemYapiliyor(false)
    }
  }

  async function stokDurumunuDegistir(urun: Urun) {
    const token = tokenAl()
    if (!token) return

    setIslemYapiliyor(true)
    setHata('')
    setBilgi('')

    try {
      const cevap = await fetch(
        `${API}/urunler/${urun.id}/mevcut`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ mevcut: !urun.mevcut })
        }
      )

      if (!cevap.ok) {
        const veri = await cevap.json().catch(() => ({}))
        throw new Error(veri.detail || `HTTP ${cevap.status}`)
      }

      await menuYukle()
    } catch (err) {
      setHata(err instanceof Error ? err.message : t.hata)
    } finally {
      setIslemYapiliyor(false)
    }
  }

  return (
    <section className="personel-menu" id="personel-menu">
      <div className="personel-menu-baslik">
        <h2>{t.baslik}</h2>
        <p>{t.aciklama}</p>
      </div>

      {hata && <p className="personel-menu-hata">{hata}</p>}
      {bilgi && <p className="personel-menu-bilgi">{bilgi}</p>}

      <form className="personel-urun-formu" onSubmit={urunKaydet}>
        <h3>
          {duzenlenenId ? t.duzenle : t.ekle}
        </h3>

        <label>
          {t.kategori}
          <select
            value={kategoriId}
            onChange={(e) => setKategoriId(e.target.value)}
            required
          >
            <option value="">-- {t.kategori} --</option>
            {kategoriler.map((kategori) => (
              <option key={kategori.id} value={kategori.id}>
                {kategori.ad}
              </option>
            ))}
          </select>
        </label>

        <label>
          {t.urunAdi}
          <input
            value={urunAdi}
            onChange={(e) => setUrunAdi(e.target.value)}
            maxLength={100}
            required
          />
        </label>

        <label>
          {t.aciklamaAlani}
          <textarea
            value={aciklama}
            onChange={(e) => setAciklama(e.target.value)}
            rows={3}
            required
          />
        </label>

        <label>
          {t.fiyat}
          <input
            type="number"
            min="0"
            step="0.01"
            value={fiyat}
            onChange={(e) => setFiyat(e.target.value)}
            required
          />
        </label>

        <div className="personel-urun-formu-islemler">
          <button type="submit" disabled={islemYapiliyor}>
            {islemYapiliyor ? '...' : duzenlenenId ? t.kaydet : t.ekle}
          </button>

          {duzenlenenId !== null && (
            <button
              type="button"
              className="personel-urun-vazgec"
              onClick={formuTemizle}
            >
              {t.vazgec}
            </button>
          )}
        </div>
      </form>

      <div className="personel-urun-listesi">
        <h3>{t.baslik}</h3>

        {yukleniyor && <p>{t.yukleniyor}</p>}

        {!yukleniyor && urunler.length === 0 && (
          <p>{t.bos}</p>
        )}

        {urunler.map((urun) => {
          const kategori = kategoriler.find(
            (k) => k.id === urun.kategoriId
          )

          return (
            <article
              className={`personel-urun-karti ${!urun.mevcut ? 'stokta-degil' : ''}`}
              key={urun.id}
            >
              <div className="personel-urun-bilgi">
                <h4>{urun.ad}</h4>
                <p>{kategori?.ad ?? ''}</p>
                <p>{urun.aciklama}</p>
                <strong>
                  {urun.fiyat.toLocaleString('tr-TR', {
                    style: 'currency',
                    currency: 'TRY'
                  })}
                </strong>
                <span className={`personel-urun-stok ${urun.mevcut ? 'var' : 'yok'}`}>
                  {urun.mevcut ? t.mevcut : t.mevcutDegil}
                </span>
              </div>

              <div className="personel-urun-islemler">
                <button
                  type="button"
                  onClick={() => urunuDuzenlemeyeAl(urun)}
                >
                  {t.duzenle}
                </button>

                <button
                  type="button"
                  className="personel-urun-stok-butonu"
                  disabled={islemYapiliyor}
                  onClick={() => void stokDurumunuDegistir(urun)}
                >
                  {t.stokDegistir}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
