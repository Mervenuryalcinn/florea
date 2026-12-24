import type { Locale } from "@/lib/i18n/config";
import type { ColorOption, MaterialId, Product } from "./types";
import { MATERIAL_BY_ID, type MaterialInfo } from "./materials";
import { COLLECTION_BY_SLUG, type Collection } from "./collections";

/* Turkish catalogue copy. English is the source in products.ts, materials.ts and collections.ts. */

const PRODUCTS_TR: Record<string, { name: string; tagline: string; description: string }> = {
  "silk-garden-rose": {
    name: "İpek Bahçe Gülü",
    tagline: "Yumuşak saten parlaklığında katmanlı ipek yapraklar.",
    description: "Otuz iki ipek yaprak kesilir, ısıtılmış aletlerle kıvrılır ve telli bir sapın etrafında katmanlanır; böylece gül şeklini ve rengini yıllarca korur.",
  },
  "velvet-peony": {
    name: "Kadife Şakayık",
    tagline: "Ezik kadifeden cömert, fırfırlı bir çiçek.",
    description: "Geniş kadife yapraklar tek tek şekillendirilir ve dolgun, açık bir şakayıkta toplanır — renkte zengin, dokunuşta yumuşak.",
  },
  "satin-tulip": {
    name: "Saten Lale",
    tagline: "Akışkan satenden sade, çanak yapraklar.",
    description: "Altı saten yaprak bir lalenin yalın çanağına katlanır — kumaş atölyemizin en grafik çiçeği.",
  },
  "midnight-velvet-rose": {
    name: "Gece Kadife Gülü",
    tagline: "Kış akşamları için koyu, mum ışığında kadife.",
    description: "Işığı içine çeken yoğun bir kadifeden yapılan en koyu gülümüz — tek başına dramatik, bir bukette olağanüstü.",
  },
  "merino-bloom": {
    name: "Merino Çiçeği",
    tagline: "Yumuşak, sıcak iplikten dolgun örgü yapraklar.",
    description: "Her yaprak ayrı ayrı örülür, kenarı büyürken şekillendirilir ve yuvarlak, yastık gibi bir çiçekte dikilerek birleştirilir.",
  },
  "knitted-tulip": {
    name: "El Örgüsü Lale",
    tagline: "İlmek ilmek, sıcacık bir klasik.",
    description: "Yuvarlak örülür ve hafifçe doldurulur; böylece çanak, ince sarılmış sapın üzerinde şeklini korur.",
  },
  "knitted-daisy": {
    name: "Örgü Papatya",
    tagline: "Kabarık ilmekli göbeğiyle neşeli bir papatya.",
    description: "İnce örgü yapraklar kabarık ilmekli bir göbekten yayılır — sade, samimi ve sonsuz sevimli.",
  },
  "cloud-yarn-rose": {
    name: "Bulut İplik Gülü",
    tagline: "Kışlık atkı kadar yumuşak bir gül.",
    description: "Havadar, fırçalanmış bir iplikle örülür ve yaprak yaprak sarılarak yoğun, kadifemsi bir güle dönüşür.",
  },
  "amber-glass-lily": {
    name: "Cam Zambak",
    tagline: "Alevde çekilmiş, günün her saatinin ışığını yakalayan bir zambak.",
    description: "Her yaprak cam hâlâ yumuşakken çekilip kıvrılır, altın ercik tellerinin etrafında birleştirilir ve kalıcı olsun diye yavaşça tavlanır.",
  },
  "glass-tulip": {
    name: "Cam Lale",
    tagline: "Renkli ışıktan sade bir çanak.",
    description: "Elde şekillendirilen cam yapraklar, güneş ışığını masanda yumuşak bir renge dönüştüren bir lale oluşturur.",
  },
  "crystal-rose": {
    name: "Kristal Gül",
    tagline: "En incelikli cam parçamız.",
    description: "Onlarca ince cam yaprak birleştirilerek dolgun bir gül oluşturulur — hiç solmayan gerçek bir yadigâr.",
  },
  "frost-glass-daisy": {
    name: "Buz Cam Papatya",
    tagline: "Altın bir göbek etrafında ince cam yapraklar.",
    description: "Bir kış sabahındaki kırağı gibi, narin cam yapraklardan zarif bir papatya.",
  },
  "dark-chocolate-rose": {
    name: "Bitter Çikolata Gül",
    tagline: "Temperlenmiş yapraklar, yenilebilir altınla.",
    description: "Her yaprak temperlenmiş çikolatadan şekillendirilir ve elde birleştirilerek güle dönüşür. Taze tüketilmesi önerilir — son tüketim tarihi kutunun üzerindedir.",
  },
  "ruby-chocolate-tulip": {
    name: "Ruby Çikolata Lale",
    tagline: "Doğal pembe ruby çikolata.",
    description: "Taze, meyvemsi karakteriyle ruby çikolatadan kalıplanmış bir lale. Yenilebilir — son tüketim tarihi vardır.",
  },
  "chocolate-peony": {
    name: "Çikolata Şakayık",
    tagline: "Altın tozlu, fırfırlı çikolata yapraklar.",
    description: "Fırfırlı yaprakları yenilebilir altın tozuyla süslenmiş cömert bir çikolata şakayık. Yenilebilir — son tüketim tarihi vardır.",
  },
  "brick-rose": {
    name: "Brick Gül",
    tagline: "Blok blok inşa edilmiş bir gül.",
    description: "Döndürülmüş plaka katmanları, sağlam bir blok sap üzerinde klasik bir gülün yapraklarını oluşturur. Sökülüp yeniden kurulabilir.",
  },
  "brick-daisy": {
    name: "Brick Papatya",
    tagline: "Güneşli bir göbek etrafında yuvarlak plakalar.",
    description: "Yuvarlak plakalar parlak bir göbeğin etrafında açılır — hiç sulanmaya ihtiyaç duymayan mutlu bir çiçek.",
  },
  "brick-tulip": {
    name: "Brick Lale",
    tagline: "Dört eğimli blok, kusursuz bir çanak.",
    description: "Eğimli bloklar birbirine kenetlenerek uzun yeşil bir sap ve plaka yapraklar üzerinde net bir lale çanağı oluşturur.",
  },
  "brick-sunflower": {
    name: "Brick Ayçiçeği",
    tagline: "Hep yukarı bakan altın bir yüz.",
    description: "Koyu bir göbek etrafında parlak sarı plakalar — en uzun brick çiçeğimiz ve her rafta dikkat çekici.",
  },
  "chenille-tulip": {
    name: "Şönil Lale",
    tagline: "Lale biçiminde tüylü halkalar.",
    description: "Yumuşak şönil teller üç yaprak hâlinde kıvrılır ve tüylü yeşil bir sapa bükülür — hafif, eğlenceli ve yumuşacık.",
  },
  "chenille-daisy": {
    name: "Şönil Papatya",
    tagline: "Sekiz yumuşak halka ve ponpon bir göbek.",
    description: "Kabarık bir ponpon göbeğin etrafında halka halka şönil yapraklar — atölyenin en sevimli çiçeği.",
  },
  "chenille-rose": {
    name: "Şönil Gül",
    tagline: "Tüylü yapraklardan bir sarmal.",
    description: "Genişleyen halkalar hâlinde sarılan şönilden yumuşak bir gül — çok şey anlatmanın tatlı ve uygun fiyatlı bir yolu.",
  },
  "everlasting-garden": {
    name: "Sonsuz Bahçe",
    tagline: "Kumaş ve örgüden yumuşak, romantik bir karışım.",
    description: "İpek güller, kadife şakayıklar, örgü çiçekler ve saten laleler; ipek kâğıtla sarılıp şampanya renkli kurdeleyle elde bağlanır.",
  },
  "golden-hour": {
    name: "Altın Saat",
    tagline: "Sıcak ikindi ışığında cam ve ipek.",
    description: "Kehribar cam zambaklar ve bir kristal gül, fildişi ipek güllerin arasından yükselir — ömür boyu saklanacak bir buket.",
  },
  "chocolate-romance": {
    name: "Çikolata Romantizmi",
    tagline: "İki ipek hatırayla yenilebilir güller.",
    description: "Paylaşmak için bitter ve sütlü çikolata güller, saklamak için de iki kırmızı ipek gül. Çikolata yenilebilir ve son tüketim tarihi vardır.",
  },
  "brick-and-bloom": {
    name: "Brick & Bloom",
    tagline: "Her rafa hazır dokuz brick çiçek.",
    description: "Birbirine kenetlenen bloklardan güller, papatyalar ve laleler kraft kâğıtta toplanır — kalıcı ve yeniden kurulabilen bir hediye.",
  },
  "fuzzy-meadow": {
    name: "Tüylü Çayır",
    tagline: "Şönil çiçeklerden yumuşak, neşeli bir demet.",
    description: "Pembe, beyaz ve kırmızı tonlarında on bir tüylü şönil çiçek — tüy kadar hafif ve birini gülümsetmek için yapıldı.",
  },
  "winter-elegance-bouquet": {
    name: "Kış Zarafeti",
    tagline: "Kadife, kırağı ve bulut gibi yumuşak iplik.",
    description: "Gece kadife güller, buzlu cam papatyalar ve fildişi iplik güller — sakin, ışıltılı ve kış için yapıldı.",
  },
};

const COLORS_TR: Record<string, string> = {
  Blush: "Pudra", Ivory: "Fildişi", Burgundy: "Bordo", Rouge: "Kırmızı", Peach: "Şeftali", Butter: "Tereyağı sarısı",
  Lilac: "Lila", Sage: "Adaçayı yeşili", Midnight: "Gece", "Noir plum": "Koyu erik", "White & gold": "Beyaz & altın",
  Sunny: "Güneş sarısı", Amber: "Kehribar", Clear: "Şeffaf", "Rose quartz": "Pembe kuvars", Aqua: "Turkuaz",
  "Lilac glass": "Lila cam", "Blush glass": "Pudra cam", Frost: "Kırağı", "Ice blue": "Buz mavisi",
  "Dark 70%": "Bitter %70", Milk: "Sütlü", White: "Beyaz", Ruby: "Ruby", "Bright red": "Parlak kırmızı", Pink: "Pembe",
  Yellow: "Sarı", "Sky blue": "Gök mavisi", Orange: "Turuncu", Purple: "Mor", Sunflower: "Ayçiçeği sarısı",
  "Candy pink": "Şeker pembe", Lemon: "Limon", Poppy: "Gelincik", Sky: "Gök mavisi", Cream: "Krem",
};

const MATERIALS_TR: Record<MaterialId, Pick<MaterialInfo, "name" | "short" | "description" | "longevity" | "care">> = {
  fabric: {
    name: "Kumaş Çiçekler",
    short: "Kumaş",
    description: "İpek, saten ve kadife; yaprak yaprak elde kesilip şekillendirilir.",
    longevity: "Kalıcı — yıllarca dayanır",
    care: "Yumuşak bir fırça ya da soğuk fön ile tozunu al. Rengini korumak için doğrudan güçlü güneş ışığından uzak tut.",
  },
  knitted: {
    name: "Örgü Çiçekler",
    short: "Örgü",
    description: "Yumuşak iplik, ilmek ilmek dokunmak isteyeceğin yapraklara dönüşür.",
    longevity: "Kalıcı — yıllarca dayanır",
    care: "Tazelemek için hafifçe silkele. Soğuk suyla lokal temizle ve düz kurut; makinede yıkama.",
  },
  glass: {
    name: "Cam Çiçekler",
    short: "Cam",
    description: "Alevde çekilip kıvrılan cam; ışıkla birlikte renk değiştirir.",
    longevity: "Kalıcı — özenle tut",
    care: "Yumuşak, kuru bir mikrofiber bezle sil. Kenarlardan uzak ve küçük çocukların ulaşamayacağı bir yere koy.",
  },
  chocolate: {
    name: "Çikolata Çiçekler",
    short: "Çikolata",
    description: "Temperlenmiş çikolata yapraklar, elde birleştirilip yenilebilir altınla tamamlanır.",
    longevity: "Yenilebilir — son tüketim tarihi vardır",
    care: "Serin, kuru, güneş ışığı ve keskin kokulardan uzak bir yerde sakla. Son tüketim tarihi kutunun üzerindedir. Süt içerir; eser miktarda kuruyemiş içerebilir.",
  },
  brick: {
    name: "Brick Çiçekler",
    short: "Brick",
    description: "Birbirine kenetlenen plastik yapı bloklarından çiçekler — eğlenceli, hassas ve sonsuza dek açık.",
    longevity: "Kalıcı — yıllarca dayanır",
    care: "Yumuşak bir fırçayla tozunu al. Parçalar sökülüp yeniden kurulabilir; küçük parçaları 3 yaş altı çocuklardan uzak tut.",
  },
  chenille: {
    name: "Şönil Çiçekler",
    short: "Şönil",
    description: "Tüylü şönil teller bükülüp kıvrılarak yumuşak, neşeli çiçeklere dönüşür.",
    longevity: "Kalıcı — yıllarca dayanır",
    care: "Yaprakları parmaklarınla nazikçe yeniden şekillendir. Kuru ve ısıdan uzak tut.",
  },
};

const COLLECTIONS_TR: Record<string, Pick<Collection, "name" | "tagline" | "description">> = {
  "mothers-day": { name: "Anneler Günü", tagline: "Sana açmayı öğretene.", description: "Yumuşak pembe ve krem tonlarında şakayıklar, örgü çiçekler ve bahçe gülleri — o günden çok sonra da masasında kalacak çiçekler." },
  "valentines-day": { name: "Sevgililer Günü", tagline: "Hiç solmayan bir aşk mektubu.", description: "Kalıcı bir ilan için derin kırmızılar, bordo kadife ve bitter çikolata güller." },
  birthday: { name: "Doğum Günü", tagline: "Yeni bir yaş, tüm renkleriyle.", description: "Neşeli laleler, papatyalar ve brick çiçekler — parlak, eğlenceli ve saklanmak için yapıldı." },
  "just-because": { name: "Sebepsiz", tagline: "Özel bir gün gerekmez.", description: "Sıradan günler için küçük jestler: tek bir dal, tüylü bir şönil demet, el örgüsü bir papatya." },
  anniversary: { name: "Yıl Dönümü", tagline: "Bir buketin içinde yıllar.", description: "Cam zambaklar ve ipek güller — birlikte geçen her yılla anlamı derinleşen hatıralar." },
  wedding: { name: "Düğün", tagline: "Buketin, sonsuza dek.", description: "Ertesi sabah yadigâra dönüşen buketler, yaka çiçekleri ve masa süsleri için fildişi, şampanya ve kristal." },
  "forever-flowers": { name: "Sonsuz Çiçekler", tagline: "Mevsimlerin ötesinde kalıcı güzellik.", description: "Kumaş, cam ve brick’ten en dayanıklı parçalarımız — yıl boyu çiçek isteyen evler için seçildi." },
  "chocolate-moments": { name: "Çikolata Anları", tagline: "Tadına varılacak bir çiçek.", description: "Yenilebilir altınlı temperlenmiş çikolata güller ve laleler. Tüketilmek için yapıldı — her kutuda son tüketim tarihi yazar." },
  "winter-elegance": { name: "Kış Zarafeti", tagline: "Kadife, kırağı ve mum ışığı.", description: "Sakin, ışıltılı aylar için gece kadifesi, buzlu cam ve bulut gibi yumuşak iplik." },
};

export const ARTISANS_TR: Record<string, { title: string; bio: string; quote: string }> = {
  elif: { title: "Kumaş atölyesi", bio: "Elif; ipek, saten ve kadifeyi şapkacılıktan kalma ısıtılmış aletlerle şekillendirir. Her yaprağı elde keser ve her gülü içten dışa doğru kurar.", quote: "Sabırlı olursan kumaş bir şekli hatırlar." },
  selin: { title: "İplik & şönil", bio: "Selin yaprakları ilmek ilmek örer ve şönili evin en eğlenceli çiçeklerine dönüştürür. Çiçeklerinden hiçbiri birbirinin aynısı değildir.", quote: "Örgü bir çiçek, onu yapan ellerin ritmini taşır." },
  deniz: { title: "Alevde cam", bio: "Deniz camı alevde çeker ve kıvırır, sonra kalıcı olsun diye her parçayı yavaşça tavlar. Zambakları gün ışığının her saatinde renk değiştirir.", quote: "Cam yalnızca sıcakken dinler." },
  can: { title: "Çikolata", bio: "Can çikolatayı net bir kırılma ve saten bir parlaklık için temperler, sonra her yaprağı şekillendirip altınla süsler. Yaptığı her şey tüketilmek içindir.", quote: "En iyi çikolata çiçek, yenen çiçektir." },
  mert: { title: "Brick tasarımı", bio: "Mert brick çiçeklerimizi parça parça tasarlar ve her yapıyı tekrar tekrar kurulabilecek kadar sağlam olana dek test eder.", quote: "İyi bir yapı basit görünür — en çok emeği o ister." },
};

/* ───────── helpers ───────── */

export function productText(p: Product, locale: Locale) {
  const tr = locale === "tr" ? PRODUCTS_TR[p.slug] : undefined;
  return { name: tr?.name ?? p.name, tagline: tr?.tagline ?? p.tagline, description: tr?.description ?? p.description };
}
export function productName(slug: string, fallback: string, locale: Locale) {
  return (locale === "tr" && PRODUCTS_TR[slug]?.name) || fallback;
}
export function colorName(c: Pick<ColorOption, "name">, locale: Locale) {
  return (locale === "tr" && COLORS_TR[c.name]) || c.name;
}
export function materialText(id: MaterialId, locale: Locale) {
  const base = MATERIAL_BY_ID[id];
  return locale === "tr" ? { ...base, ...MATERIALS_TR[id] } : base;
}
export function collectionText(slug: string, locale: Locale) {
  const base = COLLECTION_BY_SLUG[slug];
  if (!base) return undefined;
  return locale === "tr" ? { ...base, ...COLLECTIONS_TR[slug] } : base;
}
