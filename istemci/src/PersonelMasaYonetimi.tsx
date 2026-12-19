
import { useState, type FormEvent } from 'react'

const API = 'http://127.0.0.1:8000'

export default function PersonelMasaYonetimi() {
  const [masaNo, setMasaNo] = useState('4')
  const [kapasite, setKapasite] = useState('4')
  const [bolum, setBolum] = useState('Salon')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [mesaj, setMesaj] = useState('')
  const [basarili, setBasarili] = useState(false)

  async function masaOlustur(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMesaj('')
    setBasarili(false)

    const token = localStorage.getItem('restoranErisimToken')

    if (!token) {
      setMesaj('Masa eklemek için personel girişi yapmalısınız.')
      return
    }

    setYukleniyor(true)

    try {
      const cevap = await fetch(`${API}/masalar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          no: Number(masaNo),
          kapasite: Number(kapasite),
          bolum: bolum.trim(),
        }),
      })

      const veri = await cevap.json().catch(() => ({}))

      if (!cevap.ok) {
        throw new Error(
          typeof veri.detail === 'string'
            ? veri.detail
            : `Masa eklenemedi. HTTP ${cevap.status}`,
        )
      }

      setBasarili(true)
      setMesaj(
        `Masa #${veri.no} başarıyla oluşturuldu. Kapasite: ${veri.kapasite} kişi. Bölüm: ${veri.bolum}.`,
      )

      setMasaNo(String(Number(masaNo) + 1))
      setKapasite('4')
      setBolum('Salon')
    } catch (hata) {
      setMesaj(
        hata instanceof Error
          ? hata.message
          : 'Masa oluşturulurken bir hata oluştu.',
      )
    } finally {
      setYukleniyor(false)
    }
  }

  return (
    <section className="personel-masa" id="personel-masa">
      <div className="personel-masa-baslik">
        <div>
          <h2>Masa Yönetimi</h2>
          <p>Restorana yeni masa ekleyin ve masa kapasitesini tanımlayın.</p>
        </div>
      </div>

      <form className="personel-masa-formu" onSubmit={masaOlustur}>
        <div className="personel-masa-alan">
          <label htmlFor="masa-no">Masa numarası</label>
          <input
            id="masa-no"
            type="number"
            min="1"
            value={masaNo}
            onChange={(e) => setMasaNo(e.target.value)}
            required
          />
        </div>

        <div className="personel-masa-alan">
          <label htmlFor="masa-kapasite">Kapasite (kişi)</label>
          <input
            id="masa-kapasite"
            type="number"
            min="1"
            max="20"
            value={kapasite}
            onChange={(e) => setKapasite(e.target.value)}
            required
          />
        </div>

        <div className="personel-masa-alan">
          <label htmlFor="masa-bolum">Masa bölümü</label>
          <select
            id="masa-bolum"
            value={bolum}
            onChange={(e) => setBolum(e.target.value)}
            required
          >
            <option value="Salon">Salon</option>
            <option value="Bahce">Bahçe</option>
            <option value="Pencere Kenari">Pencere Kenarı</option>
            <option value="Teras">Teras</option>
            <option value="VIP">VIP</option>
          </select>
        </div>

        <button type="submit" disabled={yukleniyor}>
          {yukleniyor ? 'Ekleniyor...' : 'Yeni Masa Ekle'}
        </button>
      </form>

      {mesaj && (
        <p
          className={`personel-masa-mesaj ${basarili ? 'basarili' : 'hata'}`}
          role="status"
        >
          {mesaj}
        </p>
      )}

      <p className="personel-masa-bilgi">
        Not: Daha önce tanımlanmış masa numarası tekrar eklenemez.
      </p>
    </section>
  )
}
