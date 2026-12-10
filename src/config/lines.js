// Kullanıcıya görünen arayüz metinleri. Replikler ve bitiş mesajları sonraki aşamalarda buraya eklenir.
export const UI_TEXT = {
  startKicker: 'ANKARA · KIZILAY',
  titleMain: 'Ankara',
  titleItalic: 'Ayazı',
  startTagline: 'ANKARA! KENDİ OYUNUNU OYNAMAYA HAZIR MISIN?',
  tapToStart: 'Başlamak için dokun',
  paused: 'Mola',
  resume: 'Devam',
  rotate: 'Telefonu dik tut',
  distanceUnit: 'm',
  pauseLabel: 'Duraklat',
  soundLabel: 'Ses',
  soundOnIcon: '🔊',
  soundOffIcon: '🔇',
  pauseIcon: 'II',
  versionPrefix: 's',
  endScore: 'Skor',
  endBest: 'En yüksek',
  endCollected: 'Bu koşuda',
  endTotal: 'Toplam puan',
  newRecord: 'Yeni rekor!',
  unlockedPrefix: 'Yeni karakter açıldı: ',
  retry: 'Tekrar Koş',
  menu: 'Menü',
  sponsorLabel: 'Sponsor',
  sponsorDefault: 'Buraya reklam verebilirsiniz',
  characterButton: 'Karakter',
  selectTitle: 'Karakter Seç',
  selectDone: 'Tamam',
  lockedSuffix: ' puanda açılır',
  selectedLabel: 'Seçili',
  lockIcon: '🔒',
  roundComplete: 'Tur tamamlandı',
  qualityLabel: 'Kalite',
  qualityHigh: 'Yüksek',
  qualityLow: 'Düşük',
};

// Çarpınca rastgele gösterilir; ard arda aynısı gelmez. Mizah şehrin kendisinden gelir.
export const END_MESSAGES = [
  'Ayaz çarptı, çay iç gel.',
  'Bu soğukta kim koşar ya? Sen koştun işte.',
  'Ellerin buz kesti herhalde, bir daha dene.',
  'Ayaz affetmez, Kızılay da affetmez.',
  'Orta açılın demişlerdi!',
  'Yokuş seni yendi, sen de yokuşu yenersin.',
  'Kızılay’da buluşacaktık, sen yolda kaldın.',
  'Bir sonraki EGO 20 dakika sonra.',
  'Ankara’da her şey yakın, ama önce dikkat.',
  'Atkını sıkı bağla, tekrar dene.',
  'Kuruluk değil bu, sadece biraz dalgınlık.',
  'Simit soğudu, çay demlendi, haydi tekrar!',
];

// Engel tabelalarında yazan kısa metinler.
// Otobüs LED hat tabelası (sıra numarasıyla döner).
export const BUS_ROUTES = ['KIZILAY', 'ULUS', 'ÇANKAYA', 'ODTÜ', 'DİKMEN', 'ORTA AÇILIN'];

// Kızılay'daki kırmızı neon yazı (gerçek dükkân adı değil).
export const NEON_TEXT = 'LOVE';

export const SIGN_TEXT = {
  barrierHigh: 'YOL ÇALIŞMASI',
};

// Anıtkabir yolunda çarpılırsa: mizahsız, sade kapanış.
export const END_MESSAGES_CALM = [
  'Koşu burada sona erdi.',
  'Yol burada tamamlandı. Yeniden başlayabilirsin.',
  'Bir nefes al, yeniden başla.',
];

// Altyazı replikleri. Olay anahtarına bağlıdır; '*kelime*' sarı vurgulanır.
// Mizah şehrin kendisinden: ayaz, yokuş, kalabalık otobüs, çay, buluşma. Siyaset yok.
// Anıtkabir yolu için kayıt yoktur (o bölgede replik söylenmez).
export const LINES = {
  start: [
    'Ayaz *bıçak* gibi, koş da ısın!',
    'Kızılay’da buluşacaktık, *geç kalıyorsun*!',
    'Atkını sıkı bağla, *ayaz* var.',
    'Hadi, çay demlenene kadar *bir tur*!',
    'Ankara’da yürünmez, *koşulur*.',
    'Eldivenler takıldı mı? *Başlıyoruz*!',
  ],
  zoneEnter: {
    kizilay: ['Kızılay’da buluşuyoruz, *Güvenpark* tarafında!', 'Kızılay kalabalık, *dirsekler* hazır.'],
    ulus: ['Ulus’tayız, *Kale* göründü!', 'Ulus’ta simit *daha* sıcak.'],
    kale: ['Yokuş başladı, *dizler* hazır mı?', 'Kale yamacı: ayaz burada *iki kat*.'],
    genclik: ['Gençlik Parkı: kuğulara *selam* ver.', 'Göl donmuş, *kuğular* üşümüş.'],
    tunali: ['Tunalı’da vitrin bakmak yok, *koş*!', 'Tunalı Hilmi: kahveler sıcak, *yol* buz.'],
    cankaya: ['Atakule göründü, *yukarı* bakma, yola bak!', 'Çankaya yokuşu: Ankara’nın *spor salonu*.'],
    odtu: ['ODTÜ ormanı: ağaçları *öğrenciler* dikti.', 'Bu yokuş *final* haftasından zor.', 'Bilkent’ten gelen var mı? *Şaka* şaka.'],
  },
  powerup: {
    tea: ['Tavşan kanı çay, *ayaz* neymiş?', 'Bir çay içelim, *ısınalım*.', 'İnce belli bardak, *kalın* kalkan.'],
    card: ['Kart okundu, *ne varsa* gelsin!', 'Bakiye yeterli, *hepsi* senin.'],
    sun: ['Hitit Güneşi parlıyor, *uç* bakalım!', 'Ankara’nın güneşi *kışın* da var!'],
  },
  nearMiss: ['Az kalsın *orta açılıyordun*!', 'Kıl payı! *Ayaz* bile kaçırdı.', 'Şoför bey, *gördün mü*?', 'Oh be, *kıl payı*!'],
  busTop: ['Orta açılın, *üstte* yer var!', 'Otobüsün en iyi koltuğu: *çatı*.', 'Otobüs dolu, *tavan* boş.'],
  newRecord: ['Yeni rekor! *Ayaz* da alkışlıyor.', 'Rekor kırıldı, *çaylar* benden!', 'Bu skor *Kızılay*’a yazılır!'],
  idle: ['Dondun mu? *Kaydır* biraz!', 'Ayazda durmak yok, *hareket*!', 'Ellerin cebinde mi? *Çıkar* da kaydır.'],
};

// Tunalı'daki kafe tabelaları (en fazla 10 karakter). Gerçek işletme adı değildir.
export const CAFE_NAMES = ['KAFE', 'KAHVE', 'PASTANE', 'ÇAY EVİ', 'BÖREKÇİ', 'DEMLİK', 'AYAZ KAFE', 'SALEP', 'WAFFLE', 'TOSTÇU'];
