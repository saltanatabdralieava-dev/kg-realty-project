import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Building2, Map, Scale, ShieldCheck,
  Plus, Search, SlidersHorizontal, MapPin, BedDouble, 
  Expand, Hash, CheckSquare, Sparkles, Phone, MessageCircle, AlertTriangle, X, Globe,
  ChevronLeft, ChevronRight
} from "lucide-react";
import KyrgyzstanMap from "./components/KyrgyzstanMap";
import LegalAdviser from "./components/LegalAdviser";
import SellerRegistration from "./components/SellerRegistration";
import AddListingModal from "./components/AddListingModal";
import DirectChatPanel from "./components/DirectChatPanel";
import { Listing, User, ChatSession } from "./types";

// Translation dictionary for all of App.tsx
const appT = {
  KG: {
    logoText: "KGREALTY",
    heroTag: "100% Верификацияланган база",
    heroTitle: "Кыргызстанда Үйлөрдү, Квартираларды Жана Жерлерди Түз Соодалашуу",
    heroDesc: "Жеке коопсуз Каттоо ID номерин алган сатуучулар гана жарыя бере алышат. Бул спамды, фейк бааларды кескин чектеген өлкөдөгү жалгыз коопсуз кыймылсыз мүлк порталы.",
    addBtn: "Кулактандыруу кошуу",
    readLegalBtn: "Юристтердин кеңештерин окуу",
    searchPlaceholder: "Темасы же мүнөздөмөсү боюнча издөө...",
    allDeals: "Бардык бүтүмдөр",
    sale: "Сатуу",
    rent: "Ижара (Аренда)",
    allCategories: "Ар кыл категориялар",
    apartment: "Батирлер (Квартира)",
    house: "Үйлөр жана Коттедждер",
    land: "Жер тилкелери (Участки)",
    commercial: "Коммерциялык мүлктөр",
    allRegions: "Кыргызстан аймактары",
    minPrice: "Минималдуу",
    maxPrice: "Максималдуу",
    priceLabel: "БААСЫ (USD):",
    clearFilters: "Фильтрлерди тазалоо",
    noListingsTitle: "Мындай жарнамалар базабызда табылган жок",
    noListingsDesc: "Сиз издеген параметрлер же аймак боюнча азырынча жарнама кошула элек. Область же бааны текшерип, башкача суроо берип көрүңүз.",
    baseTab: "База",
    mapTab: "Карта",
    legalTab: "Юрист кеңеши",
    idRegTab: "ID каттоо",
    chatTab: "Чаттар",
    verifiedTag: "🔒 KG-ID КОРГОЛГОН",
    unregistered: "Каттоосуз",
    logout: "Чыгуу",
    roomsUnit: "бөлмө",
    currency: "Сом",
    chatBtn: "Чат",
    detailsBtn: "Кененирээк",
    modalCode: "КОД",
    modalSale: "САТУУ",
    modalRent: "ИЖАРА",
    modalPrice: "КЫЙМЫЛСЫЗ МҮЛК БААСЫ",
    modalKgs: "СОМ МЕНЕН КУРСУ",
    modalRegion: "ОБЛАСТЬ / СУБЪЕКТ",
    modalCity: "ШААР / АЙЫЛ",
    modalRooms: "Бөлмө саны",
    modalArea: "Жалпы аянты",
    modalPlot: "Жер тилкеси",
    modalDescTitle: "Маалымат мүнөздөмөсү",
    modalWarning: "Бул кулактандыруу жарактуу КР мүчөлүк ID аркылуу коюлган. Бирок, сатып алаарда нотариустун катышуусу менен мүлктүн кызыл китеби жана Госрегистрден камак тарыхын (Выписка) сөзсүз сурап алыңыз.",
    modalOwner: "АКТИВДҮҮ ЭЭЛИК КЫЛУУЧУ",
    modalCall: "Чалуу",
    modalAddedOn: "Жарыяланган күнү",
    modalChatWithSeller: "Сатуучу менен түз чат аркылуу жазышуу",
    inboxTitle: "Сиздин активдүү түз сүйлөшүүлөрүңүз (Inbox)",
    inboxDesc: "Кардарлар жана сатуучулар менен баштаган түз сүйлөшүүлөрдүн жыйындысы.",
    noChatTitle: "Эч кандай түз чат табылган жок",
    noChatDesc: "Каалаган батир же үй жарнагына кирип, ошол жердеги «Чат» баскычын басып түз соодалашып байланышыңыз.",
    partnerSeller: "Сатуучу ID",
    partnerBuyer: "Менин кардар",
    roleSeller: "МЕНИН КАРДАРЫМ",
    roleBuyer: "МЕНИН СУНУШУМ",
    openChat: "Чатты ачуу",
    footerText: "Маалыматтык коопсуз кулактандыруу жана укуктук корголгон түз соода платформасы. Баардык укуктар мыйзамдуу корголгон.",
    footerNotary: "Нотариус",
    footerGos: "Госрегистр",
    footerDirect: "Түз Соода",
    footerMemberCode: "Жеке Мүчө Карта"
  },
  RU: {
    logoText: "KGREALTY",
    heroTag: "100% Верифицированная база",
    heroTitle: "Прямая Торговля Домами, Квартирами и Участками в Кыргызстане",
    heroDesc: "Публиковать объявления могут только продавцы, получившие персональный защищенный ID. Это единственный портал недвижимости в стране, полностью исключающий спам и фейковые цены.",
    addBtn: "Добавить объявление",
    readLegalBtn: "Консультация юристов",
    searchPlaceholder: "Поиск по названию или характеристикам...",
    allDeals: "Все виды сделок",
    sale: "Продажа",
    rent: "Аренда",
    allCategories: "Все категории",
    apartment: "Квартиры",
    house: "Дома и Коттеджи",
    land: "Земельные участки",
    commercial: "Коммерческая недвижимость",
    allRegions: "Регионы Кыргызстана",
    minPrice: "Минимум",
    maxPrice: "Максимум",
    priceLabel: "ЦЕНА (USD):",
    clearFilters: "Сбросить фильтры",
    noListingsTitle: "Таких объявлений в базе не найдено",
    noListingsDesc: "По вашим параметрам или региону объявлений пока нет. Попробуйте изменить фильтр цены или ключевые слова.",
    baseTab: "База",
    mapTab: "Карта",
    legalTab: "Помощь юриста",
    idRegTab: "Регистрация ID",
    chatTab: "Чаты",
    verifiedTag: "🔒 ЗАЩИЩЕНО KG-ID",
    unregistered: "Без регистрации",
    logout: "Выйти",
    roomsUnit: "комн.",
    currency: "Сом",
    chatBtn: "Чат",
    detailsBtn: "Подробнее",
    modalCode: "КОД",
    modalSale: "ПРОДАЖА",
    modalRent: "АРЕНДА",
    modalPrice: "СТОИМОСТЬ НЕДВИЖИМОСТИ",
    modalKgs: "КУРС В СОМАХ",
    modalRegion: "ОБЛАСТЬ / СУБЪЕКТ",
    modalCity: "ГОРОД / СЕЛО",
    modalRooms: "Кол-во комнат",
    modalArea: "Общая площадь",
    modalPlot: "Участок земли",
    modalDescTitle: "Описание и характеристики",
    modalWarning: "Данное объявление размещено с проверенным ID. Перед покупкой обязательно проконсультируйтесь с нотариусом, проверьте красную книгу и получите выписку из Госрегистра на предмет ареста.",
    modalOwner: "АКТИВНЫЙ ВЛАДЕЛЕЦ",
    modalCall: "Позвонить",
    modalAddedOn: "Опубликовано",
    modalChatWithSeller: "Написать продавцу в чат",
    inboxTitle: "Ваши активные диалоги (Inbox)",
    inboxDesc: "Список начатых вами чатов с покупателями или продавцами недвижимости.",
    noChatTitle: "Диалогов не найдено",
    noChatDesc: "Откройте любое предложение в базе и нажмите кнопку «Чат», чтобы начать прямое обсуждение.",
    partnerSeller: "Продавец ID",
    partnerBuyer: "Мой покупатель",
    roleSeller: "МОЙ КЛИЕНТ",
    roleBuyer: "МОЙ ЗАПРОС",
    openChat: "Открыть чат",
    footerText: "Безопасный портал недвижимости и юридически защищенная торговая платформа Кыргызстана. Все права защищены.",
    footerNotary: "Нотариус",
    footerGos: "Госрегистр",
    footerDirect: "Прямая купля/продажа",
    footerMemberCode: "Карта Члена Клуба"
  }
};

// Returns a gorgeous, high-resolution Unsplash photo based on Listing ID to satisfy the multiple photos request
function getListingImage(l: Listing): string {
  if (l.images && l.images.length > 0 && l.images[0].url) {
    return l.images[0].url;
  }

  const apartmentImages = [
    "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80"
  ];

  const houseImages = [
    "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=600&q=80"
  ];

  const landImages = [
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80"
  ];

  const commercialImages = [
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=600&q=80"
  ];

  const idNum = l.id ? l.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) : 0;

  if (l.type === "apartment") {
    return apartmentImages[idNum % apartmentImages.length];
  } else if (l.type === "house") {
    return houseImages[idNum % houseImages.length];
  } else if (l.type === "land") {
    return landImages[idNum % landImages.length];
  } else {
    return commercialImages[idNum % commercialImages.length];
  }
}

export default function App() {
  const [lang, setLang] = useState<"KG" | "RU">(() => (localStorage.getItem("kg_estate_lang") as "KG" | "RU") || "KG");
  const [activeTab, setActiveTab] = useState<"listings" | "map" | "registration" | "legal" | "inbox">("listings");
  const [listings, setListings] = useState<Listing[]>([]);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("");
  const [filterDeal, setFilterDeal] = useState<string>("");
  const [filterRegion, setFilterRegion] = useState<string>("");
  const [filterMinPrice, setFilterMinPrice] = useState("");
  const [filterMaxPrice, setFilterMaxPrice] = useState("");

  // Modals / Drawer toggles
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedListingForChat, setSelectedListingForChat] = useState<Listing | null>(null);
  const [detailListingModal, setDetailListingModal] = useState<Listing | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedWalkLandmark, setSelectedWalkLandmark] = useState<any | null>(null);
  const [isSimulatingWalk, setIsSimulatingWalk] = useState(false);
  const [walkProgress, setWalkProgress] = useState(0);

  useEffect(() => {
    setSlideIndex(0);
    setSelectedWalkLandmark(null);
    setIsSimulatingWalk(false);
    setWalkProgress(0);
  }, [detailListingModal?.id]);

  useEffect(() => {
    let interval: any;
    if (isSimulatingWalk) {
      interval = setInterval(() => {
        setWalkProgress((prev) => {
          if (prev >= 100) {
            setIsSimulatingWalk(false);
            return 100;
          }
          return prev + 12;
        });
      }, 250);
    } else {
      setWalkProgress(0);
    }
    return () => clearInterval(interval);
  }, [isSimulatingWalk]);
  
  // Inbox communications state
  const [activeInboxes, setActiveInboxes] = useState<any[]>([]);

  // Localized string helper
  const t = appT[lang];

  const changeLanguage = (newLang: "KG" | "RU") => {
    setLang(newLang);
    localStorage.setItem("kg_estate_lang", newLang);
  };

  // Load registered user from localStorage if exists
  useEffect(() => {
    const saved = localStorage.getItem("kg_estate_user");
    if (saved) {
      try {
        setCurrentUser(JSON.parse(saved));
      } catch (err) {
        console.error(err);
      }
    }
  }, []);

  // Sync state with Listings endpoints
  const fetchListings = async () => {
    try {
      let queryParams = new URLSearchParams();
      if (filterType) queryParams.append("type", filterType);
      if (filterDeal) queryParams.append("dealType", filterDeal);
      if (filterRegion) queryParams.append("region", filterRegion);
      if (filterMinPrice) queryParams.append("minPrice", filterMinPrice);
      if (filterMaxPrice) queryParams.append("maxPrice", filterMaxPrice);
      if (searchQuery) queryParams.append("search", searchQuery);

      const res = await fetch(`/api/listings?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setListings(data);
        setFilteredListings(data);
      }
    } catch (err) {
      console.error("Error loading properties listings:", err);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [filterType, filterDeal, filterRegion, filterMinPrice, filterMaxPrice, searchQuery]);

  // Fetch active inboxes for chat notifications
  const fetchInboxes = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/my-chats/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setActiveInboxes(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchInboxes();
    const interval = setInterval(fetchInboxes, 6000);
    return () => clearInterval(interval);
  }, [currentUser, activeTab]);

  const handleRegisterSuccess = (newUser: User) => {
    setCurrentUser(newUser);
    localStorage.setItem("kg_estate_user", JSON.stringify(newUser));
    setActiveTab("listings"); // Navigate back
  };

  const handleAddListingSuccess = (newListing: Listing) => {
    // Add dynamically and refresh
    setListings(prev => [newListing, ...prev]);
    setFilteredListings(prev => [newListing, ...prev]);
    setIsAddModalOpen(false);
    fetchListings();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("kg_estate_user");
  };

  const handleViewListing = async (l: Listing) => {
    setDetailListingModal(l);
    try {
      const res = await fetch(`/api/listings/${l.id}/view`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setListings(prev => prev.map(item => item.id === l.id ? { ...item, viewsCount: data.viewsCount } : item));
        setFilteredListings(prev => prev.map(item => item.id === l.id ? { ...item, viewsCount: data.viewsCount } : item));
        setDetailListingModal(prev => prev && prev.id === l.id ? { ...prev, viewsCount: data.viewsCount } : prev);
      }
    } catch (err) {
      console.error("Error logging views count:", err);
    }
  };

  const handleToggleActual = async (listingId: string) => {
    try {
      const res = await fetch(`/api/listings/${listingId}/toggle-actual`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setListings(prev => prev.map(item => item.id === listingId ? { ...item, isActual: data.isActual } : item));
        setFilteredListings(prev => prev.map(item => item.id === listingId ? { ...item, isActual: data.isActual } : item));
        setDetailListingModal(prev => prev && prev.id === listingId ? { ...prev, isActual: data.isActual } : prev);
      }
    } catch (err) {
      console.error("Error toggling actual status:", err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col justify-between animate-fade-in" id="applet-main-canvas">
      
      {/* Visual Navigation Header: Sleek Interface Theme */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 shrink-0 shadow-3xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo and Language switcher */}
          <div className="flex items-center gap-4 flex-wrap justify-between w-full md:w-auto">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab("listings")}>
              <div className="text-2xl font-black tracking-tighter text-indigo-700 font-display">
                KG<span className="text-slate-900">REALTY</span>
              </div>
            </div>

            {/* Language Selector */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/50">
              <button
                onClick={() => changeLanguage("KG")}
                className={`px-2.5 py-1 text-[10px] font-black rounded-lg transition-all ${
                  lang === "KG"
                    ? "bg-white text-slate-950 shadow-3xs"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                КЫРГЫЗЧА
              </button>
              <button
                onClick={() => changeLanguage("RU")}
                className={`px-2.5 py-1 text-[10px] font-black rounded-lg transition-all ${
                  lang === "RU"
                    ? "bg-white text-slate-950 shadow-3xs"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                РУССКИЙ
              </button>
            </div>
          </div>

          {/* Navigation Bar */}
          <nav className="flex items-center p-1 rounded-2xl overflow-x-auto max-w-full border border-slate-100 bg-slate-50/50">
            <button
              onClick={() => setActiveTab("listings")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "listings" 
                  ? "bg-white text-slate-950 shadow-sm border border-slate-200/65" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{t.baseTab}</span>
            </button>
            <button
              onClick={() => setActiveTab("map")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "map" 
                  ? "bg-white text-slate-950 shadow-sm border border-slate-200/65" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>{t.mapTab}</span>
            </button>
            <button
              onClick={() => setActiveTab("legal")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "legal" 
                  ? "bg-white text-slate-950 shadow-sm border border-slate-200/65" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{t.legalTab}</span>
            </button>
            <button
              onClick={() => setActiveTab("registration")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "registration" 
                  ? "bg-white text-slate-950 shadow-sm border border-slate-200/65" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.idRegTab}</span>
            </button>
            {currentUser && (
              <button
                onClick={() => setActiveTab("inbox")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all relative ${
                  activeTab === "inbox" 
                    ? "bg-white text-slate-950 shadow-sm border border-slate-200/65" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{t.chatTab}</span>
                {activeInboxes.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-rose-500 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-bounce">
                    {activeInboxes.length}
                  </span>
                )}
              </button>
            )}
          </nav>

          {/* User badge block */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="bg-indigo-50/50 border border-indigo-100 px-3.5 py-1.5 rounded-full flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <div className="text-left">
                  <span className="text-[11px] font-bold text-slate-900 tracking-wide font-mono">
                    ID: {currentUser.id}
                  </span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="text-[10px] text-slate-505 font-bold hover:text-rose-600 transition ml-1"
                >
                  {t.logout}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setActiveTab("registration")}
                className="bg-indigo-50/40 border border-indigo-100/60 text-slate-700 px-4 py-2 rounded-full text-xs font-semibold transition hover:bg-indigo-50 flex items-center gap-2"
              >
                <div className="w-2 h-2 rounded-full bg-slate-300"></div> {t.unregistered}
              </button>
            )}

            <button
              onClick={() => {
                if (!currentUser) {
                  setActiveTab("registration");
                } else {
                  setIsAddModalOpen(true);
                }
              }}
              className="bg-slate-900 text-white text-xs font-bold px-4.5 py-2.5 rounded-xl hover:bg-slate-800 shadow-sm hover:shadow-md transition cursor-pointer"
            >
              {t.addBtn}
            </button>
          </div>

        </div>
      </header>

      {/* Primary Application Stages */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8" id="primary-content-body">
        
        <AnimatePresence mode="wait">
          {activeTab === "listings" && (
            <motion.div
              key="listings-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              
              {/* Splendid Hero Visual banner */}
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 md:p-8 rounded-3xl text-white relative overflow-hidden shadow-sm">
                <div className="absolute inset-0 bg-grid-white/[0.03] pointer-events-none" />
                <div className="absolute -right-24 -top-24 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
                
                <div className="relative z-10 max-w-3xl space-y-4">
                  <div className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" /> {t.heroTag}
                  </div>
                  <h2 className="text-2xl md:text-4xl font-black tracking-tight leading-none">
                    {t.heroTitle}
                  </h2>
                  <p className="text-slate-300 text-xs md:text-sm leading-relaxed max-w-2.5xl">
                    {t.heroDesc}
                  </p>
                  
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => {
                        if (!currentUser) {
                          setActiveTab("registration");
                        } else {
                          setIsAddModalOpen(true);
                        }
                      }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4 text-white" />
                      <span>{t.addBtn}</span>
                    </button>
                    <button
                      onClick={() => setActiveTab("legal")}
                      className="bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <span>{t.readLegalBtn}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Dynamic Filter Panel Layout */}
              <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-3xs space-y-4">
                
                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                  
                  {/* Search text input */}
                  <div className="relative w-full lg:max-w-md">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="w-4 h-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full bg-slate-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Quick Filters category row */}
                  <div className="flex flex-wrap gap-2 w-full lg:w-auto justify-start md:justify-end">
                    
                    {/* Deal Type Selection */}
                    <select
                      value={filterDeal}
                      onChange={(e) => setFilterDeal(e.target.value)}
                      className="bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">{t.allDeals}</option>
                      <option value="sale">{t.sale}</option>
                      <option value="rent">{t.rent}</option>
                    </select>

                    {/* Property category type selection */}
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">{t.allCategories}</option>
                      <option value="apartment">{t.apartment}</option>
                      <option value="house">{t.house}</option>
                      <option value="land">{t.land}</option>
                      <option value="commercial">{t.commercial}</option>
                    </select>

                    {/* Regional filtration dropdown */}
                    <select
                      value={filterRegion}
                      onChange={(e) => setFilterRegion(e.target.value)}
                      className="bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">{t.allRegions}</option>
                      <option value="Чүй">{lang === "KG" ? "Чүй областы" : "Чуйская область"}</option>
                      <option value="Ош">{lang === "KG" ? "Ош областы" : "Ошская область"}</option>
                      <option value="Жалал-Абад">{lang === "KG" ? "Жалал-Абад обл." : "Джалал-Абадская обл."}</option>
                      <option value="Ысык-Көл">{lang === "KG" ? "Ысык-Көл обл." : "Иссык-Кульская обл."}</option>
                      <option value="Нарын">{lang === "KG" ? "Нарын областы" : "Нарынская область"}</option>
                      <option value="Талас">{lang === "KG" ? "Талас областы" : "Таласская область"}</option>
                      <option value="Баткен">{lang === "KG" ? "Баткен областы" : "Баткенская область"}</option>
                    </select>
                  </div>

                </div>

                {/* Extended range price inputs */}
                <div className="pt-3 border-t border-gray-100 flex flex-wrap md:flex-row items-center gap-3">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{t.priceLabel}</span>
                  <div className="flex items-center gap-2 max-w-xs">
                    <input
                      type="number"
                      value={filterMinPrice}
                      onChange={(e) => setFilterMinPrice(e.target.value)}
                      placeholder={t.minPrice}
                      className="w-24 bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-800"
                    />
                    <span className="text-gray-400 text-xs">—</span>
                    <input
                      type="number"
                      value={filterMaxPrice}
                      onChange={(e) => setFilterMaxPrice(e.target.value)}
                      placeholder={t.maxPrice}
                      className="w-24 bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-800"
                    />
                  </div>

                  {/* Reset Filters */}
                  {(filterType || filterDeal || filterRegion || filterMinPrice || filterMaxPrice || searchQuery) && (
                    <button
                      onClick={() => {
                        setFilterType("");
                        setFilterDeal("");
                        setFilterRegion("");
                        setFilterMinPrice("");
                        setFilterMaxPrice("");
                        setSearchQuery("");
                      }}
                      className="text-xs text-indigo-600 font-bold hover:underline"
                    >
                      {t.clearFilters}
                    </button>
                  )}
                </div>

              </div>

              {/* Listings Grid Cards representation */}
              {filteredListings.length === 0 ? (
                <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-2xl mx-auto">
                    🏠
                  </div>
                  <h3 className="text-lg font-bold text-gray-800">{t.noListingsTitle}</h3>
                  <p className="text-slate-400 text-xs max-w-sm mx-auto">{t.noListingsDesc}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredListings.map((l) => (
                    <motion.div
                      whileHover={{ y: -4 }}
                      key={l.id}
                      className={`bg-white rounded-3xl overflow-hidden shadow-xs transition-all flex flex-col justify-between ${
                        l.isUrgent
                          ? "border-2 border-rose-500 shadow-[0_0_18px_rgba(239,68,68,0.25)] bg-rose-50/10 ring-2 ring-rose-500/10"
                          : "border border-gray-100/80 hover:shadow-md"
                      }`}
                    >
                      {/* Realistic Deterministic Unsplash picture representing Kyrgyzstan real estate */}
                      <div className="relative h-48 bg-slate-100 overflow-hidden">
                        <img 
                          src={getListingImage(l)} 
                          alt={l.title} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/40 pointer-events-none" />
                        
                        {/* Transaction tag */}
                        <div className="absolute top-3 left-3 flex gap-2 z-10">
                          <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-md ${
                            l.dealType === "sale" 
                              ? "bg-rose-500 text-white" 
                              : "bg-emerald-500 text-white"
                          }`}>
                            {l.dealType === "sale" ? (lang === "KG" ? "Сатылат" : "Продажа") : (lang === "KG" ? "Ижара" : "Аренда")}
                          </span>
                          <span className="text-[10px] bg-slate-950/80 backdrop-blur-xs text-slate-200 px-2.5 py-0.5 rounded-md uppercase font-bold">
                            {l.type === "apartment" ? t.apartment : l.type === "house" ? (lang === "KG" ? "Жер үй" : "Дом") : l.type === "land" ? (lang === "KG" ? "Жер аянты" : "Участок") : (lang === "KG" ? "Кеңсе" : "Офис")}
                          </span>
                        </div>

                        {/* Top verified tag */}
                        <div className="absolute top-3 right-3 bg-indigo-600/90 backdrop-blur-xs text-white text-[9px] font-bold px-2.5 py-0.5 rounded-md uppercase flex items-center gap-1 z-10">
                          {t.verifiedTag}
                        </div>

                        {/* Urgent Alert banner in Glowing Red */}
                        {l.isUrgent && (
                          <div className="absolute top-11 right-3 bg-rose-600 text-white text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 z-10 shadow-sm animate-pulse">
                            🔥 {lang === "KG" ? "ШАШЫЛЫШ САТУУ" : "СРОЧНО"}
                          </div>
                        )}

                        {/* Index Indicator on image banner */}
                        <div className="absolute top-11 left-3 bg-black/40 backdrop-blur-3xs text-white/90 text-[8px] font-mono px-1.5 py-0.5 rounded z-10">
                          ID: {l.id}
                        </div>

                        {/* Address banner on bottom */}
                        <div className="absolute bottom-0 inset-x-0 bg-slate-950/60 backdrop-blur-3xs p-2.5 text-left flex items-center gap-1.5 text-[10px] text-slate-200 font-medium z-10">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                          <span className="truncate">{l.city} ш., {l.address}</span>
                        </div>
                      </div>

                      {/* Info body */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        
                        <div className="space-y-2">
                          {/* Price metrics */}
                          <div className="flex items-baseline justify-between">
                            <span className="text-xl font-black text-indigo-950 tracking-tight block">
                              ${l.priceUsd.toLocaleString()}
                            </span>
                            <span className="text-xs font-bold text-emerald-700 font-mono">
                              ~{l.priceKgs.toLocaleString()} {t.currency}
                            </span>
                          </div>

                          <h3 className="text-sm font-bold text-gray-900 tracking-tight leading-snug line-clamp-2 min-h-[40px]">
                            {l.title}
                          </h3>
                        </div>

                        {/* Parameters summary */}
                        <div className="grid grid-cols-3 gap-2 py-2 border-y border-gray-100 text-[11px] text-gray-500 font-medium">
                          <span className="flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <strong>{l.rooms > 0 ? `${l.rooms} ${t.roomsUnit}` : "—"}</strong>
                          </span>
                          <span className="flex items-center gap-1">
                            <Expand className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <strong>{l.area > 0 ? `${l.area} м²` : "—"}</strong>
                          </span>
                          <span className="flex items-center gap-1">
                            <Hash className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <strong className="truncate">{l.plotSize !== "-" ? l.plotSize : "—"}</strong>
                          </span>
                        </div>

                        {/* Real-time Listing stats telemetry (views, chats count, publish date, actual status) */}
                        <div className="py-2.5 px-3 bg-slate-50 rounded-2xl border border-gray-200/50 flex flex-wrap items-center justify-between text-[11px] text-slate-500 font-mono gap-y-1.5 gap-x-2">
                          <span className="flex items-center gap-1" title={lang === "KG" ? "Көрүүлөр саны" : "Количество просмотров"}>
                            <span>👁️</span> <strong>{l.viewsCount || 0}</strong>
                          </span>
                          <span className="flex items-center gap-1" title={lang === "KG" ? "Чалуу убадалары" : "Запросы переговоров"}>
                            <span>🤝</span> <strong>{l.negotiationsCount || 0} чат</strong>
                          </span>
                          <span className="text-[10px] text-slate-400">{l.dateAdded}</span>
                          <span>
                            {l.isActual !== false ? (
                              <span className="bg-emerald-100 text-emerald-800 text-[9px] px-1.5 py-0.5 rounded-md font-sans font-black">
                                ● Актуалдуу
                              </span>
                            ) : (
                              <span className="bg-slate-200 text-slate-600 text-[9px] px-1.5 py-0.5 rounded-md font-sans">
                                Архив
                              </span>
                            )}
                          </span>
                        </div>

                        {/* Seller profile snippet */}
                        <div className="flex items-center justify-between text-xs pt-1">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-gray-600 border border-gray-200">
                              {l.sellerName[0]}
                            </div>
                            <div className="min-w-0">
                              <span className="font-bold text-gray-800 block truncate max-w-[90px]">{l.sellerName}</span>
                              <span className="text-[9px] text-gray-400 font-mono block">ID: {l.sellerId}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {/* Direct Negotiation Button triggers Chat Panel drawer */}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedListingForChat(l);
                              }}
                              className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 rounded-lg text-[11px] font-bold text-indigo-700 transition flex items-center gap-1 shrink-0"
                              title={t.chatBtn}
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>{t.chatBtn}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleViewListing(l)}
                              className="px-2.5 py-1.5 border border-indigo-600 text-indigo-650 bg-indigo-50/10 hover:bg-indigo-50 rounded-lg text-[11px] font-bold transition shrink-0"
                            >
                              {t.detailsBtn}
                            </button>
                          </div>
                        </div>

                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

            </motion.div>
          )}

          {activeTab === "map" && (
            <motion.div
              key="map-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <KyrgyzstanMap
                listings={listings}
                selectedRegion={filterRegion}
                onRegionChange={(reg) => {
                  setFilterRegion(reg);
                  setActiveTab("listings"); // Return directly to listings list representing clicked region
                }}
                onSelectListing={(l) => {
                  setDetailListingModal(l);
                }}
                lang={lang}
              />
            </motion.div>
          )}

          {activeTab === "legal" && (
            <motion.div
              key="legal-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <LegalAdviser lang={lang} />
            </motion.div>
          )}

          {activeTab === "registration" && (
            <motion.div
              key="registration-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <SellerRegistration
                activeUser={currentUser}
                onRegisterSuccess={handleRegisterSuccess}
              />
            </motion.div>
          )}

          {activeTab === "inbox" && currentUser && (
            <motion.div
              key="inbox-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-6"
            >
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-indigo-600" />
                  {t.inboxTitle}
                </h3>
                <p className="text-xs text-gray-400 mt-1">{t.inboxDesc}</p>
              </div>

              {activeInboxes.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center text-xl mx-auto">
                    📬
                  </div>
                  <h4 className="text-sm font-bold text-gray-600">{t.noChatTitle}</h4>
                  <p className="text-xs text-gray-400 max-w-sm mx-auto">{t.noChatDesc}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeInboxes.map((c) => {
                    const isAsSeller = c.sellerId === currentUser.id;
                    const partnerName = isAsSeller ? c.buyerName : `${t.partnerSeller}: ${c.sellerId}`;
                    
                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          const matchingListing = listings.find(lst => lst.id === c.listingId);
                          if (matchingListing) {
                            setSelectedListingForChat(matchingListing);
                          }
                        }}
                        className="p-4 bg-slate-50 hover:bg-indigo-50/40 border border-gray-200/50 hover:border-indigo-200 rounded-2xl cursor-pointer transition flex items-start gap-3.5"
                      >
                        <div className="p-2 bg-white border border-gray-100 text-indigo-600 rounded-xl shrink-0">
                          💬
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="font-extrabold text-indigo-600 uppercase">
                              {isAsSeller ? t.roleSeller : t.roleBuyer}
                            </span>
                            <span className="text-gray-400 font-medium">{c.listingCity}</span>
                          </div>
                          <h4 className="text-xs font-bold text-gray-800 truncate">{partnerName}</h4>
                          <p className="text-[11px] text-gray-500 truncate mt-0.5">{c.listingTitle}</p>
                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-200/50 text-[10px]">
                            <span className="font-extrabold text-slate-900">${c.listingPrice?.toLocaleString()}</span>
                            <span className="text-indigo-650 font-bold block hover:underline">{t.openChat} →</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Dynamic Popups, Modal and Dialog instances */}
      
      {/* 1. Add Listing Modal popup */}
      {isAddModalOpen && (
        <AddListingModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAddListingSuccess={handleAddListingSuccess}
          prefilledSellerId={currentUser ? currentUser.id : ""}
        />
      )}

      {/* 2. Direct instant messaging panel drawer */}
      {selectedListingForChat && (
        <DirectChatPanel
          listing={selectedListingForChat}
          isOpen={!!selectedListingForChat}
          onClose={() => setSelectedListingForChat(null)}
          buyerId={currentUser ? currentUser.id : "buyer-9922"}
          buyerName={currentUser ? currentUser.name : (lang === "KG" ? "Элдик Издөөчү" : "Народный Искатель")}
        />
      )}

      {/* 3. Detailed View Full-screen Modal */}
      {detailListingModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-3xs" onClick={() => setDetailListingModal(null)} />
          <div className="relative bg-white rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
            
            {/* Header image backdrop mapping actual photos */}
            <div className="h-60 bg-slate-900 relative text-white flex flex-col justify-end p-6 overflow-hidden select-none shrink-0">
              {(() => {
                const currentImages = detailListingModal.images && detailListingModal.images.length > 0 
                  ? detailListingModal.images 
                  : [{ 
                      url: getListingImage(detailListingModal), 
                      labelKg: lang === "KG" ? "Жалпы көрүнүшү" : "Общий вид", 
                      labelRu: "Общий вид" 
                    }];
                const activeImg = currentImages[slideIndex] || currentImages[0];
                return (
                  <>
                    <img 
                      src={activeImg.url} 
                      alt={detailListingModal.title} 
                      className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/50 to-transparent pointer-events-none" />
                    
                    {currentImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSlideIndex((prev) => (prev > 0 ? prev - 1 : currentImages.length - 1));
                          }}
                          className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-slate-950/60 hover:bg-slate-950/80 rounded-full text-white transition-all z-10 shadow"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSlideIndex((prev) => (prev < currentImages.length - 1 ? prev + 1 : 0));
                          }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-slate-950/60 hover:bg-slate-950/80 rounded-full text-white transition-all z-10 shadow"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        
                        <div className="absolute top-4 right-14 bg-slate-950/75 text-white text-[9px] font-black px-2.5 py-1 rounded-full z-10 tracking-widest font-mono shadow">
                          {slideIndex + 1} / {currentImages.length}
                        </div>
                      </>
                    )}
                    
                    <span className="absolute bottom-3 left-3 bg-slate-950/80 text-white text-[9px] font-black px-2.5 py-1 rounded-full z-10 tracking-wide shadow flex items-center gap-1">
                      📸 {lang === "KG" ? activeImg.labelKg : activeImg.labelRu}
                    </span>
                  </>
                );
              })()}
              
              <button
                type="button"
                onClick={() => setDetailListingModal(null)}
                className="absolute top-4 right-4 p-1.5 bg-black/40 hover:bg-black/60 rounded-full text-white transition z-10"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="absolute top-4 left-4 z-10">
                <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                  detailListingModal.dealType === "sale" ? "bg-rose-500" : "bg-emerald-500"
                }`}>
                  {detailListingModal.dealType === "sale" ? t.modalSale : t.modalRent}
                </span>
              </div>

              <div className="z-10 mt-auto">
                <span className="text-[10px] font-mono tracking-widest text-indigo-300 block">{t.modalCode}: {detailListingModal.id}</span>
                <h3 className="text-sm font-extrabold tracking-tight mt-0.5 leading-snug">{detailListingModal.title}</h3>
              </div>
            </div>

            {/* Scrollable details Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs text-gray-600 leading-relaxed max-h-[50vh]">
              
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <span className="text-[9px] text-gray-400 block uppercase font-medium">{t.modalPrice}</span>
                  <span className="text-xl font-black text-indigo-950">${detailListingModal.priceUsd.toLocaleString()}</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-gray-400 block uppercase font-medium">{t.modalKgs}</span>
                  <span className="text-sm font-extrabold text-emerald-700">~{detailListingModal.priceKgs.toLocaleString()} KGS</span>
                </div>
              </div>

              {/* Geographic labels */}
              <div className="grid grid-cols-2 gap-4 pb-2 border-b border-gray-100">
                <div>
                  <span className="text-[9px] text-gray-400 block font-medium uppercase">{t.modalRegion}</span>
                  <span className="font-bold text-gray-800">{detailListingModal.region} {lang === "KG" ? "областы" : "область"}</span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 block font-medium uppercase">{t.modalCity}</span>
                  <span className="font-bold text-gray-800">{detailListingModal.city}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="text-[9px] text-gray-400 block">{t.modalRooms}</span>
                  <span className="font-extrabold text-gray-800 mt-0.5 block">{detailListingModal.rooms > 0 ? `${detailListingModal.rooms} ${t.roomsUnit}` : "—"}</span>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="text-[9px] text-gray-400 block">{t.modalArea}</span>
                  <span className="font-extrabold text-gray-800 mt-0.5 block">{detailListingModal.area > 0 ? `${detailListingModal.area} м²` : "—"}</span>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="text-[9px] text-gray-400 block">{t.modalPlot}</span>
                  <span className="font-extrabold text-indigo-900 mt-0.5 block truncate">{detailListingModal.plotSize}</span>
                </div>
              </div>

              {/* Heating & Gas status */}
              <div className="grid grid-cols-2 gap-3 pt-0.5">
                <div className="p-3 bg-red-50/50 border border-red-100/70 rounded-xl flex items-center gap-2">
                  <span className="text-sm">🔥</span>
                  <div>
                    <span className="text-[8px] text-slate-400 block uppercase font-bold tracking-tight">{lang === "KG" ? "Магистралдык газ" : "Магистральный газ"}</span>
                    <span className="font-black text-slate-800 text-[10px]">
                      {detailListingModal.hasGas !== false 
                        ? (lang === "KG" ? "Түтүгү бар" : "Есть газ") 
                        : (lang === "KG" ? "Жок (Электр)" : "Нет газа (Электр)")}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-amber-50/50 border border-amber-100/70 rounded-xl flex items-center gap-2">
                  <span className="text-sm">🌡️</span>
                  <div>
                    <span className="text-[8px] text-slate-400 block uppercase font-bold tracking-tight">{lang === "KG" ? "Жылытуу тутуму" : "Жылуулук / Отопление"}</span>
                    <span className="font-black text-slate-800 text-[10px] block truncate">
                      {lang === "KG" 
                        ? (detailListingModal.heatingType || "Борбордук жылытуу") 
                        : (detailListingModal.heatingTypeRu || "Центральное отопление")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bulleted Advantages list */}
              <div className="p-4 bg-slate-50/65 border border-slate-150/70 rounded-2xl space-y-1.5">
                <span className="text-[9px] font-black tracking-wider text-slate-400 uppercase block">
                  ✨ {lang === "KG" ? "Кыймылсыз мүлктүн негизги шарттары" : "Преимущества и условия объекта"}
                </span>
                <ul className="space-y-1 text-[10px] text-slate-700 font-semibold leading-relaxed">
                  {(() => {
                    const advArr = lang === "KG" ? detailListingModal.advantages : detailListingModal.advantagesRu;
                    const items = advArr && advArr.length > 0 
                      ? advArr 
                      : (lang === "KG" 
                          ? ["Кызыл китеби колунда, даяр", "Бардык коммуналдык шарттары менен"] 
                          : ["Документы готовы к оформлению", "Все коммунальные услуги подключены"]);
                    return items.map((item, id) => (
                      <li key={id} className="flex items-start gap-1.5">
                        <span className="text-emerald-600 shrink-0 select-none font-black text-xs">✓</span>
                        <span>{item}</span>
                      </li>
                    ));
                  })()}
                </ul>
              </div>

              {/* AI Appraisal Card */}
              {detailListingModal.aiAssessment && (
                <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white rounded-2xl p-4 border border-indigo-500/20 shadow-lg relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[9px] font-black tracking-widest text-indigo-300 uppercase">
                        🤖 AI АВТОМАТТЫК БААЛОО ТУТУМУ
                      </span>
                    </div>
                    <span className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[8px] font-black tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1">
                      ✦ VERIFIED
                    </span>
                  </div>

                  <div className="grid grid-cols-[auto_1fr] gap-3 items-center">
                    <div className="relative flex items-center justify-center w-14 h-14 bg-indigo-900/60 border border-indigo-400/20 rounded-xl shadow-inner shrink-0 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <span className="text-base font-black text-white leading-none">
                          {detailListingModal.aiAssessment.score}%
                        </span>
                        <span className="text-[6px] text-indigo-300 font-bold uppercase tracking-wider mt-0.5">
                          ЛИКВИДДҮҮЛҮК
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[8px] font-extrabold tracking-wide uppercase px-1.5 py-0.5 rounded ${
                          detailListingModal.aiAssessment.status === "bargain" 
                            ? "bg-emerald-500 text-white" 
                            : detailListingModal.aiAssessment.status === "fair"
                            ? "bg-blue-500 text-white"
                            : "bg-amber-500 text-slate-950"
                        }`}>
                          {detailListingModal.aiAssessment.status === "bargain" 
                            ? (lang === "KG" ? "🔥 ШАШЫЛЫШ СУПЕР БАА" : "🔥 СУПЕР ЦЕНА")
                            : detailListingModal.aiAssessment.status === "fair"
                            ? (lang === "KG" ? "⚖️ ОРТО СУНУШ Базар баасы" : "⚖️ СРЕДНЯЯ ЦЕНА")
                            : (lang === "KG" ? "💎 ПРЕМИАЛДЫК ОБЪЕКТ" : "💎 ПРЕМИАЛЬНЫЙ ОБЪЕКТ")}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-200 leading-normal font-medium">
                        {lang === "KG" ? detailListingModal.aiAssessment.rationaleKg : detailListingModal.aiAssessment.rationaleRu}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Comfort Scores & Indicators */}
              {detailListingModal.comfortScores && (
                <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black tracking-wider text-slate-500 uppercase block">
                      📊 ИНФРАСТРУКТУРА ЖАНА ЖАЙЛУУЛУК КӨРСӨТКҮЧТӨРҮ
                    </span>
                    <span className="text-[8px] font-bold text-slate-400">Standard Score</span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[9px] font-bold text-slate-700">
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px]">
                        <span>🚶‍♂️ {lang === "KG" ? "Жөө басуу индекси" : "Пешая доступность"}</span>
                        <span className="text-indigo-600 font-extrabold">{detailListingModal.comfortScores.walkability}/100</span>
                      </div>
                      <div className="h-1 w-full bg-slate-200/70 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${detailListingModal.comfortScores.walkability}%` }} />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px]">
                        <span>🌲 {lang === "KG" ? "Экология & Шамал согуусу" : "Экология и Воздух"}</span>
                        <span className="text-emerald-600 font-extrabold">{detailListingModal.comfortScores.ecology}/100</span>
                      </div>
                      <div className="h-1 w-full bg-slate-200/70 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${detailListingModal.comfortScores.ecology}%` }} />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px]">
                        <span>🛡️ {lang === "KG" ? "Коопсуздук деңгээли" : "Безопасность"}</span>
                        <span className="text-teal-600 font-extrabold">{detailListingModal.comfortScores.safety}/100</span>
                      </div>
                      <div className="h-1 w-full bg-slate-200/70 rounded-full overflow-hidden">
                        <div className="h-full bg-teal-500 rounded-full" style={{ width: `${detailListingModal.comfortScores.safety}%` }} />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px]">
                        <span>⚡ {lang === "KG" ? "Коммуникация шарттары" : "Инфраструктура"}</span>
                        <span className="text-amber-600 font-extrabold">{detailListingModal.comfortScores.infrastructure}/100</span>
                      </div>
                      <div className="h-1 w-full bg-slate-200/70 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: `${detailListingModal.comfortScores.infrastructure}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Advanced Interactive Landmarks Walking Proximity Simulator */}
              {detailListingModal.landmarks && detailListingModal.landmarks.length > 0 && (
                <div className="p-4 bg-indigo-50/20 border border-indigo-100/40 rounded-2xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black tracking-wider text-indigo-600 uppercase block">
                      🧭 МҮЛККӨ ЖАКЫНКЫ КООМДУК ЖАЙЛАРГА ЧЕЙИН КАРТА/УБАКЫТ
                    </span>
                    <span className="text-[7px] bg-indigo-100 text-indigo-800 font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                      АКТИВДҮҮ СИМУЛЯТОР
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-500 leading-normal font-semibold">
                    {lang === "KG" 
                      ? "Жакынкы белгилүү жерлерди тандап, пошаговый багыт курууну жана убакытты симуляциялаңыз:" 
                      : "Выберите необходимый ориентир для симуляции реального маршрута и прокладки пути:"}
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    {detailListingModal.landmarks.map((landmark, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedWalkLandmark(landmark);
                          setIsSimulatingWalk(true);
                          setWalkProgress(0);
                        }}
                        className={`p-2.5 text-left rounded-xl border transition-all duration-300 relative overflow-hidden group ${
                          selectedWalkLandmark?.nameKg === landmark.nameKg 
                            ? "bg-indigo-600 border-indigo-600 text-white shadow" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="text-[9px] font-black leading-tight truncate pr-2">
                          {lang === "KG" ? landmark.nameKg : landmark.nameRu}
                        </div>
                        <div className={`text-[10px] font-black tracking-tight mt-1 flex items-center gap-1 ${
                          selectedWalkLandmark?.nameKg === landmark.nameKg ? "text-indigo-200" : "text-indigo-600"
                        }`}>
                          <span>{landmark.type === "walking" ? "🚶‍♂️" : "🚗"}</span>
                          <span>{landmark.minutes} {lang === "KG" ? "минут" : "минут"}</span>
                          <span className="text-[7px] opacity-75 font-semibold">
                            ({landmark.type === "walking" ? (lang === "KG" ? "жөө" : "пешком") : (lang === "KG" ? "авто" : "на авто")})
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Simulator path & checklist */}
                  {selectedWalkLandmark && (
                    <div className="p-3 bg-white border border-indigo-100 rounded-xl space-y-2 mt-1.5 shadow-sm transition-all animate-fade-in text-[10px] text-slate-700">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                        <div className="flex items-center gap-1">
                          <span className="text-xs">🗺️</span>
                          <span className="text-[8px] font-black uppercase text-indigo-700">
                            {lang === "KG" ? "АКТИВДҮҮ КАТТАМ КУРУУ КЫЗМАТЫ" : "АКТИВНАЯ СЛУЖБА ПОСТРОЕНИЯ ПУТИ"}
                          </span>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => { setSelectedWalkLandmark(null); setIsSimulatingWalk(false); }}
                          className="text-slate-400 hover:text-slate-600 text-[8px] font-black uppercase"
                        >
                          ✕ {lang === "KG" ? "жабуу" : "закрыть"}
                        </button>
                      </div>

                      <div className="space-y-2 text-[9px] font-semibold text-slate-600">
                        <div className="flex justify-between items-center">
                          <span>{lang === "KG" ? "Учурдагы жайгашуусунан коомдук чекитке чейин:" : "Маршрут от объекта:"}</span>
                          <span className="font-extrabold text-indigo-600">
                            {walkProgress < 100 
                              ? (lang === "KG" ? `Кадамдап багыт алууда... ${walkProgress}%` : `В движении... ${walkProgress}%`) 
                              : (lang === "KG" ? "Ориентирге жетти! 🎯" : "Прибыли к цели! 🎯")}
                          </span>
                        </div>

                        {/* Interactive dynamic progress visual */}
                        <div className="h-1.5 w-full bg-slate-100 rounded-full relative overflow-hidden border border-slate-200/50">
                          <div 
                            className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                            style={{ width: `${walkProgress}%` }}
                          />
                          <div 
                            className="absolute -top-0.5 h-2.5 w-2.5 bg-indigo-600 rounded-full border border-white shadow transition-all duration-300"
                            style={{ left: `calc(${walkProgress}% - 5px)` }}
                          />
                        </div>

                        {/* Navigation Guide Directions */}
                        <div className="bg-slate-50/70 p-2 rounded-lg border border-slate-100 space-y-1 font-semibold text-[9px] leading-relaxed text-slate-600">
                          <div className="flex items-center justify-between text-[8px] uppercase tracking-wider text-slate-400 font-bold">
                            <span>{lang === "KG" ? "Пошаговый кадамдар" : "Пошаговый гид"}</span>
                            <span>{lang === "KG" ? "Калыбы" : "Статус"}</span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-black text-slate-800">
                                🏠 {detailListingModal.address}
                              </span>
                              <span className="text-emerald-600 font-bold text-[8px]">START</span>
                            </div>

                            {walkProgress > 30 && (
                              <div className="flex items-center justify-between text-slate-600 transition-all">
                                <span>↪️ {lang === "KG" ? "Оптималдуу түз асфальт жол менен багыт алуу" : "Прямое движение по асфальтированному тротуару"}</span>
                                <span className="text-indigo-600 font-bold text-[8px]">ACTIVE</span>
                              </div>
                            )}

                            {walkProgress > 70 && (
                              <div className="flex items-center justify-between text-slate-600 transition-all">
                                <span>🚦 {lang === "KG" ? "Коопсуз жөө берилген өтмөктөн өтүү" : "Поворот через регулируемый пешеходный переход"}</span>
                                <span className="text-indigo-600 font-bold text-[8px]">ACTIVE</span>
                              </div>
                            )}

                            <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-1 mt-1 font-black text-slate-800">
                              <span>
                                🎯 {lang === "KG" ? selectedWalkLandmark.nameKg : selectedWalkLandmark.nameRu}
                              </span>
                              <span className={walkProgress >= 100 ? "text-emerald-600 font-black" : "text-slate-400 font-bold"}>
                                {walkProgress >= 100 ? "ARRIVED" : "WAITING"}
                              </span>
                            </div>
                          </div>

                          {/* Computed travel estimates */}
                          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-center text-slate-400 font-black uppercase text-[8px]">
                            <div className="bg-white p-1 rounded border border-slate-100">
                              <span>Дистанция</span>
                              <span className="block font-black text-slate-700 text-[10px] normal-case mt-0.5">
                                ~{(selectedWalkLandmark.minutes * 80).toLocaleString()} метр
                              </span>
                            </div>
                            <div className="bg-white p-1 rounded border border-slate-100">
                              <span>Калория сарптоосу</span>
                              <span className="block font-black text-emerald-700 text-[10px] mt-0.5">
                                ~{(selectedWalkLandmark.minutes * 4.4).toFixed(1)} ккал
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-center pt-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setIsSimulatingWalk(true);
                              setWalkProgress(0);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-wider"
                          >
                            🔄 {lang === "KG" ? "Жолду кайра баштап симуляциялоо" : "Перезапустить анимацию пути"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Description */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-gray-800 uppercase tracking-widest text-[9px] block">{t.modalDescTitle}</h4>
                <p className="whitespace-pre-line text-gray-650 font-medium text-[11px] leading-relaxed p-3.5 bg-slate-50/70 rounded-xl border border-slate-100">
                  {detailListingModal.description}
                </p>
              </div>

              {/* Real-time Telemetry Stats block in detailed view */}
              <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-2xl space-y-3">
                <span className="text-[10px] text-slate-400 uppercase font-black block tracking-wider">Кулактандыруунун телеметриясы</span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center text-xs">
                  <div className="p-2 bg-white rounded-xl border border-slate-100/80">
                    <span className="text-[8px] text-slate-400 block uppercase">Көрүүчүлөр</span>
                    <span className="font-black text-rose-600 text-sm">👁️ {detailListingModal.viewsCount || 0}</span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-slate-100/80">
                    <span className="text-[8px] text-slate-400 block uppercase">Чаттар</span>
                    <span className="font-black text-indigo-600 text-sm">🤝 {detailListingModal.negotiationsCount || 0}</span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-slate-100/80 font-medium">
                    <span className="text-[8px] text-slate-400 block uppercase font-medium">Жарыяланган</span>
                    <span className="text-[10px] font-bold text-slate-800 mt-0.5 block">{detailListingModal.dateAdded}</span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-slate-100/80 flex flex-col items-center justify-center">
                    <span className="text-[8px] text-slate-400 block uppercase mb-0.5 font-medium text-[8px]">Статусу</span>
                    {detailListingModal.isActual !== false ? (
                      <span className="bg-emerald-100 text-emerald-800 font-extrabold text-[9px] px-1.5 py-0.5 rounded-md">Актуалдуу</span>
                    ) : (
                      <span className="bg-amber-100 text-amber-800 font-extrabold text-[9px] px-1.5 py-0.5 rounded-md">Архив</span>
                    )}
                  </div>
                </div>

                {/* Toggle actual button */}
                <div className="flex items-center justify-between pt-1 border-t border-slate-150">
                  <span className="text-[10px] text-slate-500 font-medium">Кулактандыруунун статусун которуу:</span>
                  <button
                    type="button"
                    onClick={() => handleToggleActual(detailListingModal.id)}
                    className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 text-white font-extrabold rounded-lg text-[10px] transition-all"
                  >
                    {detailListingModal.isActual !== false ? "🔴 Архив кылуу" : "🟢 Актуалдуу кылуу"}
                  </button>
                </div>
              </div>

              {/* Legal Warning */}
              <div className="p-3 bg-amber-50 border border-amber-100 text-[10px] text-amber-700 rounded-xl flex gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  {t.modalWarning} <strong className="font-mono">({detailListingModal.sellerId})</strong>
                </span>
              </div>

              {/* Seller metadata contact */}
              <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center justify-between mt-4">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider block">{t.modalOwner}</span>
                  <span className="text-sm font-extrabold text-slate-100 mt-0.5 block">{detailListingModal.sellerName}</span>
                  <span className="text-[10px] text-indigo-400 font-mono tracking-widest block">ID: {detailListingModal.sellerId}</span>
                </div>
                <div className="flex flex-col gap-1.5 text-right pl-3">
                  <a
                    href={`tel:${detailListingModal.sellerPhone}`}
                    className="px-3.5 py-1.5 bg-white text-slate-900 font-black rounded-lg hover:bg-slate-100 text-[10px] transition flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0 text-slate-800" />
                    {t.modalCall}: {detailListingModal.sellerPhone}
                  </a>
                  <a
                    href={detailListingModal.sellerWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg text-[10px] transition flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-300" />
                    WhatsApp
                  </a>
                </div>
              </div>

            </div>

            {/* Footer triggers Direct Chat Panel drawer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-gray-100 flex items-center justify-between shrink-0">
              <span className="text-[10px] text-gray-400 font-semibold">{t.modalAddedOn}: {detailListingModal.dateAdded}</span>
              <button
                type="button"
                onClick={() => {
                  setDetailListingModal(null);
                  setSelectedListingForChat(detailListingModal);
                }}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.modalChatWithSeller}</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Elegant Humid Footer branding */}
      <footer className="bg-slate-900 text-white/50 border-t border-indigo-950 py-8 shrink-0">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <div className="flex items-center justify-center md:justify-start gap-1.5 text-white font-black text-xs tracking-wider uppercase mb-1">
              <span>●</span> {lang === "KG" ? "КЫРГЫЗСТАН КЫЙМЫЛСЫЗ МҮЛК САНАРИП ПОРТАЛЫ" : "ЦИФРОВОЙ ПОРТАЛ НЕДВИЖИМОСТИ КЫРГЫЗСТАНА"}
            </div>
            <p className="text-[10px] max-w-md">
              {t.footerText} © 2026
            </p>
          </div>
          <div className="text-[10px] flex justify-center md:justify-end gap-3 font-semibold uppercase tracking-widest text-[#5d6bb3]">
            <span>{t.footerNotary}</span>
            <span>{t.footerGos}</span>
            <span>{t.footerDirect}</span>
            <span>{t.footerMemberCode}</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
