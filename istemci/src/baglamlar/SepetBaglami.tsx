
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from 'react'

export interface SepetUrunu {
  urunId: number
  ad: string
  fiyat: number
  adet: number
}

interface SepetBaglamiDegerleri {
  urunler: SepetUrunu[]
  toplamAdet: number
  toplamTutar: number
  urunEkle: (urun: Omit<SepetUrunu, 'adet'>) => void
  adetGuncelle: (urunId: number, adet: number) => void
  urunSil: (urunId: number) => void
  sepetiTemizle: () => void
}

const SepetBaglami = createContext<SepetBaglamiDegerleri | undefined>(
  undefined
)

const SEPET_ANAHTARI = 'restoranSepeti'

interface SepetSaglayiciOzellikleri {
  children: ReactNode
}

export function SepetSaglayici({
  children
}: SepetSaglayiciOzellikleri) {
  const [urunler, setUrunler] = useState<SepetUrunu[]>(() => {
    try {
      const kayitliSepet = localStorage.getItem(SEPET_ANAHTARI)

      if (!kayitliSepet) {
        return []
      }

      const cozulmusSepet: unknown = JSON.parse(kayitliSepet)

      if (!Array.isArray(cozulmusSepet)) {
        return []
      }

      return cozulmusSepet
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(SEPET_ANAHTARI, JSON.stringify(urunler))
  }, [urunler])

  function urunEkle(yeniUrun: Omit<SepetUrunu, 'adet'>) {
    setUrunler((oncekiUrunler) => {
      const mevcutUrun = oncekiUrunler.find(
        (urun) => urun.urunId === yeniUrun.urunId
      )

      if (mevcutUrun) {
        return oncekiUrunler.map((urun) =>
          urun.urunId === yeniUrun.urunId
            ? { ...urun, adet: urun.adet + 1 }
            : urun
        )
      }

      return [...oncekiUrunler, { ...yeniUrun, adet: 1 }]
    })
  }

  function adetGuncelle(urunId: number, adet: number) {
    if (adet <= 0) {
      urunSil(urunId)
      return
    }

    setUrunler((oncekiUrunler) =>
      oncekiUrunler.map((urun) =>
        urun.urunId === urunId
          ? { ...urun, adet }
          : urun
      )
    )
  }

  function urunSil(urunId: number) {
    setUrunler((oncekiUrunler) =>
      oncekiUrunler.filter((urun) => urun.urunId !== urunId)
    )
  }

  function sepetiTemizle() {
    setUrunler([])
  }

  const toplamAdet = urunler.reduce(
    (toplam, urun) => toplam + urun.adet,
    0
  )

  const toplamTutar = urunler.reduce(
    (toplam, urun) => toplam + urun.fiyat * urun.adet,
    0
  )

  return (
    <SepetBaglami.Provider
      value={{
        urunler,
        toplamAdet,
        toplamTutar,
        urunEkle,
        adetGuncelle,
        urunSil,
        sepetiTemizle
      }}
    >
      {children}
    </SepetBaglami.Provider>
  )
}

export function useSepet() {
  const baglam = useContext(SepetBaglami)

  if (!baglam) {
    throw new Error(
      'useSepet, SepetSaglayici içerisinde kullanılmalıdır.'
    )
  }

  return baglam
}
