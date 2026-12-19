
import { useCallback, useEffect, useState } from 'react'

const API_ADRESI = 'http://127.0.0.1:8000'

interface SiparisKalemi {
  urunId?: number
  urunAdi?: string
  ad?: string
  adet: number
  birimFiyat?: number | string
}

interface Siparis {
  id: number
  durum: string
  toplamTutar?: number | string
  olusturmaTarihi?: string
  olusturulmaTarihi?: string
  kalemler?: SiparisKalemi[]
}

const sonrakiDurum: Record<string, string> = {
  alindi: 'hazirlaniyor',
  hazirlaniyor: 'hazir',
  hazir: 'teslim'
}

const durumMetinleri: Record<string, string> = {
  taslak: 'Taslak',
  alindi: 'Alındı',
  hazirlaniyor: 'Hazırlanıyor',
  hazir: 'Hazır',
  teslim: 'Teslim Edildi',
  iptal: 'İptal Edildi'
}

const sonrakiDurumMetinleri: Record<string, string> = {
  alindi: 'Hazırlamaya Başla',
  hazirlaniyor: 'Siparişi Hazırla',
  hazir: 'Teslim Edildi'
}

interface Props {
  aktif: boolean
}

export default function PersonelPaneli({ aktif }: Props) {
  const [siparisler, setSiparisler] = useState<Siparis[]>([])
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const [mesaj, setMesaj] = useState('')
  const [islemYapilan, setIslemYapilan] = useState<number | null>(null)
  const [sonYenileme, setSonYenileme] = useState<Date | null>(null)

  const siparisleriYukle = useCallback(async (sessiz = false) => {
    const token = localStorage.getItem('restoranErisimToken')

    if (!token) {
      setHata('Oturum bilgisi bulunamadı. Lütfen yeniden giriş yapın.')
      return
    }

    if (!sessiz) {
      setYukleniyor(true)
    }

    try {
      const cevap = await fetch(`${API_ADRESI}/siparisler`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const veri = await cevap.json().catch(() => null)

      if (!cevap.ok) {
        throw new Error(
          typeof veri?.detail === 'string'
            ? veri.detail
            : 'Siparişler alınamadı.'
        )
      }

      const liste = Array.isArray(veri)
        ? veri
        : Array.isArray(veri?.items)
          ? veri.items
          : Array.isArray(veri?.siparisler)
            ? veri.siparisler
            : Array.isArray(veri?.sonuclar)
              ? veri.sonuclar
              : []

      setSiparisler(liste)
      setHata('')
      setSonYenileme(new Date())
    } catch (hataNesnesi) {
      setHata(
        hataNesnesi instanceof Error
          ? hataNesnesi.message
          : 'Siparişler alınamadı.'
      )
    } finally {
      if (!sessiz) {
        setYukleniyor(false)
      }
    }
  }, [])

  useEffect(() => {
    if (!aktif) return

    void siparisleriYukle()

    const yenileme = window.setInterval(() => {
      void siparisleriYukle(true)
    }, 15000)

    return () => window.clearInterval(yenileme)
  }, [aktif, siparisleriYukle])

  async function durumGuncelle(siparis: Siparis) {
    const yeniDurum = sonrakiDurum[siparis.durum]
    const token = localStorage.getItem('restoranErisimToken')

    if (!yeniDurum || !token || islemYapilan !== null) return

    setIslemYapilan(siparis.id)
    setHata('')
    setMesaj('')

    try {
      const cevap = await fetch(
        `${API_ADRESI}/siparisler/${siparis.id}/durum`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            yeniDurum
          })
        }
      )

      const veri = await cevap.json().catch(() => null)

      if (!cevap.ok) {
        throw new Error(
          typeof veri?.detail === 'string'
            ? veri.detail
            : 'Sipariş durumu değiştirilemedi.'
        )
      }

      setMesaj(`Sipariş #${siparis.id}: ${durumMetinleri[yeniDurum]}`)
      await siparisleriYukle(true)
    } catch (hataNesnesi) {
      setHata(
        hataNesnesi instanceof Error
          ? hataNesnesi.message
          : 'Sipariş durumu değiştirilemedi.'
      )
    } finally {
      setIslemYapilan(null)
    }
  }

  const aktifSiparisler = siparisler.filter(
    (siparis) => ['alindi', 'hazirlaniyor', 'hazir'].includes(siparis.durum)
  )

  const tamamlananSiparisler = siparisler.filter(
    (siparis) => ['teslim', 'iptal'].includes(siparis.durum)
  )

  function tarihGoster(tarih?: string) {
    if (!tarih) return 'Tarih bilgisi yok'

    const deger = new Date(tarih)

    if (Number.isNaN(deger.getTime())) return tarih

    return deger.toLocaleString('tr-TR')
  }

  function tutarGoster(tutar?: number | string) {
    return Number(tutar ?? 0).toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    })
  }

  return (
    <section className="personel-paneli" id="personel-paneli">
      <div className="menu-baslik">
        <p className="ust-etiket">STAFF DASHBOARD · PERSONEL YÖNETİMİ</p>
        <h2>Personel Yönetim Paneli</h2>
        <p>Gelen siparişleri takip edin ve sipariş durumlarını güncelleyin.</p>
      </div>

      <div className="personel-panel-araclari">
        <div>
          <strong>Aktif sipariş: {aktifSiparisler.length}</strong>
          {sonYenileme && (
            <small>
              Son yenileme: {sonYenileme.toLocaleTimeString('tr-TR')}
            </small>
          )}
          <small>Otomatik yenileme: 15 saniye</small>
        </div>

        <button
          type="button"
          onClick={() => void siparisleriYukle()}
          disabled={yukleniyor}
        >
          {yukleniyor ? 'Yükleniyor...' : 'Siparişleri Yenile'}
        </button>
      </div>

      {mesaj && (
        <p className="personel-basarili" role="status">
          {mesaj}
        </p>
      )}

      {hata && (
        <p className="personel-hata" role="alert">
          {hata}
        </p>
      )}

      {yukleniyor && siparisler.length === 0 && (
        <p className="menu-mesaji">Siparişler yükleniyor...</p>
      )}

      {!yukleniyor && aktifSiparisler.length === 0 && (
        <p className="sepet-bos">Şu anda bekleyen aktif sipariş bulunmuyor.</p>
      )}

      <div className="personel-siparis-listesi">
        {aktifSiparisler.map((siparis) => (
          <article className="personel-siparis-karti" key={siparis.id}>
            <div className="personel-siparis-ust">
              <div>
                <h3>Sipariş #{siparis.id}</h3>
                <p>{tarihGoster(
                  siparis.olusturmaTarihi || siparis.olusturulmaTarihi
                )}</p>
              </div>

              <span className={`siparis-durum durum-${siparis.durum}`}>
                {durumMetinleri[siparis.durum] || siparis.durum}
              </span>
            </div>

            <div className="personel-siparis-kalemleri">
              {siparis.kalemler?.map((kalem, sira) => (
                <div key={`${siparis.id}-${kalem.urunId ?? sira}`}>
                  <span>
                    {kalem.urunAdi || kalem.ad || `Ürün #${kalem.urunId ?? ''}`}
                  </span>
                  <span>{kalem.adet} adet</span>
                </div>
              ))}
            </div>

            <div className="personel-siparis-alt">
              <strong>{tutarGoster(siparis.toplamTutar)}</strong>

              <button
                type="button"
                className="personel-durum-butonu"
                onClick={() => void durumGuncelle(siparis)}
                disabled={islemYapilan !== null}
              >
                {islemYapilan === siparis.id
                  ? 'Güncelleniyor...'
                  : sonrakiDurumMetinleri[siparis.durum]}
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="personel-tamamlanan">
        <h3>Tamamlanan ve İptal Edilen Siparişler</h3>

        {tamamlananSiparisler.length === 0 ? (
          <p>Henüz tamamlanan veya iptal edilen sipariş yok.</p>
        ) : (
          <div className="personel-tamamlanan-listesi">
            {tamamlananSiparisler.map((siparis) => (
              <div key={siparis.id} className="personel-tamamlanan-satir">
                <strong>Sipariş #{siparis.id}</strong>
                <span>{tutarGoster(siparis.toplamTutar)}</span>
                <span className={`siparis-durum durum-${siparis.durum}`}>
                  {durumMetinleri[siparis.durum] || siparis.durum}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
