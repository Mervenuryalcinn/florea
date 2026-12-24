export type Chapter = {
  number: string;
  eyebrow: string;
  title: string;
  accent: string;
  body: string;
  steps: { title: string; text: string }[];
  cta: { href: string; label: string };
  note?: string;
};

/** Copy for the four craft chapters of the scroll story (indexes 1–4). */
export const CHAPTERS: Chapter[] = [
  {
    number: "01",
    eyebrow: "Fabric Flowers",
    title: "Cut from silk,",
    accent: "shaped by hand.",
    body: "Silk, satin and velvet are chosen for their hand and their sheen, then cut and formed petal by petal until the cloth remembers the shape of a bloom.",
    steps: [
      { title: "Selection", text: "Each cloth is chosen for colour, drape and the way it catches light." },
      { title: "Cutting & shaping", text: "Petals are cut by hand and curved with heated shaping tools." },
      { title: "Assembly", text: "Layer upon layer, the petals are gathered around a wired stem." },
    ],
    cta: { href: "/shop?material=fabric", label: "Discover fabric flowers" },
  },
  {
    number: "02",
    eyebrow: "Knitted Flowers",
    title: "Stitch by stitch,",
    accent: "a bloom takes form.",
    body: "Soft yarns become petals you want to touch. Every knitted flower carries the quiet rhythm of the hands that made it — no two are ever quite alike.",
    steps: [
      { title: "The yarn", text: "Yarns are matched in tone and texture before the first stitch." },
      { title: "Knitting", text: "Each petal is knitted individually, its edge shaped as it grows." },
      { title: "Forming", text: "Petals are stitched together and gently set into their final curve." },
    ],
    cta: { href: "/shop?material=knitted", label: "Discover knitted flowers" },
  },
  {
    number: "03",
    eyebrow: "Glass Flowers",
    title: "Light, held",
    accent: "in a petal.",
    body: "Glass is drawn and curved in the flame until it holds the gesture of a lily. Set by a window, it changes colour with every hour of the day.",
    steps: [
      { title: "Gathering", text: "Glass is softened in the flame and drawn into fine forms." },
      { title: "Shaping", text: "Petals are pulled, curved and joined while the glass is still alive." },
      { title: "Annealing", text: "The finished piece cools slowly so that it lasts." },
    ],
    cta: { href: "/shop?material=glass", label: "Discover glass flowers" },
  },
  {
    number: "04",
    eyebrow: "Chocolate Flowers",
    title: "A bloom",
    accent: "to be savoured.",
    body: "Our one flower that is meant to disappear. Tempered chocolate is shaped into petals, assembled by hand and finished with touches of edible gold.",
    steps: [
      { title: "Tempering", text: "Chocolate is tempered for a clean snap and a satin shine." },
      { title: "Petals", text: "Each petal is formed and set, then assembled into a rose." },
      { title: "Gilding", text: "Edible gold leaf is laid by hand to finish the piece." },
    ],
    cta: { href: "/shop?material=chocolate", label: "Discover chocolate flowers" },
    note: "Edible — unlike our keepsake flowers, chocolate has a shelf life. Storage and best-before details come with every box.",
  },
];

const CHAPTERS_TR: Chapter[] = [
  {
    number: "01",
    eyebrow: "Kumaş Çiçekler",
    title: "İpekten kesildi,",
    accent: "elde şekillendi.",
    body: "İpek, saten ve kadife; dokunuşları ve parlaklıkları için seçilir, ardından kumaş bir çiçeğin şeklini hatırlayana dek yaprak yaprak kesilip biçimlendirilir.",
    steps: [
      { title: "Seçim", text: "Her kumaş rengi, dökümü ve ışığı yakalayışı için seçilir." },
      { title: "Kesim & şekil", text: "Yapraklar elde kesilir ve ısıtılmış aletlerle kıvrılır." },
      { title: "Montaj", text: "Katman katman, yapraklar telli bir sapın etrafında toplanır." },
    ],
    cta: { href: "/shop?material=fabric", label: "Kumaş çiçekleri keşfet" },
  },
  {
    number: "02",
    eyebrow: "Örgü Çiçekler",
    title: "İlmek ilmek,",
    accent: "bir çiçek doğar.",
    body: "Yumuşak iplikler dokunmak isteyeceğin yapraklara dönüşür. Her örgü çiçek, onu yapan ellerin sakin ritmini taşır — hiçbiri birbirinin tam aynısı değildir.",
    steps: [
      { title: "İplik", text: "İlk ilmekten önce iplikler ton ve doku olarak eşleştirilir." },
      { title: "Örgü", text: "Her yaprak ayrı örülür, kenarı büyürken şekillenir." },
      { title: "Biçim", text: "Yapraklar dikilerek birleştirilir ve son kıvrımlarına oturtulur." },
    ],
    cta: { href: "/shop?material=knitted", label: "Örgü çiçekleri keşfet" },
  },
  {
    number: "03",
    eyebrow: "Cam Çiçekler",
    title: "Bir yaprağın içinde",
    accent: "tutulan ışık.",
    body: "Cam alevde çekilip kıvrılır, ta ki bir zambağın zarafetini taşıyana dek. Pencere kenarında günün her saatinde renk değiştirir.",
    steps: [
      { title: "Toplama", text: "Cam alevde yumuşatılır ve ince formlara çekilir." },
      { title: "Şekillendirme", text: "Yapraklar cam henüz canlıyken çekilir, kıvrılır ve birleştirilir." },
      { title: "Tavlama", text: "Bitmiş parça kalıcı olsun diye yavaşça soğutulur." },
    ],
    cta: { href: "/shop?material=glass", label: "Cam çiçekleri keşfet" },
  },
  {
    number: "04",
    eyebrow: "Çikolata Çiçekler",
    title: "Tadına varılacak",
    accent: "bir çiçek.",
    body: "Kaybolmak için yapılan tek çiçeğimiz. Temperlenmiş çikolata yapraklara dönüşür, elde birleştirilir ve yenilebilir altın dokunuşlarıyla tamamlanır.",
    steps: [
      { title: "Temperleme", text: "Çikolata net bir kırılma ve saten parlaklık için temperlenir." },
      { title: "Yapraklar", text: "Her yaprak şekillenip donar, sonra güle dönüşür." },
      { title: "Altın", text: "Yenilebilir altın varak elle yerleştirilir." },
    ],
    cta: { href: "/shop?material=chocolate", label: "Çikolata çiçekleri keşfet" },
    note: "Yenilebilir — kalıcı çiçeklerimizin aksine çikolatanın raf ömrü vardır. Saklama ve son tüketim bilgisi her kutuda yer alır.",
  },
];

export function chaptersFor(locale: "en" | "tr") {
  return locale === "tr" ? CHAPTERS_TR : CHAPTERS;
}
