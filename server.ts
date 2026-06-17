import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Paths for persistent data storage
const DATA_DIR = path.join(process.cwd(), "data");
const LISTINGS_FILE = path.join(DATA_DIR, "listings.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const CHATS_FILE = path.join(DATA_DIR, "chats.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Lazy initialization of Gemini API to check key presence at runtime
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. Chatbot operates in fallback mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Initial high-quality authentic real estate listings across Kyrgyzstan regions
const INITIAL_LISTINGS = [
  {
    id: "lst-001",
    title: "Арча-Бешик конушундагы заманбап 2 кабаттуу үй",
    description: "Бишкек шаарынын экологиялык таза Арча-Бешик конушунда жайгашкан заманбап үй сатылат. Жалпы аянты 180 кв.м., Сапаттуу курулуш материалдары колдонулган, бардык коммуникациялары бар (газ, суу, электр кубаты, канализация). Кызыл китеби жана тиешелүү документтери толугу менен даяр. Түз ээсинен сатылат.",
    type: "house",
    dealType: "sale",
    priceUsd: 145000,
    priceKgs: 12905000,
    city: "Бишкек",
    region: "Чүй",
    address: "Арча-Бешик конушу, Баха көчөсү",
    rooms: 5,
    area: 180,
    plotSize: "5 сотых",
    sellerId: "KG-771892",
    sellerName: "Азамат Бекбоев",
    sellerPhone: "+996 (705) 55-44-33",
    sellerWhatsapp: "https://wa.me/996705554433",
    coordinates: { lat: 42.8276, lng: 74.5701 },
    imageTheme: "green_villa",
    dateAdded: "2026-06-10"
  },
  {
    id: "lst-002",
    title: "7-Микрорайонунда 3 бөлмөлүү батир (Элитка)",
    description: "Бишкек шаарынын 7-кичи районунда жайгашкан заманбап көп кабаттуу үйдөн 3 бөлмөлүү батир сатылат. Жалпы аянты 85 кв.м. Абдан жылуу, евро-ремонт, эмеректери жана тиричилик техникалары калтырылат. Терезелери кооз тоолорго караган. Тынч короо, коопсуздук чаралары толук каралган.",
    type: "apartment",
    dealType: "sale",
    priceUsd: 82000,
    priceKgs: 7298000,
    city: "Бишкек",
    region: "Чүй",
    address: "7-микрорайон, Абсамат Масалиев көчөсү",
    rooms: 3,
    area: 85,
    plotSize: "-",
    sellerId: "KG-938102",
    sellerName: "Нурбек Токтогулов",
    sellerPhone: "+996 (550) 11-22-33",
    sellerWhatsapp: "https://wa.me/996550112233",
    coordinates: { lat: 42.8242, lng: 74.6185 },
    imageTheme: "modern_interior",
    dateAdded: "2026-06-12"
  },
  {
    id: "lst-003",
    title: "Ош шаарындагы кызыл китеби менен жер тилкеси",
    description: "Ош шаарынын Кулатов кичи районуна жакын жерден 6 сотых жер тилкеси шашылыш сатылат. Суу, жарык киргизилген, тегереги тосулган. Үй курууга эң сонун ыңгайлуу жер. Документтери кемчиликсиз, кызыл китеби бар. Баасы келишимдүү, унаага алмашуу жолдору каралат.",
    type: "land",
    dealType: "sale",
    priceUsd: 19500,
    priceKgs: 1735500,
    city: "Ош",
    region: "Ош",
    address: "Кулатов кичи району, Мамыров көчөсү",
    rooms: 0,
    area: 0,
    plotSize: "6 сотых",
    sellerId: "KG-338271",
    sellerName: "Адил Кадыров",
    sellerPhone: "+996 (772) 44-55-66",
    sellerWhatsapp: "https://wa.me/996772445566",
    coordinates: { lat: 40.5283, lng: 72.8012 },
    imageTheme: "open_land",
    dateAdded: "2026-06-14"
  },
  {
    id: "lst-004",
    title: "Чолпон-Атада көл жээгине жакын коттедж ижарага берилет",
    description: "Ысык-Көлдүн жээгинде, Чолпон-Ата шаарындагы элиттик пансионатта жайгашкан 4 бөлмөлүү коттедж үй-бүлөлүк эс алууга узак мөөнөткө жанан суткалап ижарага берилет. 3 уктоочу бөлмө, заманбап ашкана, бардык шарттары бар терраса, мангал. Коопсуз жабык аймак, көлгө чейин 150 метр.",
    type: "house",
    dealType: "rent",
    priceUsd: 150,
    priceKgs: 13350,
    city: "Чолпон-Ата",
    region: "Ысык-Көл",
    address: "Пансионат Радуга, Көл жээги көчөсү",
    rooms: 4,
    area: 120,
    plotSize: "2 сотых",
    sellerId: "KG-229103",
    sellerName: "Айсулуу Жусупова",
    sellerPhone: "+996 (707) 88-99-00",
    sellerWhatsapp: "https://wa.me/996707889900",
    coordinates: { lat: 42.6458, lng: 77.0852 },
    imageTheme: "lake_chalet",
    dateAdded: "2026-06-15"
  },
  {
    id: "lst-005",
    title: "Жалал-Абад шаарындагы заманбап соода борборунан коммерциялык объект",
    description: "Жалал-Абад шаарынын борборунда жайгашкан соода борборунан ижарага кеңсе же дүкөн үчүн орундар берилет. Жалпы аянты 45 кв.м., 1-кабат, чоң витрина терезелери бар, кондиционер, вентиляция жумуш жасайт. Пассивдүү киреше үчүн жеке бизнес ачууга эң ыңгайлуу вариант.",
    type: "commercial",
    dealType: "rent",
    priceUsd: 400,
    priceKgs: 35600,
    city: "Жалал-Абад",
    region: "Жалал-Абад",
    address: "Ленин көчөсү, Токтогул паркына жакын",
    rooms: 2,
    area: 45,
    plotSize: "-",
    sellerId: "KG-583921",
    sellerName: "Мирлан Садыков",
    sellerPhone: "+996 (500) 99-88-77",
    sellerWhatsapp: "https://wa.me/996500998877",
    coordinates: { lat: 40.9333, lng: 73.0000 },
    imageTheme: "commercial_space",
    dateAdded: "2026-06-13"
  },
  {
    id: "lst-006",
    title: "Каракол шаарынын борборунда 2 бөлмөлүү жылуу батир",
    description: "Ысык-Көл областынын Каракол шаарында жайгашкан абдан жылуу жана тыкан 2 бөлмөлүү батир сатылат. Шаардык борбордук паркка жана тоо бетине жакын. Бардык коммуналдык шарттары бар, кышында абдан жылуу. Мектеп, бала бакча, супермаркеттер жакын аралыкта жайгашкан.",
    type: "apartment",
    dealType: "sale",
    priceUsd: 48000,
    priceKgs: 4272000,
    city: "Каракол",
    region: "Ысык-Көл",
    address: "Токтогул көчөсү, 114",
    rooms: 2,
    area: 60,
    plotSize: "-",
    sellerId: "KG-229103",
    sellerName: "Айсулуу Жусупова",
    sellerPhone: "+996 (707) 88-99-00",
    sellerWhatsapp: "https://wa.me/996707889900",
    coordinates: { lat: 42.4906, lng: 78.3932 },
    imageTheme: "modern_interior",
    dateAdded: "2026-06-14"
  },
  {
    id: "lst-007",
    title: "Нарын шаарында заманбап улуттук стилдеги коттедж үй",
    description: "Нарын шаарынын кооз тоо этегинде жайгашкан, улуттук стилдеги жасалгалары бар заманбап 1 кабаттуу үй шашылыш сатылат. Жалпы аянты 110 кв.м., полдору жылытылган, короосунда мончосу жана унаа токтотуучу жайы бар. Таза тоо абасы, тынч аймак. Баасы келишимдүү.",
    type: "house",
    dealType: "sale",
    priceUsd: 59000,
    priceKgs: 5251000,
    city: "Нарын",
    region: "Нарын",
    address: "Ленин көчөсү, 55",
    rooms: 4,
    area: 110,
    plotSize: "7 сотых",
    sellerId: "KG-771892",
    sellerName: "Азамат Бекбоев",
    sellerPhone: "+996 (705) 55-44-33",
    sellerWhatsapp: "https://wa.me/996705554433",
    coordinates: { lat: 41.4285, lng: 75.9892 },
    imageTheme: "green_villa",
    dateAdded: "2026-06-15"
  },
  {
    id: "lst-008",
    title: "Талас шаарынын борборунда жаңыдан курулган коммерциялык өндүрүш имараты",
    description: "Талас шаарынын өнөр-жай аймагына жакын жерде жайгашкан коммерциялык склад же цех катары колдонулуучу имарат узак мөөнөткө ижарага берилет. Жалпы аянты 250 кв.м., бийик шыптар, 3 фазалуу жарык, кирүүгө чоң дарбаза кепилденген. Тынч коопсуз аймакта.",
    type: "commercial",
    dealType: "rent",
    priceUsd: 700,
    priceKgs: 62300,
    city: "Талас",
    region: "Талас",
    address: "Манас пр., Индустриалдык зона",
    rooms: 3,
    area: 250,
    plotSize: "10 сотых",
    sellerId: "KG-938102",
    sellerName: "Нурбек Токтогулов",
    sellerPhone: "+996 (550) 11-22-33",
    sellerWhatsapp: "https://wa.me/996550112233",
    coordinates: { lat: 42.5222, lng: 72.2427 },
    imageTheme: "commercial_space",
    dateAdded: "2026-06-11"
  },
  {
    id: "lst-009",
    title: "Баткенде Кадамжайдын борборунда түшүмдүү өрүк багы бар жер участогу",
    description: "Кадамжай шаарынын кооз өрөөнүндө жайгашкан, ар жылы мол түшүм берген өрүк багы бар 12 сотых жер тилкеси сатылат. Сугарууга суусу зым үзгүлтүксүз келет, тегереги толугу менен тосулган. Кызыл китеби жана бардык укуктук документтери толугу менен таза.",
    type: "land",
    dealType: "sale",
    priceUsd: 15500,
    priceKgs: 1379500,
    city: "Кадамжай",
    region: "Баткен",
    address: "Жийде конушу, Багбан көчөсү",
    rooms: 0,
    area: 0,
    plotSize: "12 сотых",
    sellerId: "KG-338271",
    sellerName: "Адил Кадыров",
    sellerPhone: "+996 (772) 44-55-66",
    sellerWhatsapp: "https://wa.me/996772445566",
    coordinates: { lat: 40.0625, lng: 70.8194 },
    imageTheme: "open_land",
    dateAdded: "2026-06-13"
  },
  {
    id: "lst-010",
    title: "Бишкектин борборунда Чүй кең көчөсүндө заманбап сонун офис кеңсеси",
    description: "Бишкек шаарынын так борборунда жайгашкан заманбап бизнес борборунун 4-кабатынан премиум класстагы кеңсе узак мөөнөткө ижарага берилет. Жалпы аянты 110 кв.м., жогорку ылдамдыктагы интернет жүргүзүлгөн, кондиционер жана видео-байкоо көзөмөл орнотулган.",
    type: "commercial",
    dealType: "rent",
    priceUsd: 1200,
    priceKgs: 106800,
    city: "Бишкек",
    region: "Чүй",
    address: "Чүй проспектиси, Абдрахманов көчөсү менен кесилиште",
    rooms: 4,
    area: 110,
    plotSize: "-",
    sellerId: "KG-583921",
    sellerName: "Мирлан Садыков",
    sellerPhone: "+996 (500) 99-88-77",
    sellerWhatsapp: "https://wa.me/996500998877",
    coordinates: { lat: 42.8762, lng: 74.6125 },
    imageTheme: "commercial_space",
    dateAdded: "2026-06-15"
  }
];

// Read listings from file or initialize
function getListings(): any[] {
  try {
    let listingsLoaded: any[] = [];
    if (!fs.existsSync(LISTINGS_FILE) || JSON.parse(fs.readFileSync(LISTINGS_FILE, "utf8")).length < 8) {
      fs.writeFileSync(LISTINGS_FILE, JSON.stringify(INITIAL_LISTINGS, null, 2), "utf8");
      listingsLoaded = INITIAL_LISTINGS;
    } else {
      const data = fs.readFileSync(LISTINGS_FILE, "utf8");
      listingsLoaded = JSON.parse(data);
    }

    // Auto-normalize list files with the requested status matrices
    let modified = false;
    listingsLoaded = listingsLoaded.map((l, index) => {
      let isChanged = false;
      if (l.viewsCount === undefined) {
        l.viewsCount = Math.floor(130 + (index * 31) + (Math.random() * 25));
        isChanged = true;
      }
      if (l.negotiationsCount === undefined) {
        l.negotiationsCount = Math.floor(6 + (index * 2) + (Math.random() * 3));
        isChanged = true;
      }
      if (l.isActual === undefined) {
        l.isActual = true; // Default active
        isChanged = true;
      }
      if (l.isUrgent === undefined) {
        l.isUrgent = index === 2 || index === 5; // Mark some default listings as urgent
        isChanged = true;
      }

      // Slices / Dynamic Slides & photos representing requested features
      if (!l.images || l.images.length === 0) {
        if (l.type === "apartment") {
          l.images = [
            {
              url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
              labelKg: "Күндүзгү Конок бөлмө (Зал)",
              labelRu: "Гостиная (Зал) в дневное время"
            },
            {
              url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80",
              labelKg: "Ашкана бөлмөсү (Кухня)",
              labelRu: "Абруйная Кухня с техникой"
            },
            {
              url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
              labelKg: "Жайлуу Уктоочу бөлмө (Спальная комната)",
              labelRu: "Уютная Спальная комната"
            },
            {
              url: "https://images.unsplash.com/photo-1552321554-5fecd8c78500?auto=format&fit=crop&w=800&q=80",
              labelKg: "Таза Жунучу Бөлмө (Душ / Ванна)",
              labelRu: "Душевая комната и санузел"
            },
            {
              url: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80",
              labelKg: "Жылытылган айнектелип тосулган Балкон",
              labelRu: "Остекленный утепленный Балкон"
            }
          ];
        } else if (l.type === "house") {
          l.images = [
            {
              url: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80",
              labelKg: "Кенен Жашыл Огород жана Короосу",
              labelRu: "Просторный Зеленый Огород и Двор"
            },
            {
              url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
              labelKg: "Үйдүн бөлмөлөрү (Уктоочу жана конок)",
              labelRu: "Уютные Комнаты дома и убранство"
            },
            {
              url: "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=800&q=80",
              labelKg: "Короонун жалпы көрүнүшү очоккана менен",
              labelRu: "Вид на внутренний двор и очоккана"
            },
            {
              url: "https://images.unsplash.com/photo-1556912173-3bb406ef7e77?auto=format&fit=crop&w=800&q=80",
              labelKg: "Заманбап кенен жарык ашкана",
              labelRu: "Просторная светлая кухня дома"
            }
          ];
        } else if (l.type === "land") {
          l.images = [
            {
              url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
              labelKg: "Жер тилкесинин жалпы Көрүнүшү",
              labelRu: "Общий вид земельного участка"
            },
            {
              url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
              labelKg: "Жердин чеги жана курчалган тосмосу",
              labelRu: "Ограждение и границы участка"
            }
          ];
        } else {
          l.images = [
            {
              url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
              labelKg: "Коммерциялык имарат / Соода залы",
              labelRu: "Коммерческое здание / Торговый зал"
            },
            {
              url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
              labelKg: "Заманбап кеңсе иш бөлмөсү",
              labelRu: "Современный рабочий кабинет"
            }
          ];
        }
        isChanged = true;
      }

      // Advantages list focusing on central heating, gas, etc.
      if (!l.advantages || l.advantages.length === 0) {
        if (l.type === "apartment") {
          l.advantages = [
            "Борбордук жылытуу (Центральное отопление) бар",
            "Жаратылыш газы (Магистральный природный газ) киргизилген",
            "Ысык жана муздак суу үзгүлтүксүз",
            "Жогорку ылдамдыктагы оптикалык интернет байланышы",
            "Тынч заманбап лифт жана таза подьезд",
            "Терезелер ПВХ пластик (ызы-чуудан коргоо менен)",
            "Үй коопсуздугу үчүн видеокөзөмөл жана домофон"
          ];
          l.advantagesRu = [
            "Центральное отопление (Борбордук жылытуу)",
            "Магистральный природный газ",
            "Бесперебойное горячее и холодное водоснабжение",
            "Скоростной оптический интернет",
            "Современный бесшумный лифт",
            "Качественные пластиковые окна с шумоизоляцией",
            "Система видеонаблюдения и закрытый домофон"
          ];
        } else if (l.type === "house") {
          l.advantages = [
            "Автономдуу газ менен жылытуу системасы орнотулган",
            "Резервдик электрдик жана көмүр жылытуу меши бар",
            "Үч фазалуу электр кубаты киргизилген (380V)",
            "Короосунда заманбап мончо (сауна) жайгашкан",
            "Бийик бышык тосмо жана коопсуз темир дарбаза",
            "Түшүмдүү аянтча (Огород) жана мөмөлүү бак-дарактар",
            "Унаа өтүүчү кенен короо жана гараж"
          ];
          l.advantagesRu = [
            "Автономное газовое отопление (двухконтурный котел)",
            "Резервный котел на твердом топливе и электричестве",
            "Трехфазное электричество (380В) для любых нужд",
            "Собственная благоустроенная баня на участке",
            "Высокий кирпичный забор и надежные ворота",
            "Ухоженный огород и плодоносящий фруктовый сад",
            "Просторный крытый двор и капитальный гараж"
          ];
        } else {
          l.advantages = [
            "Кызыл китеби жана тиешелүү документтери толугу менен даяр",
            "Укуктук документтери соттук талаш-тартыштар сурамжылоосу жок",
            "Коммуникациялары толугу менен киргизилген",
            "Тегерек-чети бекем тосулган"
          ];
          l.advantagesRu = [
            "Красная книга и все документы оформлены",
            "Юридически чистый объект без арестов и залогов",
            "Подведены все основные коммуникации",
            "Участок полностью огорожен"
          ];
        }
        isChanged = true;
      }

      // Location features & advantages
      if (!l.locationFeatures || l.locationFeatures.length === 0) {
        if (l.type === "apartment") {
          l.locationFeatures = [
            "Орто мектеп жана мамлекеттик бала бакча 200м аралыкта",
            "Азык-түлүк супермаркети жана дарыканалар түздөн-түз катарда",
            "Аялдамага абдан жакын, транспорттун бардык түрү каттайт",
            "Тынч коопсуз жарыктандырылган короосу балдар аянтчасы менен"
          ];
          l.locationFeaturesRu = [
            "Государственные школы и детские сады в радиусе 200 метров",
            "Крупные супермаркеты, аптеки и рынки в шаговой доступности",
            "Близость к остановкам, легкий доступ к муниципальному транспорту",
            "Безопасная огороженная детская площадка и светлый двор"
          ];
        } else if (l.type === "house") {
          l.locationFeatures = [
            "Таза тоо шамалы соккон, экологиялык эң сонун районунда",
            "Атайын мектеп автобусу балдарды ташып камсыздайт",
            "Бейпил, сыйлуу кошуналар курчап турат",
            "Капталган кенен жолдор жана түнкү жарыктандыруу системасы"
          ];
          l.locationFeaturesRu = [
            "Экологически благоприятный район, чистый горный воздух",
            "Доступность проезда школьного автобуса напрямую до ворот",
            "Интеллигентное благополучное соседство",
            "Асфальтированные дороги и ночные уличные фонари"
          ];
        } else {
          l.locationFeatures = [
            "Башкы жолго жакын, кирүү жолдору ыңгайлуу",
            "Тез өнүгүп жаткан келечектүү инфраструктуралык аймак",
            "Коопсуздук деңгээли жогору райондо"
          ];
          l.locationFeaturesRu = [
            "Расположение возле центральных транспортных путей",
            "Перспективный активно развивающийся район",
            "Высокий уровень безопасности и благополучия"
          ];
        }
        isChanged = true;
      }

      if (l.heatingType === undefined) {
        if (l.type === "apartment") {
          l.heatingType = "Борбордук жылытуу (Центральное отопление)";
          l.heatingTypeRu = "Центральное отопление";
        } else if (l.type === "house") {
          l.heatingType = "Газ жана электр от казандары (Автономное)";
          l.heatingTypeRu = "Автономное газовое / три фазы";
        } else {
          l.heatingType = "-";
          l.heatingTypeRu = "-";
        }
        isChanged = true;
      }

      if (l.hasGas === undefined) {
        l.hasGas = l.type === "apartment" || l.type === "house";
        isChanged = true;
      }

      if (!l.landmarks || l.landmarks.length === 0) {
        if (l.city === "Бишкек") {
          if (l.id === "lst-010" || l.address.includes("Чүй")) {
            l.landmarks = [
              { nameKg: "ЦУМ соода борбору", nameRu: "ТЦ ЦУМ Айчурек", minutes: 3, type: "walking" },
              { nameKg: "КУУ (КГНУ) башкы корпусу", nameRu: "Главный корпус КНУ (КГНУ)", minutes: 11, type: "walking" },
              { nameKg: "Ала-Тоо борбордук аянты", nameRu: "Центральная площадь Ала-Too", minutes: 7, type: "walking" },
              { nameKg: "Т. Сатылганов атындагы Филармония", nameRu: "Филармония им. Т. Сатылганова", minutes: 14, type: "walking" }
            ];
          } else if (l.id === "lst-001" || l.address.includes("Арча-Бешик")) {
            l.landmarks = [
              { nameKg: "Калпак Ата паркы", nameRu: "Парк Калпак Ата", minutes: 6, type: "walking" },
              { nameKg: "КУУ (КГНУ) башкы корпусу", nameRu: "КНУ им. Ж. Баласагына (КГНУ)", minutes: 15, type: "driving" },
              { nameKg: "ТЦ Азия Молл", nameRu: "ТЦ Азия Молл", minutes: 9, type: "driving" },
              { nameKg: "ЦУМ соода борбору", nameRu: "ТЦ ЦУМ Айчурек", minutes: 18, type: "driving" }
            ];
          } else {
            l.landmarks = [
              { nameKg: "Асанбай сейил багы", nameRu: "Парк Асанбай", minutes: 8, type: "walking" },
              { nameKg: "ЦУМ соода борбору", nameRu: "ТЦ ЦУМ Айчурек", minutes: 14, type: "driving" },
              { nameKg: "КУУ (КГНУ) башкы корпусу", nameRu: "КНУ им. Ж. Баласагына (КГНУ)", minutes: 19, type: "driving" },
              { nameKg: "Орто-Сай базары", nameRu: "Орто-Сайский рынок", minutes: 11, type: "walking" }
            ];
          }
        } else if (l.city === "Ош") {
          l.landmarks = [
            { nameKg: "Сулайман-Тоо корук-музейи", nameRu: "Музей Сулайман-Тоо", minutes: 12, type: "walking" },
            { nameKg: "Борбордук Ош аянты", nameRu: "Центральная площадь Оша", minutes: 10, type: "walking" },
            { nameKg: "ОшМУ башкы имараты", nameRu: "Главный корпус ОшГУ", minutes: 11, type: "walking" }
          ];
        } else if (l.city === "Чолпон-Ата") {
          l.landmarks = [
            { nameKg: "Ысык-Көл кумдуу жээги", nameRu: "Песчаный пляж Иссык-Куля", minutes: 3, type: "walking" },
            { nameKg: "Рух Ордо маданий борбору", nameRu: "Культурный центр Рух Ордо", minutes: 14, type: "walking" },
            { nameKg: "Супермаркет Глобус", nameRu: "Супермаркет Глобус", minutes: 5, type: "walking" }
          ];
        } else if (l.city === "Каракол") {
          l.landmarks = [
            { nameKg: "Каракол Борбордук паркы", nameRu: "Центральный парк Каракола", minutes: 6, type: "walking" },
            { nameKg: "Тоо-лыжа базасы 'Каракол'", nameRu: "Горнолыжная база Каракол", minutes: 20, type: "driving" },
            { nameKg: "Каракол Дунган мечити", nameRu: "Дунганская мечеть", minutes: 10, type: "walking" }
          ];
        } else {
          l.landmarks = [
            { nameKg: "Шаардык борбордук аянт", nameRu: "Центральная городская площадь", minutes: 10, type: "walking" },
            { nameKg: "Мамлекеттик орто мектеп", nameRu: "Государственная средняя школа", minutes: 5, type: "walking" },
            { nameKg: "Аймактык оорукана жана аптека", nameRu: "Областная больница и аптека", minutes: 8, type: "walking" }
          ];
        }
        isChanged = true;
      }

      if (!l.comfortScores) {
        if (l.type === "apartment") {
          l.comfortScores = { walkability: 94, ecology: 78, safety: 91, infrastructure: 95 };
        } else if (l.type === "house") {
          l.comfortScores = { walkability: 77, ecology: 93, safety: 89, infrastructure: 82 };
        } else if (l.type === "commercial") {
          l.comfortScores = { walkability: 96, ecology: 72, safety: 94, infrastructure: 97 };
        } else {
          l.comfortScores = { walkability: 60, ecology: 96, safety: 85, infrastructure: 55 };
        }
        isChanged = true;
      }

      if (!l.aiAssessment) {
        if (l.priceUsd < 30000) {
          l.aiAssessment = {
            status: "bargain",
            score: 95,
            rationaleKg: "Базардын орточо баасынан 11% арзан. Абдан кирешелүү сатып алуу мүмкүнчүлүгү!",
            rationaleRu: "На 11% выгоднее средней рыночной стоимости. Исключительная инвестиция!"
          };
        } else if (l.priceUsd >= 30000 && l.priceUsd < 90000) {
          l.aiAssessment = {
            status: "fair",
            score: 87,
            rationaleKg: "Адилеттүү базар баасы. Локациясынын инфрастуктурасы жана сапаты баага толук шайкеш келет.",
            rationaleRu: "Справедливая рыночная стоимость. Инфраструктура и качество жилья полностью окупают цену."
          };
        } else {
          l.aiAssessment = {
            status: "premium",
            score: 81,
            rationaleKg: "Премиалдык категориядагы кыймылсыз мүлк. Узак мөөнөттүү баалуулук жана жогорку коопсуздук кепилденет.",
            rationaleRu: "Объект премиальной ценовой категории. Гарантированная долгосрочная ликвидность и престиж."
          };
        }
        isChanged = true;
      }

      if (isChanged) {
        modified = true;
      }
      return l;
    });

    if (modified) {
      saveListings(listingsLoaded);
    }
    return listingsLoaded;
  } catch (error) {
    console.error("Error reading listings file, using initial data:", error);
    return INITIAL_LISTINGS;
  }
}

// Write listings to file
function saveListings(listings: any[]) {
  try {
    fs.writeFileSync(LISTINGS_FILE, JSON.stringify(listings, null, 2), "utf8");
  } catch (error) {
    console.error("Error saving listings file:", error);
  }
}

// Users Database (Stores paid Agency IDs)
const INITIAL_USERS = [
  { id: "KG-771892", name: "Азамат Бекбоев", phone: "+996 (705) 55-44-33", service: "Мүлк ээси", paid: true, paymentId: "PAY-9938210", type: "seller", dateRegistered: "2026-05-20" },
  { id: "KG-938102", name: "Нурбек Токтогулов", phone: "+996 (550) 11-22-33", service: "Катардагы сатуучу", paid: true, paymentId: "PAY-1830293", type: "seller", dateRegistered: "2026-06-01" },
  { id: "KG-338271", name: "Адил Кадыров", phone: "+996 (772) 44-55-66", service: "Кыймылсыз мүлк ээси", paid: true, paymentId: "PAY-8273910", type: "seller", dateRegistered: "2026-06-05" },
  { id: "KG-229103", name: "Айсулуу Жусупова", phone: "+996 (707) 88-99-00", service: "Арендатор", paid: true, paymentId: "PAY-3829102", type: "seller", dateRegistered: "2026-06-08" },
  { id: "KG-583921", name: "Мирлан Садыков", phone: "+996 (500) 99-88-77", service: "Коммерциялык агент", paid: true, paymentId: "PAY-5928392", type: "seller", dateRegistered: "2026-06-11" }
];

function getUsers(): typeof INITIAL_USERS {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify(INITIAL_USERS, null, 2), "utf8");
      return INITIAL_USERS;
    }
    const data = fs.readFileSync(USERS_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading users file:", error);
    return INITIAL_USERS;
  }
}

function saveUsers(users: any[]) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
  } catch (error) {
    console.error("Error saving users file:", error);
  }
}

// Chats Database (Direct communications)
interface ChatMessage {
  id: string;
  senderId: string; // 'buyer' or seller ID
  senderName: string;
  text: string;
  timestamp: string;
}

interface ChatSession {
  id: string; // listingId_buyerId
  listingId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  messages: ChatMessage[];
}

const INITIAL_CHATS: ChatSession[] = [
  {
    id: "lst-001_buyer-9922",
    listingId: "lst-001",
    buyerId: "buyer-9922",
    buyerName: "Эрбол Ташматов",
    sellerId: "KG-771892",
    messages: [
      {
        id: "msg-1",
        senderId: "buyer-9922",
        senderName: "Эрбол Ташматов",
        text: "Саламатсызбы! Үйдүн баасын бир аз дагы түшүрүп бересизби? Кызыл китеби колуңуздабы?",
        timestamp: "2026-06-15T10:30:00-07:00"
      },
      {
        id: "msg-2",
        senderId: "KG-771892",
        senderName: "Азамат Бекбоев",
        text: "Саламатсызбы Эрбол! Ооба, кызыл китеби колумда, документтери толугу менен таза. Баасын жолугуп сүйлөшсөк бир аз түшүрүп бергенге даярмын.",
        timestamp: "2026-06-15T10:45:00-07:00"
      }
    ]
  }
];

function getChats(): ChatSession[] {
  try {
    if (!fs.existsSync(CHATS_FILE)) {
      fs.writeFileSync(CHATS_FILE, JSON.stringify(INITIAL_CHATS, null, 2), "utf8");
      return INITIAL_CHATS;
    }
    const data = fs.readFileSync(CHATS_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading chats file:", error);
    return INITIAL_CHATS;
  }
}

function saveChats(chats: any[]) {
  try {
    fs.writeFileSync(CHATS_FILE, JSON.stringify(chats, null, 2), "utf8");
  } catch (error) {
    console.error("Error saving chats file:", error);
  }
}

// ─── API ROUTE HANDLERS ───────────────────────────────────────────────────

// 1. Get Listings with filters
app.get("/api/listings", (req, res) => {
  let listings = getListings();
  const { type, dealType, city, region, minPrice, maxPrice, search } = req.query;

  if (type) {
    listings = listings.filter(l => l.type === type);
  }
  if (dealType) {
    listings = listings.filter(l => l.dealType === dealType);
  }
  if (city) {
    listings = listings.filter(l => l.city.toLowerCase() === (city as string).toLowerCase());
  }
  if (region) {
    listings = listings.filter(l => l.region.toLowerCase() === (region as string).toLowerCase());
  }
  if (minPrice) {
    listings = listings.filter(l => l.priceUsd >= parseInt(minPrice as string));
  }
  if (maxPrice) {
    listings = listings.filter(l => l.priceUsd <= parseInt(maxPrice as string));
  }
  if (search) {
    const q = (search as string).toLowerCase();
    listings = listings.filter(l => 
      l.title.toLowerCase().includes(q) || 
      l.description.toLowerCase().includes(q) ||
      l.address.toLowerCase().includes(q)
    );
  }

  res.json(listings);
});

// 2. Add properties listing (Requires paid KG-ID validation)
app.post("/api/listings", (req, res) => {
  const { 
    title, description, type, dealType, priceUsd, city, region, address, rooms, area, plotSize, 
    sellerId, sellerName, sellerPhone, sellerWhatsapp, coordinates, isUrgent,
    images, advantages, advantagesRu, locationFeatures, locationFeaturesRu,
    heatingType, heatingTypeRu, hasGas, landmarks, aiAssessment, comfortScores
  } = req.body;
  
  if (!sellerId) {
    return res.status(400).json({ error: "Сатуучунун жеке Каттоо ID номери керек!" });
  }

  // Validate Seller ID against database
  const users = getUsers();
  const registeredUser = users.find(u => u.id === sellerId && u.paid);
  if (!registeredUser) {
    return res.status(403).json({ error: "Каттоо ID табылган жок же толом жургузулгон эмес! Реклама жайгаштыруу үчүн төлөм жүргүзүп жеке ID алышыңыз керек." });
  }

  const listings = getListings();
  const newListing = {
    id: `lst-${Date.now()}`,
    title: title || "Жаңы жарыя",
    description: description || "Маалымат толукталган жок.",
    type: type || "house",
    dealType: dealType || "sale",
    priceUsd: Number(priceUsd) || 0,
    priceKgs: Math.round((Number(priceUsd) || 0) * 89), // Convert statically 1 USD = 89 KGS
    city: city || "Бишкек",
    region: region || "Чүй",
    address: address || "Кыргызстан",
    rooms: Number(rooms) || 0,
    area: Number(area) || 0,
    plotSize: plotSize || "-",
    sellerId: sellerId,
    sellerName: sellerName || registeredUser.name,
    sellerPhone: sellerPhone || registeredUser.phone,
    sellerWhatsapp: sellerWhatsapp || `https://wa.me/996${(sellerPhone || "").replace(/\D/g, "")}`,
    coordinates: coordinates || { lat: 42.8746, lng: 74.5698 },
    imageTheme: type === "apartment" ? "modern_interior" : type === "land" ? "open_land" : type === "commercial" ? "commercial_space" : "green_villa",
    dateAdded: new Date().toISOString().split("T")[0],
    viewsCount: 0,
    negotiationsCount: 0,
    isActual: true,
    isUrgent: isUrgent === true,
    images: images || [],
    advantages: advantages,
    advantagesRu: advantagesRu,
    locationFeatures: locationFeatures,
    locationFeaturesRu: locationFeaturesRu,
    heatingType: heatingType,
    heatingTypeRu: heatingTypeRu,
    hasGas: hasGas,
    landmarks: landmarks,
    aiAssessment: aiAssessment,
    comfortScores: comfortScores
  };

  listings.unshift(newListing);
  saveListings(listings);
  res.json({ success: true, listing: newListing });
});

// Increment views count of listings
app.post("/api/listings/:id/view", (req, res) => {
  const { id } = req.params;
  const listings = getListings();
  const index = listings.findIndex(l => l.id === id);
  if (index !== -1) {
    if (listings[index].viewsCount === undefined) listings[index].viewsCount = 0;
    listings[index].viewsCount += 1;
    saveListings(listings);
    return res.json({ success: true, viewsCount: listings[index].viewsCount });
  }
  res.status(404).json({ error: "Кулактандыруу табылган жок" });
});

// Increment negotiations count of listings
app.post("/api/listings/:id/negotiate", (req, res) => {
  const { id } = req.params;
  const listings = getListings();
  const index = listings.findIndex(l => l.id === id);
  if (index !== -1) {
    if (listings[index].negotiationsCount === undefined) listings[index].negotiationsCount = 0;
    listings[index].negotiationsCount += 1;
    saveListings(listings);
    return res.json({ success: true, negotiationsCount: listings[index].negotiationsCount });
  }
  res.status(404).json({ error: "Кулактандыруу табылган жок" });
});

// Toggle actual/archive status of listings
app.post("/api/listings/:id/toggle-actual", (req, res) => {
  const { id } = req.params;
  const listings = getListings();
  const index = listings.findIndex(l => l.id === id);
  if (index !== -1) {
    listings[index].isActual = listings[index].isActual === undefined ? false : !listings[index].isActual;
    saveListings(listings);
    return res.json({ success: true, isActual: listings[index].isActual });
  }
  res.status(404).json({ error: "Кулактандыруу табылган жок" });
});

// 3. Paid Registration to obtain a unique personal ID number (Жакече айди алуу)
app.post("/api/register-id", (req, res) => {
  const { name, phone, paymentMethod, userType } = req.body;

  if (!name || !phone || !paymentMethod) {
    return res.status(400).json({ error: "Аты-жөнү, телефон номери жана төлөм ыкмасы толук толтурулушу зарыл." });
  }

  const users = getUsers();
  // Check if phone already has an ID
  const existing = users.find(u => u.phone === phone);
  if (existing) {
    return res.json({ 
      success: true, 
      id: existing.id, 
      message: "Бул телефон номерине мурда эле катталган жеке ID номери бар.",
      user: existing
    });
  }

  // Generate unique Kyrgyz agent style id
  const randomSerial = Math.floor(100000 + Math.random() * 900000); // 6 digits
  const newId = `KG-${randomSerial}`;
  const mockPayId = `PAY-${Math.floor(1000000 + Math.random() * 9000000)}`;

  const newUser = {
    id: newId,
    name,
    phone,
    service: userType === "seller" ? "Жарнак Жайгаштыруучу" : "Сатып Алуучу / Издөөчү",
    paid: true,
    paymentId: mockPayId,
    type: userType || "seller",
    dateRegistered: new Date().toISOString().split("T")[0]
  };

  users.push(newUser);
  saveUsers(users);

  res.json({
    success: true,
    id: newId,
    user: newUser,
    message: "Алымыңыз төлөндү! Сизге жеке Каттоо ID номериңиз ийгиликтүү ыйгарылды. Эми кулактандырууларыңызды чектөөсүз жайгаштыра аласыз!"
  });
});

// 4. Direct communication: get messages in a chat session
app.get("/api/chats/:listingId/:buyerId", (req, res) => {
  const { listingId, buyerId } = req.params;
  const chats = getChats();
  const sessionId = `${listingId}_${buyerId}`;
  
  let session = chats.find(c => c.id === sessionId);
  if (!session) {
    // If no existing session, return an empty shell structure instead of 404
    const listings = getListings();
    const l = listings.find(lst => lst.id === listingId);
    session = {
      id: sessionId,
      listingId,
      buyerId,
      buyerName: "Батир издөөчү",
      sellerId: l ? l.sellerId : "KG-771892",
      messages: []
    };
  }
  res.json(session);
});

// 5. Direct communication: send a message
app.post("/api/chats", (req, res) => {
  const { listingId, buyerId, buyerName, sellerId, senderId, senderName, text } = req.body;

  if (!listingId || !buyerId || !senderId || !text) {
    return res.status(400).json({ error: "Маалыматтар толук эмес!" });
  }

  const chats = getChats();
  const sessionId = `${listingId}_${buyerId}`;
  let session = chats.find(c => c.id === sessionId);

  const newMessage: ChatMessage = {
    id: `msg-${Date.now()}`,
    senderId,
    senderName: senderName || "Колдонуучу",
    text,
    timestamp: new Date().toISOString()
  };

  if (!session) {
    session = {
      id: sessionId,
      listingId,
      buyerId,
      buyerName: buyerName || "Сатып алуучу",
      sellerId: sellerId || "KG-771892",
      messages: [newMessage]
    };
    chats.push(session);

    // Increment negotiations count automatically for this listing
    try {
      const allListings = getListings();
      const idx = allListings.findIndex(l => l.id === listingId);
      if (idx !== -1) {
        if (allListings[idx].negotiationsCount === undefined) allListings[idx].negotiationsCount = 0;
        allListings[idx].negotiationsCount += 1;
        saveListings(allListings);
      }
    } catch (e) {
      console.error("Error auto-incrementing negotiations:", e);
    }
  } else {
    session.messages.push(newMessage);
  }

  saveChats(chats);
  res.json(session);
});

// Retrieve all active chat sessions for a buyer or seller to show inbox
app.get("/api/my-chats/:userId", (req, res) => {
  const { userId } = req.params;
  const chats = getChats();
  const listings = getListings();
  const activeChats = chats.filter(c => c.buyerId === userId || c.sellerId === userId);
  
  // Attach listing titles for visual display
  const result = activeChats.map(c => {
    const l = listings.find(lst => lst.id === c.listingId);
    return {
      ...c,
      listingTitle: l ? l.title : "Кыймылсыз мүлк кулактандыруусу",
      listingPrice: l ? l.priceUsd : 0,
      listingCity: l ? l.city : "Кыргызстан"
    };
  });
  res.json(result);
});

// Send message to legal documentation advisor (Gemini chatbot)
app.post("/api/bot", async (req, res) => {
  const { message, chatHistory } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Суроо бош болбошу керек!" });
  }

  try {
    const ai = getGeminiClient();
    const systemPrompt = `Сиз Кыргызстандагы кыймылсыз мүлк (уйлөр, батирлер, жер тилкелери) боюнча тажрыйбалуу, кесипкөй юрист жана консультантсыз.
Колдонуучуларга Кыргыз Республикасында кыймылсыз мүлктү сатып алуу, сатуу, ижарага алуу жол-жоболорун, мамлекеттик каттоо (Госрегистр), зарыл документтердин тизмесин (Кызыл китеп, Техпаспорт, Сатып алуу-сатуу келишими ж.б.) так жана укуктук негизде түшүндүрүп беришиңиз керек.

Колдонуучунун суроосуна жараша эки тилде (Кыргыз тилинде жана зарыл болсо Орус тилинде) толук, маданий, пайдалуу жана түшүнүктүү жооп бериңиз.
Өзүңүздү "Кыргыз Кыймылсыз Мүлк Санарип укуктук боту" деп тааныштырыңыз. 

Сиздин негизги багыттарыңыз:
1. Юридикалык кеңештер (сатып алуу же сатууда алдоодон сактануу).
2. Керектүү коопсуздук кадамдары жана келишим алууда Нотариустун жана Госрегистрдин ролу.
3. Керектүү так документтер:
   - Жеке паспорт (сатуучу жана сатып алуучу жактардын).
   - Нике тууралуу күбөлүк (никедеги жубайлардын укуктук макулдугу).
   - Мүлктүн укук белгилөөчү документтери: Сатып алуу-сатуу келишими (Договор купли-продажи), Белекке берүү келишими (Дарение), Жекелештирүү токтому (Приватизация).
   - Техникалык паспорт (Техпаспорт).
   - Жер участогу үчүн Мамлекеттик акт (Кызыл Китеп).
   - Госрегистрден карыздары, аресттери же чектөөлөрү жок экендиги тууралуу көчүрмө (Выписка).

Колдонуучу Каттоодон өтүү же жеке ID алуу жөнүндө сураса, төлөм жүргүзүп жеке ID алуу биздин сайттын коопсуздугу үчүн экенин жана 1000 сомдук бир жолку төлөмдөн соң уникалдуу ID токтоосуз берилерин сылык түшүндүрүп кетиңиз.

Сураныч, жоопуңузду тыкан, абзацтарга жана тизмектерге (bullet points) бөлүп жазыңыз.`;

    // Map history to Google GenAI structure if present
    const contents: any[] = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.forEach(h => {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }
    // Add active user message at the end
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const isMock = process.env.GEMINI_API_KEY ? false : true;
    if (isMock) {
      const isRu = req.body.lang === "RU";
      // Return beautiful natural Kyrgyz/Russian responsive helper mock to simulate AI advisor when API key is missing
      let responseText = isRu
        ? `Здравствуйте! Я цифровой юридический консультант по вопросам недвижимости в Кыргызстане. В данный момент моя система работает в демонстрационном режиме. Вот юридическая консультация по вашему вопросу:

При покупке или продаже недвижимости в Кыргызстане обязательно требуются следующие документы:
1. **Паспорт гражданина** (Оригинал документа, удостоверяющего личность обеих сторон).
2. **Правоустанавливающий документ** (Оригинал: Договор купли-продажи, дарения, приватизации).
3. **Технический паспорт** (Документ, содержащий точный план строения, комнат и стен).
4. **Красная книга / Госакт** (При покупке земельного участка или частного дома).
5. **Выписка из Госрегистра** — Самый важный юридический документ, свидетельствующий о том, что объект не находится под арестом, в залоге или судебном споре.

Есть ли другие вопросы по деталям? Напишите тип недвижимости, чтобы я дал подробную юридическую консультацию.`
        : `Саламатсызбы! Мен Кыргыз Кыймылсыз Мүлк Санарип укуктук ботумун. Учурда менин системам демо-режимде иштеп жатат. Сиздин сурооңузга юридикалык кеңеш:

Кыргызстанда мүлктү сатып алууда же сатууда төмөнкү документтер бекем талап кылынат:
1. **Жеке паспорттор** (Тараптардын өздүгүн тактоочу негизги документ).
2. **Мүлктүн укук белгилөөчү документтери** (Сатып алуу-сатуу же белекке берүү келишими).
3. **Техникалык паспорт** (Кыймылсыз мүлктүн планын, дубалдарын так көрсөтүүчү документ).
4. **Кызыл Китеп** (Эгерде жер участогун, же жер үстүндөгү үйдү сатуу болуп жаткан болсо).
5. **Госрегистрден маалымат (Выписка)** — Бул документ мүлктүн карыздары, күрөөгө коюлбаганы же камакка алынбаганы (арест) тууралуу так маалымат берет.

Дагы кандай суроолоруңуз бар? Мага мүлктүн түрүн жана кайсы региондо жайгашканын жазыңыз, мен сизге кеңири юридикалык маалымат берем.`;

      // Try smart detection of query to simulate useful mock
      const lower = message.toLowerCase();
      if (lower.includes("документ") || lower.includes("кандай") || lower.includes("керек") || lower.includes("нужн") || lower.includes("каки")) {
        responseText = isRu
          ? `Здравствуйте! Вот точный список необходимых документов для регистрации недвижимости (квартиры, дома или земельного участка) в Кыргызской Республике:

*   **Со стороны продавца:**
    1.  **Действующий паспорт гражданина** (Оригинал).
    2.  **Правоустанавливающий документ на объект** (Договор купли-продажи, дарения, мены или свидетельство о праве на наследство).
    3.  **Технический паспорт** (С подробным планом комнат и строения).
    4.  **Свидетельство о заключении брака** и нотариальное согласие супруга/супруги (если имущество приобретено в период законного брака).
    5.  **Выписка из Госрегистра** об отсутствии арестов и обременений.
    6.  **Красная книга** (Госакт на право частной собственности на землю, если продается дом или участок).

*   **Со стороны покупателя:**
    1.  **Паспорт гражданина** (Оригинал, ID или загранпаспорт).
    2.  **Согласие супруга(и)** на совершение сделки (нотариальное).

*   **Важный совет:** Оформляйте сделку исключительно у государственного или частного нотариуса либо напрямую в Госрегистре (ГРС КР). Рекомендуется совершать расчеты через банковские счета с целью безопасности!`
          : `Саламатсызбы! Кыргыз Республикасында кыймылсыз мүлктү (батирди, үйдү же жер тилкесин) каттоого зарыл болгон документтердин так тизмеси:

*   **Сатуучу тараптан:**
    1.  **Инсандыгын тастыктоочу паспорт** (жарактуу мөөнөтү менен).
    2.  **Ээлик кылуу укугун тастыктаган келишим** (Түп нускасы: Сатып алуу-сатуу, белекке алуу, же мураскорлук күбөлүгү).
    3.  **Мүлктүн Техникалык паспорту** (мүлктүн ички көлөмү көрсөтүлгөн).
    4.  **Нике тууралуу күбөлүк** жана жубайынын нотариалдык укуктук макулдугу (эгер мүлк нике убагында алынган болсо).
    5.  **Госрегистрден камактан таза экендиги боюнча Көчүрмө (Выписка)**.
    6.  **Эгер жер тилкеси болсо — Кызыл китеп** (Мамлекеттик акт).

*   **Сатып алуучу тараптан:**
    1.  **Инсандыгын тастыктоочу паспорт**.
    2.  **Никелик макулдук** (жубайынын нотариалдык макулдугу).

*   **Маанилүү кеңеш:** Сатуу келишимин Нотариус аркылуу же түз эле Мамлекеттик Каттоо Кызматында (Госрегистр) түзүп, акчаны ошол замат которгула. Алгач Госрегистрден мүлктүн тарыхын жана карыздарын текшерүүнү унутпаңыз!`;
      } else if (lower.includes("карта") || lower.includes("бийкек") || lower.includes("ош") || lower.includes("карт") || lower.includes("бишкек")) {
        responseText = isRu
          ? `При покупке и выборе недвижимости в регионах Кыргызстана важно учитывать специфику:
*   **Бишкек**: Столица и главный экономический центр. Большой спрос на квартиры в микрорайонах и новые жилые комплексы. Высокоразвитая инфраструктура.
*   **Ош и Джалал-Абад**: Высокий спрос на земельные участки и коммерческую недвижимость. При покупке обязательно проверяйте Красную Книгу и отсутствие споров в Госрегистре.
*   Для идеального подбора местоположения изучите нашу интерактивную карту во вкладке «Карта»!`
          : `Кыргызстандын шаарлары жана областтары боюнча кыймылсыз мүлк алууда шаар тандоо маанилүү:
*   **Бишкек коопсуздугу жагынан**: Чүй областынын жалпы борбору. Райондор: Арча-Бешик, Көк-Жар, микрорайондор. Инфраструктура өскөн, баалар ар кыл.
*   **Ош ш. жана Жалал-Абад ш.**: Түштүк аймактан жер тилкелерине талап чоң. Сатып алууда ССР/Кызыл китепти бекем текшерүү сунушталат.
*   Мүлктү ийгиликтүү сатып алуу укуктук тазалыктан башталат! Биздин интерактивдүү картадан жайгашкан жерди толук карап алсаңыз болот.`;
      } else if (lower.includes("төлөм") || lower.includes("id") || lower.includes("айди") || lower.includes("плат") || lower.includes("оплат")) {
        responseText = isRu
          ? `Для размещения объявлений на нашем портале требуется наличие верифицированного ID.
Регистрационный взнос составляет всего 1000 сом за стандартный статус (или 1300 сом за срочный статус). Это обеспечивает абсолютную безопасность, отсекая спам, клоны и мошеннические объявления. Оплата производится моментально через электронные кошельки (MBank, Elsom, O!Money), после чего система выдает уникальный личный ID в электронной форме!`
          : `Сайтта жарнама коюу үчүн жеке Каттоо ID номери талап кылынат. 
Каттоо акысы болгону 1000 сомду түзөт. Бул толугу менен коопсуздукту камсыздап, "фейк" жарыяларды жана алдамчыларды ортого кошпоого мүмкүндүк берет. Төлөм коопсуз шлюз аркылуу (MBank, Elsom, O!Money) жүргүзүлөрү менен уникалдуу жеке ID дароо электрондук түрдө ыйгарылып, мүлк коюуга толук жол ачылат!`;
      }

      return res.json({ response: responseText });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    res.json({ response: response.text });
  } catch (error: any) {
    console.error("Gemini chatbot error:", error);
    res.status(500).json({ error: "Кечириңиз, суроого жооп берүүдө ички ката катталды. Дагы бир жолу аракет кылып көрүңүз." });
  }
});

// Serve frontend assets and hook up Vite Dev server middleware under CJS safe wrapper
async function setupViteAndListen() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kyrgyzstan Real Estate Server running on http://localhost:${PORT}`);
  });
}

setupViteAndListen();
