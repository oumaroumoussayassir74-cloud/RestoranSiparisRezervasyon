
import { useCallback, useEffect, useState } from 'react'

interface Rezervasyon {
  id: number
  masaId: number
  kullaniciId: number
  tarih: string
  saat: string
  kisiSayisi: number
  durum: string
}

const API = 'http://127.0.0.1:8000'

export default function PersonelRezervasyonYonetimi() {
  const [tarih, setTarih] = useState(
    new Date().toLocaleDateString('en-CA')
  )
  const [rezervasyonlar, setRezervasyonlar] = useState<Rezervasyon[]>([])
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')

  const rezervasyonlariYukle = useCallback(async () => {
    const token = localStorage.getItem('restoranErisimToken')

    if (!token) {
      setHata('Personel girişi gereklidir.')
      return
    }

    setYukleniyor(true)
    setHata('')

    try {
      const cevap = await fetch(
        `${API}/rezervasyonlar?tarih=${encodeURIComponent(tarih)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!cevap.ok) {
        const veri = await cevap.json().catch(() => ({}))
        throw new Error(veri.detail || `HTTP ${cevap.status}`)
      }

      const veri = await cevap.json()

      const liste = Array.isArray(veri)
        ? veri
        : veri.items ?? veri.rezervasyonlar ?? []

      setRezervasyonlar(liste)
    } catch (err) {
      setHata(
        err instanceof Error
          ? err.message
          : 'Rezervasyonlar yüklenemedi.'
      )
    } finally {
      setYukleniyor(false)
    }
  }, [tarih])

  useEffect(() => {
    void rezervasyonlariYukle()
  }, [rezervasyonlariYukle])

  return (
    <section className="personel-rezervasyon" id="personel-rezervasyon">
      <div className="personel-rezervasyon-baslik">
        <div>
          <h2>Günlük Rezervasyon Yönetimi</h2>
          <p>Restoranın günlük masa rezervasyonlarını takip edin.</p>
        </div>

        <button
          type="button"
          onClick={() => void rezervasyonlariYukle()}
          disabled={yukleniyor}
        >
          {yukleniyor ? 'Yükleniyor...' : 'Yenile'}
        </button>
      </div>

      <div className="personel-rezervasyon-filtre">
        <label htmlFor="personel-rezervasyon-tarih">
          Rezervasyon Tarihi
        </label>

        <input
          id="personel-rezervasyon-tarih"
          type="date"
          value={tarih}
          onChange={(e) => setTarih(e.target.value)}
        />
      </div>

      {hata && (
        <p className="personel-rezervasyon-hata">{hata}</p>
      )}

      {!yukleniyor && !hata && rezervasyonlar.length === 0 && (
        <p className="personel-rezervasyon-bos">
          Bu tarihte aktif rezervasyon bulunmuyor.
        </p>
      )}

      <div className="personel-rezervasyon-listesi">
        {rezervasyonlar.map((rezervasyon) => (
          <article
            className="personel-rezervasyon-karti"
            key={rezervasyon.id}
          >
            <div>
              <h3>Rezervasyon #{rezervasyon.id}</h3>
              <p><strong>Masa:</strong> {rezervasyon.masaId}</p>
              <p><strong>Müşteri numarası:</strong> {rezervasyon.kullaniciId}</p>
              <p><strong>Saat:</strong> {rezervasyon.saat}</p>
              <p><strong>Kişi sayısı:</strong> {rezervasyon.kisiSayisi}</p>
              <p><strong>Tarih:</strong> {rezervasyon.tarih}</p>
            </div>

            <span className={`personel-rezervasyon-durum ${rezervasyon.durum}`}>
              {rezervasyon.durum === 'aktif' ? 'Aktif' : 'İptal'}
            </span>
          </article>
        ))}
      </div>
    </section>
  )
}
