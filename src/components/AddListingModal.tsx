import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, Building2, Landmark, Sliders, DollarSign, Phone, Check, ShieldAlert, Loader2,
  Camera, Trash2, Plus, Image as ImageIcon, Link as LinkIcon, Sparkles, AlertCircle
} from "lucide-react";
import { Listing, ListingImage } from "../types";

const TEMPLATE_IMAGES: Record<string, { url: string; labelKg: string; labelRu: string }[]> = {
  apartment: [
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
      labelKg: "Жайлуу Уктоочу бөлмө",
      labelRu: "Уютная Спальная комната"
    },
    {
      url: "https://images.unsplash.com/photo-1552321554-5fecd8c78500?auto=format&fit=crop&w=800&q=80",
      labelKg: "Душ / Санузел",
      labelRu: "Душевая комната и санузел"
    },
    {
      url: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80",
      labelKg: "Балкон",
      labelRu: "Остекленный утепленный Балкон"
    }
  ],
  house: [
    {
      url: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80",
      labelKg: "Кенен Жашыл Короосу",
      labelRu: "Просторный Зеленый Огород и Двор"
    },
    {
      url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
      labelKg: "Уктоочу жана конок бөлмөсү",
      labelRu: "Уютные Комнаты дома и убранство"
    },
    {
      url: "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=800&q=80",
      labelKg: "Короонун жалпы көрүнүшү",
      labelRu: "Вид на внутренний двор и очоккана"
    },
    {
      url: "https://images.unsplash.com/photo-1556912173-3bb406ef7e77?auto=format&fit=crop&w=800&q=80",
      labelKg: "Заманбап кең ашкана",
      labelRu: "Просторная светлая кухня дома"
    }
  ],
  land: [
    {
      url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
      labelKg: "Жер тилкесинин көрүнүшү",
      labelRu: "Общий вид земельного участка"
    },
    {
      url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
      labelKg: "Айланасындагы кооз жаратылыш",
      labelRu: "Ограничение и границы участка"
    }
  ],
  commercial: [
    {
      url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
      labelKg: "Коммерциялык имарат / Соода залы",
      labelRu: "Коммерческое здание / Торговый зал"
    },
    {
      url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
      labelKg: "Кеңсе иш бөлмөсү",
      labelRu: "Современный рабочий кабинет"
    }
  ]
};

interface AddListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddListingSuccess: (newListing: Listing) => void;
  prefilledSellerId?: string;
}

export default function AddListingModal({
  isOpen,
  onClose,
  onAddListingSuccess,
  prefilledSellerId = ""
}: AddListingModalProps) {
  const [sellerId, setSellerId] = useState(prefilledSellerId);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<Listing["type"]>("house");
  const [dealType, setDealType] = useState<Listing["dealType"]>("sale");
  const [priceUsd, setPriceUsd] = useState("");
  const [city, setCity] = useState("Бишкек");
  const [region, setRegion] = useState<Listing["region"]>("Чүй");
  const [address, setAddress] = useState("");
  const [rooms, setRooms] = useState("");
  const [area, setArea] = useState("");
  const [plotSize, setPlotSize] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);
  
  const [sellerName, setSellerName] = useState("");
  const [sellerPhone, setSellerPhone] = useState("");
  
  const [images, setImages] = useState<ListingImage[]>([]);
  const [customUrl, setCustomUrl] = useState("");
  const [customLabel, setCustomLabel] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileSelection = (files: FileList) => {
    Array.from(files).forEach((file, index) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          const newImg: ListingImage = {
            url: reader.result,
            labelKg: `Сүрөт #${index + 1} (${file.name.slice(0, 15)})`,
            labelRu: `Фото #${index + 1} (${file.name.slice(0, 15)})`
          };
          setImages(prev => [...prev, newImg]);
        }
      };
      reader.readAsDataURL(file);
    });
  };
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState("");

  // Convert USD dynamically inside the form for visual guide
  const convertedKgs = Math.round((Number(priceUsd) || 0) * 89);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");

    if (!sellerId.trim()) {
      setErrorText("Кулактандыруу жайгаштыруу үчүн Сиздин жеке Каттоо ID номериңиз керек! Төмөндөн ID каттап алыңыз.");
      return;
    }

    if (!title.trim() || !description.trim() || !priceUsd || !address.trim() || !sellerName.trim() || !sellerPhone.trim()) {
      setErrorText("Сураныч, бардык негизги талааларды толук толтуруңуз.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          type,
          dealType,
          priceUsd: Number(priceUsd),
          city,
          region,
          address: address.trim(),
          rooms: Number(rooms) || 0,
          area: Number(area) || 0,
          plotSize: plotSize.trim() || "-",
          sellerId: sellerId.trim(),
          sellerName: sellerName.trim(),
          sellerPhone: sellerPhone.trim(),
          isUrgent,
          coordinates: { lat: 42.8746, lng: 74.5698 }, // Default central Bishkek
          images
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Жүктөөдө ката пайда болду. Жеке ID номериңизди кайра текшерип аракет кылыңыз.");
      }

      if (data.success && data.listing) {
        onAddListingSuccess(data.listing);
        // Reset state
        setTitle("");
        setDescription("");
        setPriceUsd("");
        setAddress("");
        setRooms("");
        setArea("");
        setPlotSize("");
        setSellerName("");
        setSellerPhone("");
        setImages([]);
        setCustomUrl("");
        setCustomLabel("");
        onClose();
      } else {
        setErrorText(data.error || "Накталай кулактандыруу кошууда белгисиз ката.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Транзакция катасы же жеке ID катталган эмес! ID карта алуу үчүн 'Жеке ID каттоо' барагына өтүңүз.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      
      {/* Visual Backdrop with blur */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-white rounded-3xl overflow-hidden shadow-2xl max-w-2xl w-full z-10 border border-slate-100 flex flex-col h-[90vh]"
      >
        
        {/* Header visual */}
        <div className="px-6 py-4.5 bg-slate-900 text-white flex items-center justify-between border-b border-indigo-950">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold tracking-wide uppercase">Жаңы кыймылсыз мүлк жарнамасын кошуу</h3>
              <p className="text-[10px] text-slate-400">Кулактандыруу кошуу үчүн жеке ID номери талап кылынат</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {errorText && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-xs text-rose-700 rounded-xl flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorText}</span>
            </div>
          )}

          {/* Core Authorizing Agent Verification Code */}
          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-indigo-200 text-indigo-800 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">ID</span>
              <div className="flex-1">
                <h4 className="text-xs font-bold text-indigo-900">Каттоо коопсуздугу үчүн жеке ID киргизиңиз *</h4>
                <p className="text-[10px] text-indigo-600 mt-0.5 leading-relaxed">
                  Кулактандырууларды жайгаштыруу үчүн КР мүлк верификациясы бүткөн болушу зарыл. ID жок болсо, тиркемеден верификациядан өтүп алыңыз.
                </p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-3">
              <input
                type="text"
                required
                value={sellerId}
                onChange={(e) => setSellerId(e.target.value)}
                placeholder="Мисалы: KG-492819"
                className="flex-1 bg-white border border-indigo-200 rounded-xl px-4 py-2.5 text-xs text-indigo-900 font-mono font-bold tracking-wider focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Transaction Type Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Жарнак түрү (Бүтүм)</label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-50 border border-gray-200 rounded-xl">
                <button
                  type="button"
                  onClick={() => setDealType("sale")}
                  className={`py-1.5 rounded-lg text-xs font-bold transition ${
                    dealType === "sale"
                      ? "bg-indigo-600 text-white"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  Сатуу
                </button>
                <button
                  type="button"
                  onClick={() => setDealType("rent")}
                  className={`py-1.5 rounded-lg text-xs font-bold transition ${
                    dealType === "rent"
                      ? "bg-indigo-600 text-white"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  Ижарага берүү
                </button>
              </div>
            </div>

            {/* Property Style selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Мүлк категориясы</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as Listing["type"])}
                className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800 focus:outline-none"
              >
                <option value="apartment">Батир (Квартира)</option>
                <option value="house">Жер үй (План үй, коттедж)</option>
                <option value="land">Жер тилкеси (Участок)</option>
                <option value="commercial">Коммерциялык (Кеңсе, склад)</option>
              </select>
            </div>

          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">Кыскача темасы (Аталышы) *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Мисалы: 3 бөлмөлүү батир сатылат, сонун ремонт менен"
              className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800"
            />
          </div>

          {/* Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Баасы (АКШ Доллары менен / USD) *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <input
                  type="number"
                  required
                  value={priceUsd}
                  onChange={(e) => setPriceUsd(e.target.value)}
                  placeholder="Мисалы: 45000"
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-bold text-gray-800"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400">Автоматтык сом менен баасы (1 USD = 89 KGS)</label>
              <div className="w-full bg-slate-100 rounded-xl px-4 py-2.5 text-xs font-extrabold text-emerald-800">
                {convertedKgs.toLocaleString()} Сом (KGS)
              </div>
            </div>
          </div>

          {/* Location details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Область</label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as Listing["region"])}
                className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800 focus:outline-none"
              >
                <option value="Чүй">Чүй</option>
                <option value="Ош">Ош</option>
                <option value="Жалал-Абад">Жалал-Абад</option>
                <option value="Ысык-Көл">Ысык-Көл</option>
                <option value="Нарын">Нарын</option>
                <option value="Талас">Талас</option>
                <option value="Баткен">Баткен</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Шаар / Район *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Мисалы: Каракол"
                className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800"
              />
            </div>
          </div>

          {/* Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">Көчөсү жана дареги *</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Мисалы: Фрунзе көчөсү, 42-үй"
              className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800"
            />
          </div>

          {/* Quantitative details */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Бөлмө саны</label>
              <input
                type="number"
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                placeholder="Мисалы: 3"
                className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Жалпы аянты (м²)</label>
              <input
                type="number"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Мисалы: 75"
                className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Жер аянты (сотых)</label>
              <input
                type="text"
                value={plotSize}
                onChange={(e) => setPlotSize(e.target.value)}
                placeholder="Мисалы: 5 сотых"
                className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800"
              />
            </div>
          </div>

          {/* 📸 Сүрөттөрдү жүктөө (Multiple Photos Gallery with Real & Template support) */}
          <div className="space-y-4 p-5 bg-slate-50 border border-slate-200/80 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-4.5 h-4.5 text-indigo-600 animate-pulse" />
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  Кыймылсыз мүлктүн сүрөттөрү *
                </span>
              </div>
              <div className="flex items-center gap-1 bg-indigo-50 px-2.5 py-0.5 rounded-full text-[9px] font-black text-indigo-700 animate-fade-in">
                <Sparkles className="w-3 h-3 text-indigo-500" />
                <span>ЖҮКТӨЛДҮ: {images.length}</span>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 leading-normal font-semibold">
              Үй же батирдин сырткы, ички көрүнүшүн, бөлмөлөрүн көрсөткөн бир нече сүрөт кошуңуз. Каалаган сүрөт файлын тандасаңыз же даяр супер шаблондорду бассаңыз болот.
            </p>

            {/* Drag and Drop with Standard Input file loader */}
            <div 
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  handleFileSelection(e.dataTransfer.files);
                }
              }}
              onClick={() => document.getElementById("file-uploader-input")?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 select-none ${
                isDragOver ? "border-indigo-600 bg-indigo-50/50" : "border-slate-300 hover:border-slate-400 bg-white"
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition">
                <Camera className="w-5 h-5" />
              </div>
              <div className="text-[11px] font-black text-slate-700">
                Сүрөттөрдү тандаңыз же бул жерге сүйрөп таштаңыз
              </div>
              <div className="text-[9px] text-slate-400">
                PNG, JPG, WEBP форматтары (Бир эле учурда бир нече сүрөт)
              </div>
              <input
                id="file-uploader-input"
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleFileSelection(e.target.files);
                  }
                }}
              />
            </div>

            {/* Template Images recommendation depending on property category */}
            <div className="space-y-1.5 pt-0.5">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1 select-none">
                💎 ДАЯР ЖАРНАМЕДИК СУПЕР СҮРӨТТӨР (Интерьер жана Дизайн):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(TEMPLATE_IMAGES[type] || TEMPLATE_IMAGES["apartment"]).map((tpl, i) => {
                  const isAdded = images.some(img => img.url === tpl.url);
                  return (
                    <button
                      type="button"
                      key={i}
                      onClick={() => {
                        if (isAdded) {
                          setImages(prev => prev.filter(img => img.url !== tpl.url));
                        } else {
                          setImages(prev => [...prev, { url: tpl.url, labelKg: tpl.labelKg, labelRu: tpl.labelRu }]);
                        }
                      }}
                      className={`group relative rounded-lg overflow-hidden border aspect-video text-left transition-all ${
                        isAdded ? "border-indigo-600 ring-2 ring-indigo-500/50" : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <img 
                        src={tpl.url} 
                        alt="Template preview" 
                        className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-slate-950/70 p-1.5 text-white select-none pointer-events-none">
                        <p className="text-[8px] font-bold truncate">{tpl.labelKg}</p>
                      </div>
                      <div className="absolute top-1 right-1">
                        {isAdded ? (
                          <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[9px] font-black shadow border border-white">
                            ✓
                          </span>
                        ) : (
                          <span className="w-4 h-4 rounded-full bg-slate-950/60 group-hover:bg-indigo-600 text-white flex items-center justify-center text-[10px] font-black shadow transition">
                            +
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Paste direct image link */}
            <div className="pt-2 border-t border-slate-200/60">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">
                🌐 ИНТЕРНЕТТЕН ТҮЗ ШИЛТЕМЕ (URL) АРКЫЛУУ КОШУУ:
              </span>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                    <LinkIcon className="w-3 h-3" />
                  </div>
                  <input
                    type="url"
                    placeholder="Мисалы: https://unsplash.com/your-image.jpg"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 text-[10px] font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Аталышы (Мисалы: Зал)"
                    value={customLabel}
                    onChange={(e) => setCustomLabel(e.target.value)}
                    className="flex-1 sm:w-28 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customUrl.trim()) return;
                      const label = customLabel.trim() || `Кошумча сүрөт ${images.length + 1}`;
                      setImages(prev => [...prev, { url: customUrl.trim(), labelKg: label, labelRu: label }]);
                      setCustomUrl("");
                      setCustomLabel("");
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1 transition shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Кошуу
                  </button>
                </div>
              </div>
            </div>

            {/* Selected List Thumbnails with interactive title labelling */}
            {images.length > 0 && (
              <div className="pt-2 border-t border-slate-200/60 space-y-2">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                  📋 КӨРҮҮ ЖАНА АТАЛЫШЫН ЖАЗУУ (Сүрөттөрдүн багытын белгилеңиз):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {images.map((img, index) => (
                    <div key={index} className="flex gap-2.5 p-2 bg-white border border-slate-200 rounded-xl relative group">
                      <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-slate-100 bg-slate-50 flex items-center justify-center">
                        <img 
                          src={img.url} 
                          alt={`Slide ${index}`} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between text-[8px] font-black tracking-widest text-slate-400">
                          <span>СҮРӨТ #{index + 1}</span>
                          <span>{img.url.startsWith("data:") ? "КАМЕРА / ФАЙЛ" : "ПРЕМИУМ ШИЛТЕМЕ"}</span>
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="Сырты, Бөлмө, Зал, Ашкана..."
                          value={img.labelKg}
                          onChange={(e) => {
                            const val = e.target.value;
                            setImages(prev => prev.map((item, id) => id === index ? { ...item, labelKg: val, labelRu: val } : item));
                          }}
                          className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded px-2 py-1 text-[9px] font-bold text-slate-700 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setImages(prev => prev.filter((_, id) => id !== index))}
                        className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition right-1 top-1 text-slate-400"
                        title="Өчүрүү"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Urgent sale category opt-in with striking visual container */}
          <div className="p-4.5 bg-rose-50/55 border border-rose-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-black text-rose-700 flex items-center gap-1.5 uppercase tracking-wide">
                <span>🚨</span> Шашылыш Сатуу (Шашылыш / Срочно)
              </h4>
              <p className="text-[10px] text-rose-600/85 font-medium leading-relaxed max-w-md">
                Бул кулактандырууга базанын тизмесинде өзгөчө улуттук кызыл түс, от жалындаган анимациялык эффекттер жана эң жогорку позиция берилет. 
                <span className="font-bold underline ml-1">Акысы: 1300 сом</span>.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-rose-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
            </label>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">Толук мүнөздөмөсү (Түшүндүрмө) *</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Саткан же ижара берген үйүңүздүн шартын, ремонтту, кызыл китебинин бар-жогун кенен жазыңыз..."
              className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800 focus:outline-none"
            />
          </div>

          {/* Seller Metadata */}
          <div className="bg-slate-50 p-4.5 rounded-2xl border border-gray-200/60 pb-3 block">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-3">Байланыш маалыматтары</span>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700">Аты-жөнүңүз *</label>
                <input
                  type="text"
                  required
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  placeholder="Мисалы: Улан Садыбеков"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700">Телефон номери *</label>
                <input
                  type="text"
                  required
                  value={sellerPhone}
                  onChange={(e) => setSellerPhone(e.target.value)}
                  placeholder="Мисалы: +996 (550) 66-77-88"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800"
                />
              </div>
            </div>
          </div>

        </form>

        {/* Modal Submit Footer */}
        <div className="px-6 py-4.5 bg-slate-50 border-t border-gray-100 flex items-center justify-end gap-3.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-200 hover:bg-gray-100 rounded-xl text-xs font-semibold text-gray-600 transition"
          >
            Жокко чыгаруу
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 justify-center shadow-sm disabled:bg-gray-200"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                <span>Текшерилүүдө...</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Жарнак катары жарыялоо</span>
              </>
            )}
          </button>
        </div>

      </motion.div>
    </div>
  );
}
