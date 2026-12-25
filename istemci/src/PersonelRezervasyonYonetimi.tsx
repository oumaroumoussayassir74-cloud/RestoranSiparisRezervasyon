import { useCallback, useEffect, useState } from 'react'

type Dil = 'tr' | 'en' | 'fr'

interface Rezervasyon {
  id: number
  masaId: number
  kullaniciId: number
  tarih: string
  saatDilimi: string
  kisiSayisi: number
  durum: string
}

interface Props {
  dil: Dil
}

const API = 'http://127.0.0.1:8000'

const metinler = {
  tr: {
    baslik: 'Günlük Rezervasyon Yönetimi',
    aciklama: 'Restoranın günlük masa rezervasyonlarını takip edin.',
    yenile: 'Yenile',
    yukleniyor: 'Yükleniyor...',
    tarih: 'Rezervasyon Tarihi',
    giris: 'Personel girişi gereklidir.',
    hata: 'Rezervasyonlar yüklenemedi.',
    bos: 'Bu tarihte rezervasyon bulunmuyor.',
    masa: 'Masa',
    musteri: 'Müşteri numarası',
    saat: 'Saat',
    kisi: 'Kişi sayısı',
    tarihEtiket: 'Tarih',
    aktif: 'Aktif',
    iptal: 'İptal',
    tamamlandi: 'Tamamlandı'
  },

  en: {
    baslik: 'Daily Reservation Management',
    aciklama: 'View the restaurant’s daily table reservations.',
    yenile: 'Refresh',
    yukleniyor: 'Loading...',
    tarih: 'Reservation Date',
    giris: 'Staff sign-in is required.',
    hata: 'Reservations could not be loaded.',
    bos: 'There are no reservations for this date.',
    masa: 'Table',
    musteri: 'Customer number',
    saat: 'Time',
    kisi: 'Party size',
    tarihEtiket: 'Date',
    aktif: 'Active',
    iptal: 'Cancelled',
    tamamlandi: 'Completed'
  },

  fr: {
    baslik: 'Gestion quotidienne des réservations',
    aciklama: 'Suivez les réservations de tables du restaurant.',
    yenile: 'Actualiser',
    yukleniyor: 'Chargement...',
    tarih: 'Date de réservation',
    giris: 'Connexion du personnel requise.',
    hata: 'Impossible de charger les réservations.',
    bos: 'Aucune réservation pour cette date.',
    masa: 'Table',
    musteri: 'Numéro du client',
    saat: 'Heure',
    kisi: 'Nombre de personnes',
    tarihEtiket: 'Date',
    aktif: 'Active',
    iptal: 'Annulée',
    tamamlandi: 'Terminée'
  }
} satisfies Record<Dil, Record<string, string>>

function yerelTarihSaat() {
  const simdi = new Date()

  const yil = simdi.getFullYear()
  const ay = String(simdi.getMonth() + 1).padStart(2, '0')
  const gun = String(simdi.getDate()).padStart(2, '0')
  const saat = String(simdi.getHours()).padStart(2, '0')
  const dakika = String(simdi.getMinutes()).padStart(2, '0')

  return {
    tarih: `${yil}-${ay}-${gun}`,
    saat: `${saat}:${dakika}`
  }
}

function rezervasyonDurumu(rezervasyon: Rezervasyon) {
  if (rezervasyon.durum === 'iptal') {
    return 'iptal'
  }

  const simdi = yerelTarihSaat()

  if (rezervasyon.tarih < simdi.tarih) {
    return 'tamamlandi'
  }

  if (
    rezervasyon.tarih === simdi.tarih &&
    rezervasyon.saatDilimi <= simdi.saat
  ) {
    return 'tamamlandi'
  }

  return 'aktif'
}

export default function PersonelRezervasyonYonetimi({ dil }: Props) {
  const t = metinler[dil]

  const [tarih, setTarih] = useState(
    () => yerelTarihSaat().tarih
  )

  const [rezervasyonlar, setRezervasyonlar] =
    useState<Rezervasyon[]>([])

  const [yukleniyor, setYukleniyor] = useState(false)

  const [hata, setHata] = useState('')

  const rezervasyonlariYukle = useCallback(async () => {
    const token = localStorage.getItem('restoranErisimToken')

    if (!token) {
      setHata(t.giris)
      setRezervasyonlar([])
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

        throw new Error(
          veri.detail || `HTTP ${cevap.status}`
        )
      }

      const veri = await cevap.json()

      const liste = Array.isArray(veri)
        ? veri
        : veri.items ?? veri.rezervasyonlar ?? []

      setRezervasyonlar(liste)

    } catch (err) {
      setHata(
        err instanceof Error ? err.message : t.hata
      )

    } finally {
      setYukleniyor(false)
    }
  }, [tarih, t.giris, t.hata])

  useEffect(() => {
    void rezervasyonlariYukle()
  }, [rezervasyonlariYukle])

  return (
    <section
      className="personel-rezervasyon"
      id="personel-rezervasyon"
    >
      <div className="personel-rezervasyon-baslik">
        <div>
          <h2>{t.baslik}</h2>
          <p>{t.aciklama}</p>
        </div>

        <button
          type="button"
          onClick={() => void rezervasyonlariYukle()}
          disabled={yukleniyor}
        >
          {yukleniyor ? t.yukleniyor : t.yenile}
        </button>
      </div>

      <div className="personel-rezervasyon-filtre">
        <label htmlFor="personel-rezervasyon-tarih">
          {t.tarih}
        </label>

        <input
          id="personel-rezervasyon-tarih"
          type="date"
          value={tarih}
          onChange={(e) => setTarih(e.target.value)}
        />
      </div>

      {hata && (
        <p className="personel-rezervasyon-hata">
          {hata}
        </p>
      )}

      {!yukleniyor && !hata && rezervasyonlar.length === 0 && (
        <p className="personel-rezervasyon-bos">
          {t.bos}
        </p>
      )}

      <div className="personel-rezervasyon-listesi">
        {rezervasyonlar.map((rezervasyon) => {
          const durum = rezervasyonDurumu(rezervasyon)

          return (
            <article
              className="personel-rezervasyon-karti"
              key={rezervasyon.id}
            >
              <div>
                <h3>#{rezervasyon.id}</h3>

                <p>
                  <strong>{t.masa}:</strong>{' '}
                  {rezervasyon.masaId}
                </p>

                <p>
                  <strong>{t.musteri}:</strong>{' '}
                  {rezervasyon.kullaniciId}
                </p>

                <p>
                  <strong>{t.saat}:</strong>{' '}
                  {rezervasyon.saatDilimi}
                </p>

                <p>
                  <strong>{t.kisi}:</strong>{' '}
                  {rezervasyon.kisiSayisi}
                </p>

                <p>
                  <strong>{t.tarihEtiket}:</strong>{' '}
                  {rezervasyon.tarih}
                </p>
              </div>

              <span
                className={`personel-rezervasyon-durum ${durum}`}
              >
                {durum === 'iptal'
                  ? t.iptal
                  : durum === 'tamamlandi'
                    ? t.tamamlandi
                    : t.aktif}
              </span>
            </article>
          )
        })}
      </div>
    </section>
  )
}