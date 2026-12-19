
import { useEffect, useState } from 'react'

const API_ADRESI = 'http://127.0.0.1:8000'

interface Kullanici {
  id: number
  kullaniciAdi: string
  rol: 'musteri' | 'personel'
}

interface Rezervasyon {
  id: number
  tarih: string
  saatDilimi: string
  kisiSayisi: number
  durum: string
  masaId?: number
  masaNo?: number
}

interface Props {
  dil: 'tr' | 'en' | 'fr'
  oturumKullanicisi: Kullanici | null
  girisIste: () => void
}

const ceviriler = {
  tr: {
    baslik: 'Masa Rezervasyonu',
    aciklama: 'Size uygun tarihi ve saati seçerek masanızı ayırtın.',
    tarih: 'Rezervasyon Tarihi',
    saat: 'Rezervasyon Saati',
    kisi: 'Kişi Sayısı',
    ayirt: 'Masayı Ayırt',
    yukleniyor: 'Rezervasyon oluşturuluyor...',
    giris: 'Rezervasyon yapmak için müşteri hesabınızla giriş yapmalısınız.',
    personel: 'Rezervasyon yapmak için müşteri hesabı kullanmalısınız.',
    basarili: 'Rezervasyonunuz başarıyla oluşturuldu.',
    hata: 'Rezervasyon oluşturulamadı.',
    liste: 'Rezervasyonlarım',
    yenile: 'Rezervasyonları Yenile',
    bos: 'Henüz rezervasyonunuz bulunmuyor.',
    iptal: 'Rezervasyonu İptal Et',
    iptalEdiliyor: 'İptal ediliyor...',
    aktif: 'Aktif',
    iptalEdildi: 'İptal Edildi',
    masa: 'Masa',
    girisGerekli: 'Giriş Yap',
    saatSec: 'Saat seçin',
    yukleme: 'Rezervasyonlar yükleniyor...',
    hataListe: 'Rezervasyonlar alınamadı.'
  },
  en: {
    baslik: 'Table Reservation',
    aciklama: 'Choose a suitable date and time to reserve your table.',
    tarih: 'Reservation Date',
    saat: 'Reservation Time',
    kisi: 'Number of Guests',
    ayirt: 'Reserve Table',
    yukleniyor: 'Creating reservation...',
    giris: 'Please sign in with a customer account to make a reservation.',
    personel: 'Please use a customer account to make a reservation.',
    basarili: 'Your reservation was created successfully.',
    hata: 'The reservation could not be created.',
    liste: 'My Reservations',
    yenile: 'Refresh Reservations',
    bos: 'You have no reservations yet.',
    iptal: 'Cancel Reservation',
    iptalEdiliyor: 'Cancelling...',
    aktif: 'Active',
    iptalEdildi: 'Cancelled',
    masa: 'Table',
    girisGerekli: 'Sign In',
    saatSec: 'Select a time',
    yukleme: 'Loading reservations...',
    hataListe: 'Reservations could not be loaded.'
  },
  fr: {
    baslik: 'Réservation de Table',
    aciklama: 'Choisissez une date et une heure pour réserver votre table.',
    tarih: 'Date de réservation',
    saat: 'Heure de réservation',
    kisi: 'Nombre de personnes',
    ayirt: 'Réserver une table',
    yukleniyor: 'Création de la réservation...',
    giris: 'Connectez-vous avec un compte client pour réserver.',
    personel: 'Veuillez utiliser un compte client pour réserver.',
    basarili: 'Votre réservation a été créée avec succès.',
    hata: 'La réservation n’a pas pu être créée.',
    liste: 'Mes Réservations',
    yenile: 'Actualiser les réservations',
    bos: 'Vous n’avez pas encore de réservation.',
    iptal: 'Annuler la réservation',
    iptalEdiliyor: 'Annulation...',
    aktif: 'Active',
    iptalEdildi: 'Annulée',
    masa: 'Table',
    girisGerekli: 'Se connecter',
    saatSec: 'Choisir une heure',
    yukleme: 'Chargement des réservations...',
    hataListe: 'Impossible de charger les réservations.'
  }
}

const saatler = ['12:00', '13:30', '19:00', '20:30']

function bugununTarihi() {
  const bugun = new Date()
  const yil = bugun.getFullYear()
  const ay = String(bugun.getMonth() + 1).padStart(2, '0')
  const gun = String(bugun.getDate()).padStart(2, '0')
  return `${yil}-${ay}-${gun}`
}

export default function RezervasyonBolumu({
  dil,
  oturumKullanicisi,
  girisIste
}: Props) {
  const yazi = ceviriler[dil]

  const [tarih, setTarih] = useState(bugununTarihi())
  const [saat, setSaat] = useState('')
  const [kisiSayisi, setKisiSayisi] = useState(2)
  const [gonderiliyor, setGonderiliyor] = useState(false)
  const [mesaj, setMesaj] = useState('')
  const [hata, setHata] = useState('')
  const [rezervasyonlar, setRezervasyonlar] = useState<Rezervasyon[]>([])
  const [listeYukleniyor, setListeYukleniyor] = useState(false)
  const [iptalEdilen, setIptalEdilen] = useState<number | null>(null)

  async function rezervasyonlariYukle() {
    const token = localStorage.getItem('restoranErisimToken')

    if (!token || oturumKullanicisi?.rol !== 'musteri') {
      setRezervasyonlar([])
      return
    }

    setListeYukleniyor(true)
    setHata('')

    try {
      const cevap = await fetch(`${API_ADRESI}/rezervasyonlarim`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const veri = await cevap.json().catch(() => null)

      if (!cevap.ok) {
        throw new Error(
          typeof veri?.detail === 'string'
            ? veri.detail
            : yazi.hataListe
        )
      }

      const liste = Array.isArray(veri)
        ? veri
        : Array.isArray(veri?.items)
          ? veri.items
          : Array.isArray(veri?.rezervasyonlar)
            ? veri.rezervasyonlar
            : []

      setRezervasyonlar(
        liste.map((kayit: any) => ({
          ...kayit,
          saatDilimi: kayit.saatDilimi ?? kayit.saat ?? ''
        }))
      )
    } catch (hataNesnesi) {
      setHata(
        hataNesnesi instanceof Error
          ? hataNesnesi.message
          : yazi.hataListe
      )
    } finally {
      setListeYukleniyor(false)
    }
  }

  useEffect(() => {
    if (oturumKullanicisi?.rol === 'musteri') {
      void rezervasyonlariYukle()
    } else {
      setRezervasyonlar([])
    }
  }, [oturumKullanicisi])

  async function rezervasyonOlustur(olay: React.FormEvent<HTMLFormElement>) {
    olay.preventDefault()
    setMesaj('')
    setHata('')

    if (!oturumKullanicisi) {
      setHata(yazi.giris)
      return
    }

    if (oturumKullanicisi.rol !== 'musteri') {
      setHata(yazi.personel)
      return
    }

    const token = localStorage.getItem('restoranErisimToken')

    if (!token) {
      setHata(yazi.giris)
      return
    }

    setGonderiliyor(true)

    try {
      const cevap = await fetch(`${API_ADRESI}/rezervasyonlar`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tarih,
          saatDilimi: saat,
          kisiSayisi
        })
      })

      const veri = await cevap.json().catch(() => null)

      if (!cevap.ok) {
        const detay = Array.isArray(veri?.detail)
          ? veri.detail.map((hata: any) => hata.msg).join(', ')
          : typeof veri?.detail === 'string'
            ? veri.detail
            : yazi.hata

        throw new Error(detay)
      }

      setMesaj(`${yazi.basarili} (#${veri.id})`)
      setSaat('')
      await rezervasyonlariYukle()
    } catch (hataNesnesi) {
      setHata(
        hataNesnesi instanceof Error
          ? hataNesnesi.message
          : yazi.hata
      )
    } finally {
      setGonderiliyor(false)
    }
  }

  async function rezervasyonuIptalEt(id: number) {
    const token = localStorage.getItem('restoranErisimToken')

    if (!token || iptalEdilen !== null) return

    setIptalEdilen(id)
    setHata('')
    setMesaj('')

    try {
      const cevap = await fetch(
        `${API_ADRESI}/rezervasyonlar/${id}/iptal`,
        {
          method: 'PATCH',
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
            : yazi.hata
        )
      }

      setMesaj(`${yazi.iptalEdildi} (#${id})`)
      await rezervasyonlariYukle()
    } catch (hataNesnesi) {
      setHata(
        hataNesnesi instanceof Error
          ? hataNesnesi.message
          : yazi.hata
      )
    } finally {
      setIptalEdilen(null)
    }
  }

  return (
    <section className="rezervasyon-bolumu" id="rezervasyon">
      <div className="menu-baslik">
        <p className="ust-etiket">YOUR TABLE · MASANIZ · VOTRE TABLE</p>
        <h2>{yazi.baslik}</h2>
        <p>{yazi.aciklama}</p>
      </div>

      <form className="rezervasyon-formu" onSubmit={rezervasyonOlustur}>
        <div className="rezervasyon-alanlari">
          <label>
            {yazi.tarih}
            <input
              type="date"
              min={bugununTarihi()}
              value={tarih}
              onChange={(olay) => setTarih(olay.target.value)}
              required
            />
          </label>

          <label>
            {yazi.saat}
            <select
              value={saat}
              onChange={(olay) => setSaat(olay.target.value)}
              required
            >
              <option value="">{yazi.saatSec}</option>
              {saatler.map((secenek) => (
                <option key={secenek} value={secenek}>
                  {secenek}
                </option>
              ))}
            </select>
          </label>

          <label>
            {yazi.kisi}
            <select
              value={kisiSayisi}
              onChange={(olay) => setKisiSayisi(Number(olay.target.value))}
              required
            >
              {Array.from({ length: 20 }, (_, i) => i + 1).map((sayi) => (
                <option key={sayi} value={sayi}>
                  {sayi}
                </option>
              ))}
            </select>
          </label>
        </div>

        {mesaj && (
          <p className="rezervasyon-basarili" role="status">
            {mesaj}
          </p>
        )}

        {hata && (
          <p className="rezervasyon-hata" role="alert">
            {hata}
          </p>
        )}

        {!oturumKullanicisi && (
          <p className="rezervasyon-bilgi">{yazi.giris}</p>
        )}

        {oturumKullanicisi?.rol === 'personel' && (
          <p className="rezervasyon-bilgi">{yazi.personel}</p>
        )}

        <button
          type="submit"
          className="ana-butonu rezervasyon-gonder"
          disabled={gonderiliyor}
        >
          {gonderiliyor ? yazi.yukleniyor : yazi.ayirt}
        </button>

        {!oturumKullanicisi && (
          <button
            type="button"
            className="rezervasyon-giris-butonu"
            onClick={girisIste}
          >
            {yazi.girisGerekli}
          </button>
        )}
      </form>

      {oturumKullanicisi?.rol === 'musteri' && (
        <div className="rezervasyon-gecmisi">
          <div className="rezervasyon-gecmis-baslik">
            <h3>{yazi.liste}</h3>
            <button
              type="button"
              onClick={() => void rezervasyonlariYukle()}
              disabled={listeYukleniyor}
            >
              {yazi.yenile}
            </button>
          </div>

          {listeYukleniyor && (
            <p className="menu-mesaji">{yazi.yukleme}</p>
          )}

          {!listeYukleniyor && rezervasyonlar.length === 0 && (
            <p className="sepet-bos">{yazi.bos}</p>
          )}

          <div className="rezervasyon-kart-listesi">
            {rezervasyonlar.map((rezervasyon) => (
              <article
                className="rezervasyon-karti"
                key={rezervasyon.id}
              >
                <div>
                  <strong>#{rezervasyon.id}</strong>
                  <p>
                    {rezervasyon.tarih} · {rezervasyon.saatDilimi}
                  </p>
                  <p>{yazi.kisi}: {rezervasyon.kisiSayisi}</p>
                  {rezervasyon.masaNo !== undefined && (
                    <p>{yazi.masa}: {rezervasyon.masaNo}</p>
                  )}
                </div>

                <div className="rezervasyon-kart-islem">
                  <span className={`rezervasyon-durum ${rezervasyon.durum}`}>
                    {rezervasyon.durum === 'iptal'
                      ? yazi.iptalEdildi
                      : yazi.aktif}
                  </span>

                  {rezervasyon.durum === 'aktif' && (
                    <button
                      type="button"
                      className="siparis-iptal-butonu"
                      onClick={() => void rezervasyonuIptalEt(rezervasyon.id)}
                      disabled={iptalEdilen !== null}
                    >
                      {iptalEdilen === rezervasyon.id
                        ? yazi.iptalEdiliyor
                        : yazi.iptal}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
