
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Route, Routes } from 'react-router'
import './App.css'
import './Menu.css'
import { useSepet } from './baglamlar/SepetBaglami'
import RezervasyonBolumu from './RezervasyonBolumu'
import PersonelPaneli from './PersonelPaneli'
import PersonelMenuYonetimi from './PersonelMenuYonetimi'
import PersonelRezervasyonYonetimi from './PersonelRezervasyonYonetimi'
import PersonelMasaYonetimi from './PersonelMasaYonetimi'

type Dil = 'tr' | 'en' | 'fr'
type Gorunum = 'tek' | 'hepsi'

interface DilTercihi {
  dil: Dil
  gorunum: Gorunum
}

interface Urun {
  id: number
  kategoriId: number
  ad: string
  aciklama: string
  fiyat: string | number
  mevcut: boolean
}

interface Kategori {
  id: number
  ad: string
  sira: number
  urunler: Urun[]
}

const API_ADRESI = 'http://127.0.0.1:8000'

const dilIsimleri: Record<Dil, string> = {
  tr: 'Türkçe',
  en: 'English',
  fr: 'Français'
}

const bayraklar: Record<Dil, string> = {
  tr: '🇹🇷',
  en: '🇬🇧',
  fr: '🇫🇷'
}

const metinler = {
  karsilama: {
    tr: 'Restoranımıza Hoş Geldiniz',
    en: 'Welcome to Our Restaurant',
    fr: 'Bienvenue dans notre restaurant'
  },
  aciklama: {
    tr: 'Lezzetli yemeklerimizi keşfedin ve masanızı kolayca ayırtın.',
    en: 'Discover our delicious dishes and reserve your table easily.',
    fr: 'Découvrez nos délicieux plats et réservez votre table facilement.'
  },
  dilSec: {
    tr: 'Dilini Seç',
    en: 'Choose Your Language',
    fr: 'Choisissez votre langue'
  },
  gorunumSec: {
    tr: 'Görüntüleme Tercihi',
    en: 'Display Preference',
    fr: "Préférence d'affichage"
  },
  tekDil: {
    tr: 'Yalnızca seçtiğim dil',
    en: 'My selected language only',
    fr: 'Uniquement ma langue choisie'
  },
  tumDiller: {
    tr: 'Üç dili birlikte göster',
    en: 'Show all three languages',
    fr: 'Afficher les trois langues'
  },
  devam: {
    tr: 'Devam Et',
    en: 'Continue',
    fr: 'Continuer'
  },
  dilDegistir: {
    tr: 'Dil Ayarları',
    en: 'Language Settings',
    fr: 'Paramètres de langue'
  },
  anaSayfa: {
    tr: 'Ana Sayfa',
    en: 'Home',
    fr: 'Accueil'
  },
  menu: {
    tr: 'Menü',
    en: 'Menu',
    fr: 'Carte'
  },
  rezervasyon: {
    tr: 'Rezervasyon',
    en: 'Reservation',
    fr: 'Réservation'
  },
  siparislerim: {
    tr: 'Siparişlerim',
    en: 'My Orders',
    fr: 'Mes commandes'
  },
  giris: {
    tr: 'Giriş Yap',
    en: 'Sign In',
    fr: 'Se connecter'
  },
  kesfet: {
    tr: 'Menümüzü Keşfedin',
    en: 'Explore Our Menu',
    fr: 'Découvrez notre carte'
  },
  kesfetAciklama: {
    tr: 'Özenle hazırlanan yemeklerimizle güzel bir deneyime hazır olun.',
    en: 'Get ready for a wonderful experience with our carefully prepared dishes.',
    fr: 'Préparez-vous à vivre une belle expérience avec nos plats soigneusement préparés.'
  },
  menuButon: {
    tr: 'Menüyü Gör',
    en: 'View Menu',
    fr: 'Voir la carte'
  },
  rezervasyonButon: {
    tr: 'Masa Ayırt',
    en: 'Book a Table',
    fr: 'Réserver une table'
  },
  kalite: {
    tr: 'Kaliteli Malzemeler',
    en: 'Quality Ingredients',
    fr: 'Ingrédients de qualité'
  },
  hizmet: {
    tr: 'Özenli Hizmet',
    en: 'Careful Service',
    fr: 'Service attentionné'
  },
  lezzet: {
    tr: 'Eşsiz Lezzet',
    en: 'Unique Flavours',
    fr: 'Saveurs uniques'
  },
  altBilgi: {
    tr: 'Lezzet ve misafirperverliğin buluşma noktası.',
    en: 'Where flavour meets hospitality.',
    fr: "Là où la saveur rencontre l'hospitalité."
  },
  sepeteEkle: {
    tr: 'Sepete Ekle',
    en: 'Add to Cart',
    fr: 'Ajouter au panier'
  },
  mevcutDegil: {
    tr: 'Tükendi',
    en: 'Sold Out',
    fr: 'Épuisé'
  },
  sepetim: {
    tr: 'Sepetim',
    en: 'My Cart',
    fr: 'Mon panier'
  },
  sepetBos: {
    tr: 'Sepetiniz şu anda boş.',
    en: 'Your cart is currently empty.',
    fr: 'Votre panier est actuellement vide.'
  },
  toplam: {
    tr: 'Toplam',
    en: 'Total',
    fr: 'Total'
  },
  urunSayisi: {
    tr: 'Ürün sayısı',
    en: 'Items',
    fr: 'Articles'
  },
  yukleniyor: {
    tr: 'Menü yükleniyor...',
    en: 'Loading menu...',
    fr: 'Chargement du menu...'
  },
  hata: {
    tr: 'Menü yüklenemedi. Sunucunun çalıştığını kontrol edin.',
    en: 'Menu could not be loaded. Check that the server is running.',
    fr: 'Impossible de charger le menu. Vérifiez que le serveur fonctionne.'
  },
  tekrarDene: {
    tr: 'Tekrar Dene',
    en: 'Try Again',
    fr: 'Réessayer'
  },
  tumUrunler: {
    tr: 'Tüm Ürünler',
    en: 'All Products',
    fr: 'Tous les produits'
  },
  hesap: {
    tr: 'Hesabım',
    en: 'My Account',
    fr: 'Mon compte'
  },
  girisYap: {
    tr: 'Giriş Yap',
    en: 'Sign In',
    fr: 'Se connecter'
  },
  kayitOl: {
    tr: 'Kayıt Ol',
    en: 'Register',
    fr: "S'inscrire"
  },
  kullaniciAdi: {
    tr: 'Kullanıcı Adı',
    en: 'Username',
    fr: "Nom d'utilisateur"
  },
  sifre: {
    tr: 'Şifre',
    en: 'Password',
    fr: 'Mot de passe'
  },
  cikisYap: {
    tr: 'Çıkış Yap',
    en: 'Sign Out',
    fr: 'Se déconnecter'
  },
  musteri: {
    tr: 'Müşteri',
    en: 'Customer',
    fr: 'Client'
  },
  personel: {
    tr: 'Personel',
    en: 'Staff',
    fr: 'Personnel'
  },
  hesapOlustur: {
    tr: 'Hesap Oluştur',
    en: 'Create Account',
    fr: 'Créer un compte'
  },
  girisBilgisi: {
    tr: 'Hesabınıza giriş yapın veya yeni hesap oluşturun.',
    en: 'Sign in to your account or create a new one.',
    fr: 'Connectez-vous ou créez un nouveau compte.'
  },
  islemBasarisiz: {
    tr: 'İşlem tamamlanamadı. Bilgilerinizi kontrol edip tekrar deneyin.',
    en: 'The operation failed. Check your details and try again.',
    fr: "L'opération a échoué. Vérifiez vos informations et réessayez."
  },
  hesapGiris: {
    tr: 'Giriş başarılı.',
    en: 'Signed in successfully.',
    fr: 'Connexion réussie.'
  },
  siparisiOnayla: {
    tr: 'Siparişi Onayla',
    en: 'Confirm Order',
    fr: 'Confirmer la commande'
  },
  siparisHazirlaniyor: {
    tr: 'Siparişiniz gönderiliyor...',
    en: 'Submitting your order...',
    fr: 'Envoi de votre commande...'
  },
  siparisBasarili: {
    tr: 'Siparişiniz başarıyla alındı. Sipariş numaranız:',
    en: 'Your order has been received. Your order number is:',
    fr: 'Votre commande a été reçue. Votre numéro de commande est :'
  },
  siparisHata: {
    tr: 'Sipariş oluşturulamadı. Lütfen tekrar deneyin.',
    en: 'The order could not be created. Please try again.',
    fr: 'La commande n’a pas pu être créée. Veuillez réessayer.'
  },
  onceGiris: {
    tr: 'Sipariş vermek için önce müşteri hesabınızla giriş yapmalısınız.',
    en: 'Please sign in with a customer account before ordering.',
    fr: 'Veuillez vous connecter avec un compte client avant de commander.'
  },
  personelSiparisVeremez: {
    tr: 'Personel hesabı üzerinden müşteri siparişi verilemez. Müşteri hesabıyla giriş yapın.',
    en: 'Staff accounts cannot place customer orders. Sign in with a customer account.',
    fr: 'Les comptes du personnel ne peuvent pas passer de commandes client.'
  }
}

interface OturumKullanicisi {
  id: number
  kullaniciAdi: string
  rol: 'musteri' | 'personel'
}

interface SiparisKalemiGorunumu {
  urunId?: number
  urunAdi?: string
  ad?: string
  adet: number
  birimFiyat?: number | string
}

interface SiparisGorunumu {
  id: number
  durum: string
  toplamTutar?: number | string
  olusturmaTarihi?: string
  olusturulmaTarihi?: string
  kalemler?: SiparisKalemiGorunumu[]
}

type MetinAnahtari = keyof typeof metinler

const urunCevirileri: Record<string, {
  ad: Record<Dil, string>
  aciklama: Record<Dil, string>
}> = {
  'Izgara Tavuk': {
    ad: {
      tr: 'Izgara Tavuk',
      en: 'Grilled Chicken',
      fr: 'Poulet grillé'
    },
    aciklama: {
      tr: 'Özenle ızgarada pişirilmiş tavuk.',
      en: 'Carefully grilled chicken.',
      fr: 'Poulet soigneusement grillé.'
    }
  },
  'Köfte': {
    ad: {
      tr: 'Köfte',
      en: 'Turkish Meatballs',
      fr: 'Boulettes de viande turques'
    },
    aciklama: {
      tr: 'Geleneksel Türk usulü köfte.',
      en: 'Traditional Turkish-style meatballs.',
      fr: 'Boulettes traditionnelles à la turque.'
    }
  },
  'Ayran': {
    ad: {
      tr: 'Ayran',
      en: 'Yogurt Drink',
      fr: 'Boisson au yaourt'
    },
    aciklama: {
      tr: 'Geleneksel soğuk yoğurt içeceği.',
      en: 'Traditional cold yogurt drink.',
      fr: 'Boisson traditionnelle froide au yaourt.'
    }
  },
  'Limonata': {
    ad: {
      tr: 'Limonata',
      en: 'Lemonade',
      fr: 'Citronnade'
    },
    aciklama: {
      tr: 'Ferahlatıcı limon içeceği.',
      en: 'Refreshing lemon drink.',
      fr: 'Boisson rafraîchissante au citron.'
    }
  },
  'Sütlaç': {
    ad: {
      tr: 'Sütlaç',
      en: 'Rice Pudding',
      fr: 'Riz au lait'
    },
    aciklama: {
      tr: 'Geleneksel Türk sütlacı.',
      en: 'Traditional Turkish rice pudding.',
      fr: 'Riz au lait traditionnel turc.'
    }
  },
  'Menemen': {
    ad: {
      tr: 'Menemen',
      en: 'Turkish Scrambled Eggs',
      fr: 'Œufs brouillés à la turque'
    },
    aciklama: {
      tr: 'Domates ve biberle hazırlanan yumurta yemeği.',
      en: 'Eggs cooked with tomatoes and peppers.',
      fr: 'Œufs préparés avec des tomates et des poivrons.'
    }
  }
}

const kategoriCevirileri: Record<string, Record<Dil, string>> = {
  'Yemekler': {
    tr: 'Yemekler',
    en: 'Main Dishes',
    fr: 'Plats principaux'
  },
  'İçecekler': {
    tr: 'İçecekler',
    en: 'Drinks',
    fr: 'Boissons'
  },
  'Tatlılar': {
    tr: 'Tatlılar',
    en: 'Desserts',
    fr: 'Desserts'
  },
  'Kahvaltılıklar': {
    tr: 'Kahvaltılıklar',
    en: 'Breakfast',
    fr: 'Petit-déjeuner'
  }
}

function App() {
  const [tercih, setTercih] = useState<DilTercihi | null>(() => {
    const kayitli = localStorage.getItem('restoranDilTercihi')

    if (kayitli) {
      try {
        const cozulmus = JSON.parse(kayitli) as DilTercihi

        if (
          ['tr', 'en', 'fr'].includes(cozulmus.dil) &&
          ['tek', 'hepsi'].includes(cozulmus.gorunum)
        ) {
          return cozulmus
        }
      } catch {
        localStorage.removeItem('restoranDilTercihi')
      }
    }

    return null
  })

  const [seciliDil, setSeciliDil] = useState<Dil>(tercih?.dil ?? 'tr')
  const [seciliGorunum, setSeciliGorunum] = useState<Gorunum>(
    tercih?.gorunum ?? 'tek'
  )
  const [ayarlarAcik, setAyarlarAcik] = useState(false)
  const [kimlikAcik, setKimlikAcik] = useState(false)
  const [kayitModu, setKayitModu] = useState(false)
  const [kullaniciAdi, setKullaniciAdi] = useState('')
  const [sifre, setSifre] = useState('')
  const [kimlikYukleniyor, setKimlikYukleniyor] = useState(false)
  const [kimlikHata, setKimlikHata] = useState('')
  const [siparisYukleniyor, setSiparisYukleniyor] = useState(false)
  const [siparisMesaj, setSiparisMesaj] = useState('')
  const [siparisHata, setSiparisHata] = useState('')
  const [siparislerim, setSiparislerim] = useState<SiparisGorunumu[]>([])
  const [gecmisYukleniyor, setGecmisYukleniyor] = useState(false)
  const [gecmisHata, setGecmisHata] = useState('')
  const [iptalEdilenSiparis, setIptalEdilenSiparis] = useState<number | null>(null)
  const [oturumKullanicisi, setOturumKullanicisi] = useState<OturumKullanicisi | null>(null)

  const [kategoriler, setKategoriler] = useState<Kategori[]>([])
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const [seciliKategori, setSeciliKategori] = useState<number | null>(null)

  const {
    urunler: sepetUrunleri,
    toplamAdet,
    toplamTutar,
    urunEkle,
    adetGuncelle,
    urunSil,
    sepetiTemizle
  } = useSepet()

  useEffect(() => {
    if (tercih) {
      localStorage.setItem('restoranDilTercihi', JSON.stringify(tercih))
    }
  }, [tercih])

  // Sayfa açıldığında kayıtlı oturum tokenını doğrula.
  // React StrictMode tarafından iptal edilen isteklerin sonuçları işlenmez.
  useEffect(() => {
    const token = localStorage.getItem('restoranErisimToken')

    if (!token) {
      setOturumKullanicisi(null)
      return
    }

    const denetimIptal = new AbortController()

    async function oturumuDogrula() {
      try {
        const cevap = await fetch(`${API_ADRESI}/auth/ben`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          },
          signal: denetimIptal.signal
        })

        if (denetimIptal.signal.aborted) return

        if (cevap.status === 401 || cevap.status === 403) {
          localStorage.removeItem('restoranErisimToken')
          setOturumKullanicisi(null)
          return
        }

        if (!cevap.ok) {
          throw new Error(`Oturum kontrolü başarısız. HTTP ${cevap.status}`)
        }

        const kullanici: OturumKullanicisi = await cevap.json()

        if (!denetimIptal.signal.aborted) {
          setOturumKullanicisi(kullanici)
        }
      } catch (hataNesnesi) {
        if (
          hataNesnesi instanceof Error &&
          hataNesnesi.name === 'AbortError'
        ) {
          return
        }

        // Bağlantı hatasında token silinmez.
        console.error('Oturum kontrolü sırasında hata:', hataNesnesi)
      }
    }

    void oturumuDogrula()

    return () => {
      denetimIptal.abort()
    }
  }, [])

  async function kimlikFormuGonder(olay: FormEvent<HTMLFormElement>) {
    olay.preventDefault()
    setKimlikYukleniyor(true)
    setKimlikHata('')

    try {
      if (kayitModu) {
        const kayitCevabi = await fetch(`${API_ADRESI}/auth/kayit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kullaniciAdi, sifre })
        })

        if (!kayitCevabi.ok) {
          const hataVerisi = await kayitCevabi.json().catch(() => null)
          const ayrinti = hataVerisi?.detail
          throw new Error(typeof ayrinti === 'string' ? ayrinti : 'Kayıt işlemi başarısız.')
        }
      }

      const formVerisi = new URLSearchParams()
      formVerisi.set('username', kullaniciAdi)
      formVerisi.set('password', sifre)

      const girisCevabi = await fetch(`${API_ADRESI}/auth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formVerisi.toString()
      })

      if (!girisCevabi.ok) {
        const hataVerisi = await girisCevabi.json().catch(() => null)
        const ayrinti = hataVerisi?.detail
        throw new Error(typeof ayrinti === 'string' ? ayrinti : 'Kullanıcı adı veya şifre hatalı.')
      }

      const tokenVerisi: { access_token: string; token_type: string } = await girisCevabi.json()

      localStorage.setItem('restoranErisimToken', tokenVerisi.access_token)

      const kullaniciCevabi = await fetch(`${API_ADRESI}/auth/ben`, {
        headers: { Authorization: `Bearer ${tokenVerisi.access_token}` }
      })

      if (!kullaniciCevabi.ok) {
        localStorage.removeItem('restoranErisimToken')
        throw new Error('Kullanıcı bilgileri alınamadı.')
      }

      const kullanici: OturumKullanicisi = await kullaniciCevabi.json()

      setOturumKullanicisi(kullanici)
      setKimlikAcik(false)
      setKullaniciAdi('')
      setSifre('')
    } catch (hataNesnesi) {
      setKimlikHata(
        hataNesnesi instanceof Error
          ? hataNesnesi.message
          : metinler.islemBasarisiz[seciliDil]
      )
    } finally {
      setKimlikYukleniyor(false)
    }
  }

  function oturumuKapat() {
    localStorage.removeItem('restoranErisimToken')
    setOturumKullanicisi(null)
    setSiparislerim([])
    setGecmisHata('')
    setSiparisMesaj('')
    setSiparisHata('')
  }

  async function siparisOlustur() {
    if (sepetUrunleri.length === 0 || siparisYukleniyor) return

    if (!oturumKullanicisi) {
      setKayitModu(false)
      setKimlikHata(metinler.onceGiris[seciliDil])
      setKimlikAcik(true)
      return
    }

    if (oturumKullanicisi.rol !== 'musteri') {
      setSiparisHata(metinler.personelSiparisVeremez[seciliDil])
      setSiparisMesaj('')
      return
    }

    const token = localStorage.getItem('restoranErisimToken')

    if (!token) {
      setOturumKullanicisi(null)
      setKimlikAcik(true)
      setKimlikHata(metinler.onceGiris[seciliDil])
      return
    }

    setSiparisYukleniyor(true)
    setSiparisHata('')
    setSiparisMesaj('')

    try {
      const basliklar = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }

      const taslakCevabi = await fetch(`${API_ADRESI}/siparisler`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })

      const taslakVerisi = await taslakCevabi.json().catch(() => null)

      if (!taslakCevabi.ok) {
        const ayrinti = taslakVerisi?.detail
        throw new Error(typeof ayrinti === 'string' ? ayrinti : metinler.siparisHata[seciliDil])
      }

      const siparisId = taslakVerisi?.id

      if (typeof siparisId !== 'number') {
        throw new Error('Sunucudan geçerli sipariş numarası alınamadı.')
      }

      for (const urun of sepetUrunleri) {
        const kalemCevabi = await fetch(`${API_ADRESI}/siparisler/${siparisId}/kalemler`, {
          method: 'POST',
          headers: basliklar,
          body: JSON.stringify({
            urunId: urun.urunId,
            adet: urun.adet
          })
        })

        const kalemVerisi = await kalemCevabi.json().catch(() => null)

        if (!kalemCevabi.ok) {
          const ayrinti = kalemVerisi?.detail
          throw new Error(typeof ayrinti === 'string' ? ayrinti : metinler.siparisHata[seciliDil])
        }
      }

      const onayCevabi = await fetch(`${API_ADRESI}/siparisler/${siparisId}/onayla`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })

      const onayVerisi = await onayCevabi.json().catch(() => null)

      if (!onayCevabi.ok) {
        const ayrinti = onayVerisi?.detail
        throw new Error(typeof ayrinti === 'string' ? ayrinti : metinler.siparisHata[seciliDil])
      }

      sepetiTemizle()
      setSiparisMesaj(`${metinler.siparisBasarili[seciliDil]} ${siparisId}`)
      await siparislerimiYukle()
    } catch (hataNesnesi) {
      setSiparisHata(
        hataNesnesi instanceof Error
          ? hataNesnesi.message
          : metinler.siparisHata[seciliDil]
      )
    } finally {
      setSiparisYukleniyor(false)
    }
  }

  async function siparislerimiYukle() {
    const token = localStorage.getItem('restoranErisimToken')

    if (!token || oturumKullanicisi?.rol !== 'musteri') {
      setSiparislerim([])
      return
    }

    setGecmisYukleniyor(true)
    setGecmisHata('')

    try {
      const cevap = await fetch(`${API_ADRESI}/siparislerim`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      const veri = await cevap.json().catch(() => null)

      if (!cevap.ok) {
        const ayrinti = veri?.detail
        throw new Error(typeof ayrinti === 'string' ? ayrinti : (seciliDil === 'en' ? 'Could not load order history.' : seciliDil === 'fr' ? 'Impossible de charger l’historique des commandes.' : 'Sipariş geçmişi alınamadı.'))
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

      setSiparislerim(liste)
    } catch (hataNesnesi) {
      setGecmisHata(
        hataNesnesi instanceof Error
          ? hataNesnesi.message
          : (seciliDil === 'en' ? 'Could not load order history.' : seciliDil === 'fr' ? 'Impossible de charger l’historique des commandes.' : 'Sipariş geçmişi alınamadı.')
      )
    } finally {
      setGecmisYukleniyor(false)
    }
  }

  async function siparisiIptalEt(siparisId: number) {
    const token = localStorage.getItem('restoranErisimToken')

    if (!token || iptalEdilenSiparis !== null) return

    setIptalEdilenSiparis(siparisId)
    setGecmisHata('')

    try {
      const cevap = await fetch(`${API_ADRESI}/siparisler/${siparisId}/durum`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ yeniDurum: 'iptal' })
      })

      const veri = await cevap.json().catch(() => null)

      if (!cevap.ok) {
        const ayrinti = veri?.detail
        throw new Error(typeof ayrinti === 'string' ? ayrinti : (seciliDil === 'en' ? 'Could not cancel the order.' : seciliDil === 'fr' ? 'Impossible d’annuler la commande.' : 'Sipariş iptal edilemedi.'))
      }

      await siparislerimiYukle()
    } catch (hataNesnesi) {
      setGecmisHata(
        hataNesnesi instanceof Error
          ? hataNesnesi.message
          : (seciliDil === 'en' ? 'Could not cancel the order.' : seciliDil === 'fr' ? 'Impossible d’annuler la commande.' : 'Sipariş iptal edilemedi.')
      )
    } finally {
      setIptalEdilenSiparis(null)
    }
  }

  useEffect(() => {
    if (oturumKullanicisi?.rol === 'musteri') {
      void siparislerimiYukle()
    } else {
      setSiparislerim([])
    }
  }, [oturumKullanicisi])

  async function menuYukle() {
    setYukleniyor(true)
    setHata('')

    try {
      const cevap = await fetch(`${API_ADRESI}/menu`)

      if (!cevap.ok) {
        throw new Error('Menü isteği başarısız.')
      }

      const veri: Kategori[] = await cevap.json()
      setKategoriler(veri)
    } catch {
      setHata('hata')
    } finally {
      setYukleniyor(false)
    }
  }

  useEffect(() => {
    void menuYukle()
  }, [])

  const gosterilenKategoriler = useMemo(() => {
    if (seciliKategori === null) {
      return kategoriler
    }

    return kategoriler.filter(
      (kategori) => kategori.id === seciliKategori
    )
  }, [kategoriler, seciliKategori])

  function metin(anahtar: MetinAnahtari) {
    const ceviriler = metinler[anahtar]

    if (!tercih || tercih.gorunum === 'tek') {
      return <span>{ceviriler[tercih?.dil ?? seciliDil]}</span>
    }

    const diller: Dil[] = [
      tercih.dil,
      ...(['tr', 'en', 'fr'] as Dil[]).filter(
        (dil) => dil !== tercih.dil
      )
    ]

    return (
      <span className="coklu-metin">
        {diller.map((dil) => (
          <span
            className={dil === tercih.dil ? 'ana-ceviri' : 'alt-ceviri'}
            key={dil}
          >
            {ceviriler[dil]}
          </span>
        ))}
      </span>
    )
  }

  function urunMetni(
    ceviriler: Record<Dil, string>,
    sinif = ''
  ) {
    if (!tercih || tercih.gorunum === 'tek') {
      return (
        <span className={sinif}>
          {ceviriler[tercih?.dil ?? seciliDil]}
        </span>
      )
    }

    const diller: Dil[] = [
      tercih.dil,
      ...(['tr', 'en', 'fr'] as Dil[]).filter(
        (dil) => dil !== tercih.dil
      )
    ]

    return (
      <span className={`coklu-metin ${sinif}`}>
        {diller.map((dil) => (
          <span
            className={dil === tercih.dil ? 'ana-ceviri' : 'alt-ceviri'}
            key={dil}
          >
            {ceviriler[dil]}
          </span>
        ))}
      </span>
    )
  }

  function kategoriAdi(ad: string) {
    const ceviri = kategoriCevirileri[ad]

    if (!ceviri) return ad

    return urunMetni(ceviri)
  }

  function urunAdi(ad: string) {
    const ceviri = urunCevirileri[ad]

    if (!ceviri) return ad

    return urunMetni(ceviri.ad)
  }

  function urunAciklamasi(urun: Urun) {
    const ceviri = urunCevirileri[urun.ad]

    if (ceviri) {
      return urunMetni(ceviri.aciklama)
    }

    return urun.aciklama
  }

  function tercihleriKaydet() {
    setTercih({
      dil: seciliDil,
      gorunum: seciliGorunum
    })

    setAyarlarAcik(false)
  }

  function dilButonlari() {
    return (
      <div className="dil-listesi">
        {(['tr', 'en', 'fr'] as Dil[]).map((dil) => (
          <button
            type="button"
            key={dil}
            className={`dil-secim-kart ${seciliDil === dil ? 'secili' : ''}`}
            onClick={() => setSeciliDil(dil)}
            aria-pressed={seciliDil === dil}
          >
            <span className="dil-bayragi">{bayraklar[dil]}</span>
            <span>{dilIsimleri[dil]}</span>
            {seciliDil === dil && (
              <span className="secim-isareti">✓</span>
            )}
          </button>
        ))}
      </div>
    )
  }

  function ayarlarPaneli() {
    return (
      <div className="ayarlar-kaplama">
        <section className="ayarlar-karti">
          <button
            className="kapat-butonu"
            type="button"
            onClick={() => setAyarlarAcik(false)}
            aria-label="Close"
          >
            ×
          </button>

          <p className="ust-etiket">LANGUAGE / DİL / LANGUE</p>
          <h2>{tercih ? metin('dilDegistir') : metinler.dilSec.tr}</h2>

          <h3>{metinler.dilSec.en} / {metinler.dilSec.tr}</h3>
          {dilButonlari()}

          <h3>{metinler.gorunumSec.tr}</h3>

          <div className="gorunum-secimleri">
            <button
              type="button"
              className={`gorunum-kart ${seciliGorunum === 'tek' ? 'secili' : ''}`}
              onClick={() => setSeciliGorunum('tek')}
            >
              <strong>{metinler.tekDil[seciliDil]}</strong>
              <span>1 dil</span>
            </button>

            <button
              type="button"
              className={`gorunum-kart ${seciliGorunum === 'hepsi' ? 'secili' : ''}`}
              onClick={() => setSeciliGorunum('hepsi')}
            >
              <strong>{metinler.tumDiller[seciliDil]}</strong>
              <span>Türkçe · English · Français</span>
            </button>
          </div>

          <button
            type="button"
            className="ana-butonu tam-genislik"
            onClick={tercihleriKaydet}
          >
            {metinler.devam[seciliDil]}
          </button>
        </section>
      </div>
    )
  }

  if (!tercih) {
    return (
      <main className="dil-ekrani">
        <section className="dil-karsilama">
          <div className="marka-isareti">R</div>
          <p className="ust-etiket">RESTAURANT · RESTORAN · RESTAURANT</p>

          <h1>
            {metinler.karsilama.en}
            <span>{metinler.karsilama.tr}</span>
            <span>{metinler.karsilama.fr}</span>
          </h1>

          <p className="karsilama-aciklama">{metinler.aciklama.tr}</p>
          <p className="karsilama-aciklama ikincil">{metinler.aciklama.en}</p>
          <p className="karsilama-aciklama ikincil">{metinler.aciklama.fr}</p>

          <div className="dil-formu">
            <h2>{metinler.dilSec.en}</h2>
            <p>{metinler.dilSec.tr} · {metinler.dilSec.fr}</p>

            {dilButonlari()}

            <div className="form-ayirici" />

            <h2>{metinler.gorunumSec.en}</h2>
            <p>{metinler.gorunumSec.tr}</p>

            <div className="gorunum-secimleri">
              <button
                type="button"
                className={`gorunum-kart ${seciliGorunum === 'tek' ? 'secili' : ''}`}
                onClick={() => setSeciliGorunum('tek')}
              >
                <strong>{metinler.tekDil[seciliDil]}</strong>
                <span>1 language / 1 dil / 1 langue</span>
              </button>

              <button
                type="button"
                className={`gorunum-kart ${seciliGorunum === 'hepsi' ? 'secili' : ''}`}
                onClick={() => setSeciliGorunum('hepsi')}
              >
                <strong>{metinler.tumDiller[seciliDil]}</strong>
                <span>Türkçe · English · Français</span>
              </button>
            </div>

            <button
              type="button"
              className="ana-butonu tam-genislik"
              onClick={tercihleriKaydet}
            >
              {metinler.devam[seciliDil]} →
            </button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <div className="uygulama">
      <header className="ust-menu">
        <Link className="marka" to="/">
          <span className="marka-isareti kucuk">R</span>
          <span>RESTAURANT</span>
        </Link>

        <nav className="navigasyon">
          <Link to="/">{metin('anaSayfa')}</Link>
          <Link to="/menu">{metin('menu')}</Link>
          <Link to="/rezervasyon">{metin('rezervasyon')}</Link>
          {oturumKullanicisi?.rol === 'personel' && (
          <>
            <Link to="/personel">Personel Paneli</Link>
            <Link to="/personel/menu">Menü Yönetimi</Link>
            <Link to="/personel/rezervasyonlar">Rezervasyonlar</Link>
            <Link to="/personel/masalar">Masalar</Link>
          </>
        )}
          {oturumKullanicisi?.rol === 'musteri' && (
            <Link to="/siparislerim">{metin('siparislerim')}</Link>
          )}
        </nav>

        {oturumKullanicisi ? (
          <div className="oturum-alani">
            <span className="oturum-bilgisi">
              {oturumKullanicisi.kullaniciAdi}
              <small>
                {oturumKullanicisi.rol === 'personel'
                  ? metin('personel')
                  : metin('musteri')}
              </small>
            </span>

            <button
              type="button"
              className="hesap-butonu"
              onClick={oturumuKapat}
            >
              {metin('cikisYap')}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="hesap-butonu"
            onClick={() => {
              setKayitModu(false)
              setKimlikHata('')
              setKimlikAcik(true)
            }}
          >
            {metin('girisYap')}
          </button>
        )}

        <button
          type="button"
          className="ayar-butonu"
          onClick={() => {
            setSeciliDil(tercih.dil)
            setSeciliGorunum(tercih.gorunum)
            setAyarlarAcik(true)
          }}
        >
          🌐 {metin('dilDegistir')}
        </button>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<>
        <section className="kahraman">
          <div className="kahraman-icerik">
            <p className="ust-etiket">TASTE · LEZZET · SAVEUR</p>
            <h1>{metin('karsilama')}</h1>
            <p className="kahraman-aciklama">{metin('aciklama')}</p>

            <div className="kahraman-butonlari">
              <Link to="/menu" className="ana-butonu">
                {metin('menuButon')}
              </Link>
              <Link to="/rezervasyon" className="ikincil-butonu">
                {metin('rezervasyonButon')}
              </Link>
            </div>
          </div>

          <div className="yemek-gorseli" aria-label="Restaurant dining">
            <span>✦</span>
            <div className="tabak">🍽️</div>
            <p>FRESH · FRESH · FRAIS</p>
          </div>
        </section>

        <section className="ozellikler" id="ozellikler">
          <article className="ozellik-karti">
            <span>✧</span>
            <h2>{metin('kalite')}</h2>
          </article>
          <article className="ozellik-karti">
            <span>♧</span>
            <h2>{metin('hizmet')}</h2>
          </article>
          <article className="ozellik-karti">
            <span>♡</span>
            <h2>{metin('lezzet')}</h2>
          </article>
        </section>

        <section className="menu-tanitim" id="menu">
          <p className="ust-etiket">OUR KITCHEN · MUTFAĞIMIZ</p>
          <h2>{metin('kesfet')}</h2>
          <p>{metin('kesfetAciklama')}</p>
          <Link to="/menu" className="ana-butonu">
            {metin('menuButon')} →
          </Link>
        </section>
          </>} />
          <Route path="/menu" element={<>
        <section className="gercek-menu" id="urun-listesi">
          <div className="menu-baslik">
            <p className="ust-etiket">OUR MENU · MENÜMÜZ · NOTRE CARTE</p>
            <h2>{metin('menu')}</h2>
          </div>

          <div className="kategori-filtreleri">
            <button
              type="button"
              className={seciliKategori === null ? 'aktif' : ''}
              onClick={() => setSeciliKategori(null)}
            >
              {metin('tumUrunler')}
            </button>

            {kategoriler.map((kategori) => (
              <button
                type="button"
                key={kategori.id}
                className={seciliKategori === kategori.id ? 'aktif' : ''}
                onClick={() => setSeciliKategori(kategori.id)}
              >
                {kategoriAdi(kategori.ad)}
              </button>
            ))}
          </div>

          {yukleniyor && (
            <p className="menu-mesaji">{metin('yukleniyor')}</p>
          )}

          {hata && (
            <div className="menu-hata">
              <p>{metin('hata')}</p>
              <button type="button" onClick={() => void menuYukle()}>
                {metin('tekrarDene')}
              </button>
            </div>
          )}

          {!yukleniyor && !hata && (
            <div className="kategori-listesi">
              {gosterilenKategoriler.map((kategori) => (
                <section className="urun-kategori" key={kategori.id}>
                  <h3>{kategoriAdi(kategori.ad)}</h3>

                  <div className="urun-kartlari">
                    {kategori.urunler.map((urun) => (
                      <article
                        className={`urun-karti ${!urun.mevcut ? 'urun-tukendi' : ''}`}
                        key={urun.id}
                      >
                        <div className="urun-resim-alani">
                          <span>🍽️</span>
                          {!urun.mevcut && (
                            <span className="tukendi-etiketi">
                              {metin('mevcutDegil')}
                            </span>
                          )}
                        </div>

                        <div className="urun-bilgileri">
                          <h4>{urunAdi(urun.ad)}</h4>
                          <p>{urunAciklamasi(urun)}</p>

                          <div className="urun-alt">
                            <strong>
                              {Number(urun.fiyat).toLocaleString(
                                tercih.dil === 'tr'
                                  ? 'tr-TR'
                                  : tercih.dil === 'fr'
                                    ? 'fr-FR'
                                    : 'en-GB',
                                {
                                  style: 'currency',
                                  currency: 'TRY'
                                }
                              )}
                            </strong>

                            <button
                              type="button"
                              disabled={!urun.mevcut}
                              onClick={() => urunEkle({
                                urunId: urun.id,
                                ad: urun.ad,
                                fiyat: Number(urun.fiyat)
                              })}
                            >
                              {metin('sepeteEkle')}
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </section>

        <section className="sepet-bolumu" id="sepet">
          <div className="menu-baslik">
            <p className="ust-etiket">YOUR ORDER · SİPARİŞİNİZ</p>
            <h2>{metin('sepetim')}</h2>
          </div>

          {siparisMesaj && (
            <p className="siparis-basarili" role="status">
              {siparisMesaj}
            </p>
          )}

          {siparisHata && (
            <p className="siparis-hata" role="alert">
              {siparisHata}
            </p>
          )}

          {sepetUrunleri.length === 0 ? (
            <p className="sepet-bos">{metin('sepetBos')}</p>
          ) : (
            <div className="sepet-icerik">
              {sepetUrunleri.map((urun) => (
                <div className="sepet-satiri" key={urun.urunId}>
                  <div>
                    <strong>{urunAdi(urun.ad)}</strong>
                    <span>
                      {(urun.fiyat * urun.adet).toFixed(2)} TL
                    </span>
                  </div>

                  <div className="sepet-adet">
                    <button
                      type="button"
                      onClick={() => adetGuncelle(urun.urunId, urun.adet - 1)}
                    >
                      −
                    </button>
                    <span>{urun.adet}</span>
                    <button
                      type="button"
                      onClick={() => adetGuncelle(urun.urunId, urun.adet + 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="sepet-sil"
                      onClick={() => urunSil(urun.urunId)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}

              <div className="sepet-toplam">
                <span>
                  {metin('urunSayisi')}: {toplamAdet}
                </span>
                <strong>
                  {metin('toplam')}: {toplamTutar.toFixed(2)} TL
                </strong>
              </div>

              <p className="sepet-notu">
                Sipariş onayında fiyatlar sunucu tarafından yeniden hesaplanır.
              </p>

              <button
                type="button"
                className="siparis-onay-butonu"
                onClick={() => void siparisOlustur()}
                disabled={siparisYukleniyor || sepetUrunleri.length === 0}
              >
                {siparisYukleniyor
                  ? metin('siparisHazirlaniyor')
                  : metin('siparisiOnayla')}
              </button>
            </div>
          )}
        </section>
          </>} />
          <Route
            path="/siparislerim"
            element={
              oturumKullanicisi?.rol === 'musteri' ? (
                <>
          <section className="siparis-gecmisi" id="siparislerim">
            <div className="menu-baslik">
              <p className="ust-etiket">{seciliDil === 'en' ? 'ORDER HISTORY' : seciliDil === 'fr' ? 'HISTORIQUE DES COMMANDES' : 'SİPARİŞ GEÇMİŞİ'}</p>
              <h2>{metin('siparislerim')}</h2>
              <p>
                {seciliDil === 'en' ? 'You can track your orders and their current status here.' : seciliDil === 'fr' ? 'Vous pouvez suivre vos commandes et leur état actuel ici.' : 'Verdiğiniz siparişleri ve güncel durumlarını buradan takip edebilirsiniz.'}
              </p>
            </div>

            <div className="gecmis-araclari">
              <button
                type="button"
                className="gecmis-yenile-butonu"
                onClick={() => void siparislerimiYukle()}
                disabled={gecmisYukleniyor}
              >
                {gecmisYukleniyor ? (seciliDil === 'en' ? 'Loading...' : seciliDil === 'fr' ? 'Chargement...' : 'Yükleniyor...') : (seciliDil === 'en' ? 'Refresh Orders' : seciliDil === 'fr' ? 'Actualiser les commandes' : 'Siparişleri Yenile')}
              </button>
            </div>

            {gecmisHata && (
              <p className="siparis-hata" role="alert">
                {gecmisHata}
              </p>
            )}

            {gecmisYukleniyor && siparislerim.length === 0 && (
              <p className="menu-mesaji">{seciliDil === 'en' ? 'Loading your orders...' : seciliDil === 'fr' ? 'Chargement de vos commandes...' : 'Siparişleriniz yükleniyor...'}</p>
            )}

            {!gecmisYukleniyor && siparislerim.length === 0 && !gecmisHata && (
              <p className="sepet-bos">{seciliDil === 'en' ? 'You have no orders yet.' : seciliDil === 'fr' ? 'Vous n’avez pas encore de commandes.' : 'Henüz siparişiniz bulunmuyor.'}</p>
            )}

            <div className="siparis-kart-listesi">
              {siparislerim.map((siparis) => (
                <article className="siparis-gecmis-karti" key={siparis.id}>
                  <div className="siparis-gecmis-ust">
                    <div>
                      <strong>{seciliDil === 'en' ? 'Order' : seciliDil === 'fr' ? 'Commande' : 'Sipariş'} #{siparis.id}</strong>
                      <span>
                        {siparis.olusturmaTarihi || siparis.olusturulmaTarihi
                          ? new Date(
                              siparis.olusturmaTarihi ||
                              siparis.olusturulmaTarihi ||
                              ''
                            ).toLocaleString(seciliDil === 'tr' ? 'tr-TR' : seciliDil === 'fr' ? 'fr-FR' : 'en-GB')
                          : ''}
                      </span>
                    </div>

                    <span className={`siparis-durum durum-${siparis.durum}`}>
                      {({
                        taslak: seciliDil === 'en' ? 'Draft' : seciliDil === 'fr' ? 'Brouillon' : 'Taslak',
                        alindi: seciliDil === 'en' ? 'Received' : seciliDil === 'fr' ? 'Reçue' : 'Alındı',
                        hazirlaniyor: seciliDil === 'en' ? 'Preparing' : seciliDil === 'fr' ? 'En préparation' : 'Hazırlanıyor',
                        hazir: seciliDil === 'en' ? 'Ready' : seciliDil === 'fr' ? 'Prête' : 'Hazır',
                        teslim: seciliDil === 'en' ? 'Delivered' : seciliDil === 'fr' ? 'Livrée' : 'Teslim Edildi',
                        iptal: seciliDil === 'en' ? 'Cancelled' : seciliDil === 'fr' ? 'Annulée' : 'İptal Edildi'
                      } as Record<string, string>)[siparis.durum] || siparis.durum}
                    </span>
                  </div>

                  {siparis.kalemler && siparis.kalemler.length > 0 && (
                    <ul className="siparis-kalem-listesi">
                      {siparis.kalemler.map((kalem, sira) => (
                        <li key={`${siparis.id}-${kalem.urunId ?? sira}`}>
                          <span>
                            {kalem.urunAdi ||
                              kalem.ad ||
                              `Ürün #${kalem.urunId ?? ''}`}
                          </span>
                          <span>{kalem.adet} {seciliDil === 'en' ? 'pcs' : seciliDil === 'fr' ? 'article(s)' : 'adet'}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="siparis-gecmis-alt">
                    <strong>
                      {seciliDil === 'en' ? 'Total:' : seciliDil === 'fr' ? 'Total :' : 'Toplam:'}{' '}
                      {Number(siparis.toplamTutar ?? 0).toLocaleString(seciliDil === 'tr' ? 'tr-TR' : seciliDil === 'fr' ? 'fr-FR' : 'en-GB', {
                        style: 'currency',
                        currency: 'TRY'
                      })}
                    </strong>

                    {siparis.durum === 'alindi' && (
                      <button
                        type="button"
                        className="siparis-iptal-butonu"
                        onClick={() => void siparisiIptalEt(siparis.id)}
                        disabled={iptalEdilenSiparis !== null}
                      >
                        {iptalEdilenSiparis === siparis.id
                          ? (seciliDil === 'en' ? 'Cancelling...' : seciliDil === 'fr' ? 'Annulation...' : 'İptal ediliyor...')
                          : (seciliDil === 'en' ? 'Cancel Order' : seciliDil === 'fr' ? 'Annuler la commande' : 'Siparişi İptal Et')}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
                </>
              ) : (
                <section className="siparis-gecmisi">
                  <h2>{seciliDil === 'en' ? 'Customer account required' : seciliDil === 'fr' ? 'Compte client requis' : 'Müşteri hesabı gerekli'}</h2>
                  <p>{seciliDil === 'en' ? 'Sign in with your customer account to view your orders.' : seciliDil === 'fr' ? 'Connectez-vous avec votre compte client pour voir vos commandes.' : 'Siparişlerinizi görmek için müşteri hesabınızla giriş yapın.'}</p>
                  <button type="button" className="ana-butonu" onClick={() => { setKayitModu(false); setKimlikHata(''); setKimlikAcik(true) }}>{metin('girisYap')}</button>
                </section>
              )
            }
          />
          <Route path="/rezervasyon" element={<>
<RezervasyonBolumu
          dil={tercih.dil}
          oturumKullanicisi={oturumKullanicisi}
          girisIste={() => {
            setKayitModu(false)
            setKimlikHata('')
            setKimlikAcik(true)
          }}
        />
          </>} />
          <Route
            path="/personel"
            element={oturumKullanicisi?.rol === 'personel' ? <PersonelPaneli aktif={true} /> : <section className="siparis-gecmisi"><h2>Personel girişi gerekli</h2><p>Bu sayfayı görüntülemek için personel hesabıyla giriş yapın.</p><button type="button" className="ana-butonu" onClick={() => { setKayitModu(false); setKimlikHata(''); setKimlikAcik(true) }}>{metin('girisYap')}</button></section>}
          />
          <Route
            path="/personel/menu"
            element={oturumKullanicisi?.rol === 'personel' ? <PersonelMenuYonetimi dil={tercih.dil} /> : <section className="siparis-gecmisi"><h2>Personel girişi gerekli</h2><p>Bu sayfayı görüntülemek için personel hesabıyla giriş yapın.</p></section>}
          />
          <Route
            path="/personel/rezervasyonlar"
            element={oturumKullanicisi?.rol === 'personel' ? <PersonelRezervasyonYonetimi dil={tercih.dil} /> : <section className="siparis-gecmisi"><h2>Personel girişi gerekli</h2><p>Bu sayfayı görüntülemek için personel hesabıyla giriş yapın.</p></section>}
          />
          <Route
            path="/personel/masalar"
            element={oturumKullanicisi?.rol === 'personel' ? <PersonelMasaYonetimi /> : <section className="siparis-gecmisi"><h2>Personel girişi gerekli</h2><p>Bu sayfayı görüntülemek için personel hesabıyla giriş yapın.</p></section>}
          />
          <Route path="*" element={<section className="siparis-gecmisi"><h2>Sayfa bulunamadı</h2><Link to="/" className="ana-butonu">Ana sayfaya dön</Link></section>} />
        </Routes>
      </main>

      <footer className="alt-bilgi">
        <span>RESTAURANT</span>
        <p>{metin('altBilgi')}</p>
        <button
          type="button"
          className="alt-dil-butonu"
          onClick={() => {
            setSeciliDil(tercih.dil)
            setSeciliGorunum(tercih.gorunum)
            setAyarlarAcik(true)
          }}
        >
          🌐 {dilIsimleri[tercih.dil]}
        </button>
      </footer>

      {ayarlarAcik && ayarlarPaneli()}

      {kimlikAcik && (
        <div
          className="kimlik-kaplama"
          onMouseDown={(olay) => {
            if (olay.target === olay.currentTarget) {
              setKimlikAcik(false)
            }
          }}
        >
          <section
            className="kimlik-karti"
            role="dialog"
            aria-modal="true"
            aria-labelledby="kimlik-baslik"
          >
            <button
              type="button"
              className="kapat-butonu"
              aria-label="Close"
              onClick={() => setKimlikAcik(false)}
            >
              ×
            </button>

            <p className="ust-etiket">RESTAURANT ACCOUNT</p>
            <h2 id="kimlik-baslik">
              {kayitModu ? metin('kayitOl') : metin('girisYap')}
            </h2>
            <p className="kimlik-aciklama">{metin('girisBilgisi')}</p>

            <form className="kimlik-formu" onSubmit={kimlikFormuGonder}>
              <label htmlFor="hesap-kullanici-adi">
                {metin('kullaniciAdi')}
              </label>
              <input
                id="hesap-kullanici-adi"
                type="text"
                autoComplete="username"
                minLength={3}
                maxLength={50}
                required
                value={kullaniciAdi}
                onChange={(olay) => setKullaniciAdi(olay.target.value)}
              />

              <label htmlFor="hesap-sifre">{metin('sifre')}</label>
              <input
                id="hesap-sifre"
                type="password"
                autoComplete={kayitModu ? 'new-password' : 'current-password'}
                minLength={8}
                maxLength={72}
                required
                value={sifre}
                onChange={(olay) => setSifre(olay.target.value)}
              />

              {kimlikHata && (
                <p className="kimlik-hata" role="alert">
                  {kimlikHata}
                </p>
              )}

              <button
                className="ana-butonu tam-genislik"
                type="submit"
                disabled={kimlikYukleniyor}
              >
                {kimlikYukleniyor
                  ? '...'
                  : kayitModu
                    ? metin('hesapOlustur')
                    : metin('girisYap')}
              </button>
            </form>

            <button
              type="button"
              className="kimlik-mod-degistir"
              onClick={() => {
                setKayitModu(!kayitModu)
                setKimlikHata('')
              }}
            >
              {kayitModu ? metin('girisYap') : metin('kayitOl')}
            </button>
          </section>
        </div>
      )}

      <Link className="sepet-kisayolu" to="/menu">
        🛒 {metin('sepetim')} ({toplamAdet})
      </Link>
    </div>
  )
}

export default App
