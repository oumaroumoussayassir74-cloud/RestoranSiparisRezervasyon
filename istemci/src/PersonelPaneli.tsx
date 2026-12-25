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
  olusturmaZamani?: string
  olusturmaTarihi?: string
  olusturulmaTarihi?: string
  kalemler?: SiparisKalemi[]
}

interface UrunSatisRaporu {
  urunId: number
  urunAdi: string
  satilanAdet: number
  toplamGelir: number | string
}

interface GunlukSatisRaporu {
  tarih: string
  toplamGelir: number | string
  siparisSayisi: number
  enCokSatilanUrunler: UrunSatisRaporu[]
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

function bugununTarihi(): string {
  const tarih = new Date()
  const yil = tarih.getFullYear()
  const ay = String(tarih.getMonth() + 1).padStart(2, '0')
  const gun = String(tarih.getDate()).padStart(2, '0')

  return `${yil}-${ay}-${gun}`
}

export default function PersonelPaneli({ aktif }: Props) {
  const [siparisler, setSiparisler] = useState<Siparis[]>([])
  const [gecmisSiparisler, setGecmisSiparisler] = useState<Siparis[]>([])
  const [gecmisYukleniyor, setGecmisYukleniyor] = useState(false)
  const [gecmisHatasi, setGecmisHatasi] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const [mesaj, setMesaj] = useState('')
  const [islemYapilan, setIslemYapilan] = useState<number | null>(null)
  const [sonYenileme, setSonYenileme] = useState<Date | null>(null)

  // E6 günlük satış raporu
  const [raporTarihi, setRaporTarihi] = useState(bugununTarihi())
  const [raporGosterilenTarih, setRaporGosterilenTarih] = useState('')
  const [rapor, setRapor] = useState<GunlukSatisRaporu | null>(null)
  const [raporYukleniyor, setRaporYukleniyor] = useState(false)
  const [raporHatasi, setRaporHatasi] = useState('')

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

  const gecmisiYukle = useCallback(async () => {
    const token = localStorage.getItem('restoranErisimToken')
    if (!token) {
      setGecmisHatasi('Oturum bilgisi bulunamadı. Lütfen yeniden giriş yapın.')
      return
    }
    setGecmisYukleniyor(true)
    try {
      const cevap = await fetch(`${API_ADRESI}/siparisler/gecmis?boyut=100`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const veri = await cevap.json().catch(() => null)
      if (!cevap.ok) {
        throw new Error(typeof veri?.detail === 'string'
          ? veri.detail : 'Sipariş geçmişi alınamadı.')
      }
      if (!Array.isArray(veri)) {
        throw new Error('Sipariş geçmişi beklenen biçimde gelmedi.')
      }
      setGecmisSiparisler(veri)
      setGecmisHatasi('')
    } catch (hataNesnesi) {
      setGecmisHatasi(hataNesnesi instanceof Error
        ? hataNesnesi.message : 'Sipariş geçmişi alınamadı.')
    } finally {
      setGecmisYukleniyor(false)
    }
  }, [])

  // Raporu sadece kendisine verilen tarih için yükle.
  // Tarih seçme alanındaki değişiklik bu fonksiyonu tetiklemez.
  const raporuYukle = useCallback(async (tarih: string) => {
    const token = localStorage.getItem('restoranErisimToken')

    if (!token) {
      setRaporHatasi('Oturum bilgisi bulunamadı. Lütfen yeniden giriş yapın.')
      return
    }

    if (!tarih) {
      setRaporHatasi('Lütfen geçerli bir rapor tarihi seçin.')
      return
    }

    setRaporYukleniyor(true)
    setRaporHatasi('')

    try {
      const cevap = await fetch(
        `${API_ADRESI}/raporlar/gunluk-satis?tarih=${tarih}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const veri = await cevap.json().catch(() => null)

      if (!cevap.ok) {
        throw new Error(
          typeof veri?.detail === 'string'
            ? veri.detail
            : 'Günlük satış raporu alınamadı.'
        )
      }

      setRapor(veri)
      setRaporGosterilenTarih(tarih)
    } catch (hataNesnesi) {
      setRaporHatasi(
        hataNesnesi instanceof Error
          ? hataNesnesi.message
          : 'Günlük satış raporu alınamadı.'
      )
    } finally {
      setRaporYukleniyor(false)
    }
  }, [])

  useEffect(() => {
    if (!aktif) return

    void siparisleriYukle()
    void gecmisiYukle()
    void raporuYukle(bugununTarihi())

    const yenileme = window.setInterval(() => {
      void siparisleriYukle(true)
    }, 15000)

    return () => window.clearInterval(yenileme)
  }, [aktif, siparisleriYukle, gecmisiYukle, raporuYukle])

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

      // Teslim edilen siparişi geçmişe ekle ve raporu yenile.
      if (yeniDurum === 'teslim') {
        await gecmisiYukle()
        const yenilenecekTarih = raporGosterilenTarih || bugununTarihi()
        await raporuYukle(yenilenecekTarih)
      }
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

  const tamamlananSiparisler = gecmisSiparisler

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

      {/* E6 - GÜNLÜK SATIŞ RAPORU */}
      <section className="personel-rapor-bolumu">
        <div className="personel-rapor-baslik">
          <div>
            <p className="ust-etiket">DAILY SALES · GÜNLÜK SATIŞ</p>
            <h3>Günlük Satış Raporu</h3>
            <p>Seçilen tarihte teslim edilen siparişlerin satış özeti.</p>
          </div>
        </div>

        <div className="personel-rapor-araclari">
          <label htmlFor="rapor-tarihi">Rapor tarihi</label>

          <input
            id="rapor-tarihi"
            type="date"
            value={raporTarihi}
            onChange={(olay) => setRaporTarihi(olay.target.value)}
          />

          <button
            type="button"
            onClick={() => void raporuYukle(raporTarihi)}
            disabled={raporYukleniyor || !raporTarihi}
          >
            {raporYukleniyor ? 'Rapor yükleniyor...' : 'Raporu Getir'}
          </button>
        </div>

        {raporGosterilenTarih &&
          raporTarihi !== raporGosterilenTarih && (
            <p className="menu-mesaji">
              Yeni bir tarih seçtiniz. Raporu görüntülemek için
              Raporu Getir butonuna basın.
            </p>
          )}

        {raporHatasi && (
          <p className="personel-hata" role="alert">
            {raporHatasi}
          </p>
        )}

        {raporYukleniyor && !rapor && (
          <p className="menu-mesaji">Satış raporu yükleniyor...</p>
        )}

        {rapor && (
          <>
            <div className="personel-rapor-kartlari">
              <article className="personel-rapor-karti">
                <span>Toplam Gelir</span>
                <strong>{tutarGoster(rapor.toplamGelir)}</strong>
              </article>

              <article className="personel-rapor-karti">
                <span>Teslim Edilen Sipariş</span>
                <strong>{rapor.siparisSayisi}</strong>
              </article>

              <article className="personel-rapor-karti">
                <span>Rapor Tarihi</span>
                <strong>
                  {new Date(`${rapor.tarih}T12:00:00`).toLocaleDateString('tr-TR')}
                </strong>
              </article>
            </div>

            <div className="personel-rapor-urunler">
              <h4>En Çok Satılan 5 Ürün</h4>

              {rapor.enCokSatilanUrunler.length === 0 ? (
                <p>Bu tarihte teslim edilmiş ürün satışı bulunmuyor.</p>
              ) : (
                <div className="personel-rapor-tablosu">
                  <div className="personel-rapor-satir personel-rapor-tablo-baslik">
                    <span>Ürün</span>
                    <span>Satılan Adet</span>
                    <span>Toplam Gelir</span>
                  </div>

                  {rapor.enCokSatilanUrunler.map((urun) => (
                    <div
                      className="personel-rapor-satir"
                      key={urun.urunId}
                    >
                      <strong>{urun.urunAdi}</strong>
                      <span>{urun.satilanAdet} adet</span>
                      <span>{tutarGoster(urun.toplamGelir)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {!rapor && !raporYukleniyor && !raporHatasi && (
          <p className="menu-mesaji">Rapor bilgisi bulunamadı.</p>
        )}
      </section>

      {/* SİPARİŞ YÖNETİMİ */}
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
                <p>
                  {tarihGoster(
                    siparis.olusturmaZamani ||
                    siparis.olusturmaTarihi ||
                    siparis.olusturulmaTarihi
                  )}
                </p>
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
        <button type="button" onClick={() => void gecmisiYukle()} disabled={gecmisYukleniyor}>
          {gecmisYukleniyor ? 'Geçmiş yükleniyor...' : 'Geçmişi Yenile'}
        </button>
        {gecmisHatasi && <p className="personel-hata" role="alert">{gecmisHatasi}</p>}

        {gecmisYukleniyor && tamamlananSiparisler.length === 0 ? (
          <p>Geçmiş yükleniyor...</p>
        ) : !gecmisHatasi && tamamlananSiparisler.length === 0 ? (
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
