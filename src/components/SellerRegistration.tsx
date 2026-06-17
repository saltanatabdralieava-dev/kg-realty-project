import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  UserPlus, Check, Award, Copy, Globe, Info, 
  Smartphone, CreditCard, Sparkles, AlertCircle, Bookmark, Loader2 
} from "lucide-react";
import { User } from "../types";

interface SellerRegistrationProps {
  onRegisterSuccess: (user: User) => void;
  activeUser: User | null;
}

export default function SellerRegistration({
  onRegisterSuccess,
  activeUser
}: SellerRegistrationProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [userType, setUserType] = useState<"seller" | "buyer">("seller");
  const [regType, setRegType] = useState<"standard" | "urgent">("standard");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const feePrice = regType === "standard" ? 1000 : 1300;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !paymentMethod) {
      setErrorMessage("Сураныч, бардык талааларды толтуруп, төлөм ыкмасын тандаңыз!");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/register-id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          paymentMethod,
          userType
        })
      });

      if (!res.ok) {
        throw new Error("Төлөм катасы же сервердик маселе жаралды.");
      }

      const data = await res.json();
      if (data.success && data.user) {
        onRegisterSuccess(data.user);
      } else {
        setErrorMessage(data.error || "Иштетүү катасы.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Кечириңиз, каттоодо ката кетти. Байланышты текшериңиз.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm" id="seller-registration-card-form">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Side: Information & Value benefits (5 Cols) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-indigo-950 p-6 rounded-2xl text-white flex flex-col justify-between">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold text-indigo-300">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Верификация / Төлөм
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl md:text-2xl font-extrabold tracking-tight">Жеке Каттоо ID номери эмне үчүн керек?</h3>
              <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
                Кыргызстанда мүлк сатууда жана сатып алууда ишенимдүүлүктү жогорулатуу жана жалган кулактандырууларды болтурбоо максатында, ар бир колдонуучу бир жолку верификациялык төлөм жүргүзүп, өздүгүн тактоочу жеке ID номерин алат.
              </p>
            </div>

            <ul className="space-y-3 pt-2">
              {[
                "Жалган рекламаларды жана спамдарды 100% чектөө",
                "Ар бир сатуучунун укуктук өздүгүн верификациялоо",
                "Мүлк кулактандырууларын чектөөсүз жайгаштыруу",
                "Сатып алуучулар менен түз жана коопсуз чатта байланышуу"
              ].map((benefit, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-slate-200">
                  <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    ✓
                  </span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-6 border-t border-white/10 mt-6 flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Бир жолку верификация акысы:</span>
            <span className="text-lg font-black text-emerald-400">1000 Сом</span>
          </div>
        </div>

        {/* Right Side: Registration status & Payment details (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          
          {activeUser ? (
            /* Digital verified Agency ID Card display */
            <div className="space-y-6" id="verified-id-badge-card">
              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-start gap-3 text-xs text-emerald-800">
                <div className="p-1 bg-emerald-500 text-white rounded-md mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Жеке ИД номериңиз ийгиликтүү иштетилди!</h4>
                  <p className="mt-0.5 text-emerald-600">Эми бул номерди колдонуп рекламаңызды сайтка жайгаштыра аласыз жана чаттарда түз байланыша аласыз.</p>
                </div>
              </div>

              {/* Stately Digital ID Badge Design */}
              <div className="bg-radial from-indigo-950 via-slate-900 to-black p-6 rounded-2xl border border-indigo-500/30 text-white relative overflow-hidden shadow-lg max-w-md mx-auto">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none" />
                
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/15">
                  <div className="flex items-center gap-2">
                    <Globe className="w-5 h-5 text-indigo-400" />
                    <span className="font-extrabold text-[10px] tracking-widest uppercase text-indigo-300">КР Кыймылсыз Мүлк</span>
                  </div>
                  <div className="text-[9px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/20 px-2 py-0.5 rounded uppercase">
                    АКТИВДҮҮ
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-[9px] text-indigo-300 block uppercase font-medium">ЭЭЛИК КЫЛУУЧУ / Ф.И.О.</span>
                    <span className="text-base font-extrabold tracking-wide mt-0.5 block">{activeUser.name}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[9px] text-indigo-300 block uppercase font-medium">ТЕЛЕФОН</span>
                      <span className="text-xs font-mono font-bold mt-0.5 block">{activeUser.phone}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-indigo-300 block uppercase font-medium">КЫЗМАТЫ</span>
                      <span className="text-xs text-slate-200 mt-0.5 block">{activeUser.service}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between gap-2 mt-4">
                    <div>
                      <span className="text-[8px] text-slate-400 uppercase font-medium block">КООПСУЗ ЖЕКЕ ID НОМЕРИ</span>
                      <span className="text-lg font-mono font-extrabold text-emerald-400 tracking-wider">
                        {activeUser.id}
                      </span>
                    </div>
                    
                    <button
                      onClick={() => copyToClipboard(activeUser.id)}
                      className="p-2.5 bg-white/10 hover:bg-white/20 rounded-lg text-white transition flex items-center gap-1.5 text-xs font-semibold"
                      title="ID көчүрүү"
                    >
                      {copySuccess ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Көчүрүлдү</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Көчүрүү</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Micro Receipt Info */}
                <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[8px] text-slate-400">
                  <span>Төлөм коду: {activeUser.paymentId}</span>
                  <span>Датасы: {activeUser.dateRegistered}</span>
                </div>
              </div>

              <div className="text-center">
                <p className="text-xs text-gray-400">Жаңы мүлк жарнамасын жайгаштыруу үчүн өйдөдөгү <strong>«Кулактандыруу кошуу»</strong> баскычын басып, коопсуз жайгаштырыңыз.</p>
              </div>
            </div>
          ) : (
            /* Stately Form */
            <form onSubmit={handleRegister} className="space-y-6">
              <div>
                <h4 className="text-lg font-bold text-gray-900">Маалыматыңызды толтуруп өздүк коопсуз ID алыңыз</h4>
                <p className="text-xs text-gray-400 mt-0.5">ID алуу бир мүнөт убакытты алат жана реклама жарыялоого толук укук берет.</p>
              </div>

              {errorMessage && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-xs text-amber-700 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-4">
                
                {/* User Type selection */}
                <div className="grid grid-cols-2 gap-3 bg-gray-50 p-1 rounded-xl border border-gray-200/50">
                  <button
                    type="button"
                    onClick={() => setUserType("seller")}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${
                      userType === "seller"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    Сатуучу же Ижара берүүчү
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserType("buyer")}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${
                      userType === "buyer"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    Сатып алуучу же Кардар
                  </button>
                </div>

                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">Аты-жөнүңүз (Ф.И.О.)</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Мисалы: Адилет Таалайбеков"
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">Байланыш телефону (WhatsApp)</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Мисалы: +996 (707) 12-34-56"
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>

                {/* Category Selection for Verification Level */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-700 block">Верификация категориясын тандаңыз (Каттоо акысы)</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRegType("standard")}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        regType === "standard"
                          ? "border-indigo-600 bg-indigo-50/30 ring-2 ring-indigo-500/10 scale-[1.01]"
                          : "border-gray-200 hover:border-gray-300 text-gray-600"
                      }`}
                    >
                      <div>
                        <span className="text-xs font-black text-slate-950 block">Стандарттык ID</span>
                        <span className="text-[10px] text-slate-500 mt-1 block">Жөнөкөй кулактандырууларды чектөөсүз жарыялоо мүмкүнчүлүгү.</span>
                      </div>
                      <span className="text-sm font-black text-indigo-700 mt-3 block">1000 Сом</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRegType("urgent")}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        regType === "urgent"
                          ? "border-rose-500 bg-rose-50/30 ring-2 ring-rose-500/10 scale-[1.01]"
                          : "border-gray-200 hover:border-gray-300 text-gray-600"
                      }`}
                    >
                      <div>
                        <span className="text-xs font-black text-rose-600 flex items-center gap-1.5 block">
                          <span>🚨</span> Шашылыш Сатуу (Срочно) ID
                        </span>
                        <span className="text-[10px] text-rose-600/80 mt-1 block">Шашылыш жарнактарга өзгөчө кызыл дизайн берилип, тезирээк сатылат!</span>
                      </div>
                      <span className="text-sm font-black text-rose-600 mt-3 block">1300 Сом</span>
                    </button>
                  </div>
                </div>

                {/* Local Payment gateway selection with visual styles */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-700 block">Верификация төлөм ыкмасы ({feePrice} Сом)</label>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { id: "mbank", label: "MBank", color: "border-rose-400 text-rose-600 bg-rose-50/20", icon: Smartphone },
                      { id: "elsom", label: "Elsom", color: "border-blue-400 text-blue-600 bg-blue-50/20", icon: Smartphone },
                      { id: "omoney", label: "O!Money", color: "border-amber-400 text-amber-500 bg-amber-50/20", icon: Smartphone },
                      { id: "card", label: "Кредит Карта", color: "border-indigo-400 text-indigo-600 bg-indigo-50/20", icon: CreditCard }
                    ].map((pm) => {
                      const isSelected = paymentMethod === pm.id;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition text-center focus:outline-none ${
                            isSelected
                              ? `${pm.color} ring-2 ring-indigo-500 scale-[1.03]`
                              : "border-gray-200 hover:border-gray-300 text-gray-600 bg-white"
                          }`}
                        >
                          <pm.icon className="w-4 h-4 shrink-0" />
                          <span className="text-[10px] font-bold tracking-wide">{pm.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {paymentMethod && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-[11px] text-gray-500 flex items-start gap-2.5"
                  >
                    <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                    <span>
                      Сиз тандаган <strong>{paymentMethod.toUpperCase()}</strong> ыкмасынан <strong>{feePrice} Сом</strong> верификация алымы сыноо режиминде автоматтык түрдө ийгиликтүү чегерилет жана Сиздин жеке санарип Каттоо ID кодуңуз дароо ыйгарылат.
                    </span>
                  </motion.div>
                )}

              </div>

              {/* Submit Payment button */}
              <button
                type="submit"
                disabled={isSubmitting || !paymentMethod}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Төлөм иштетилүүдө...</span>
                  </>
                ) : (
                  <>
                    <Award className="w-4 h-4" />
                    <span>Төлөөнү Ырастоо жана Коопсуз ID алуу</span>
                  </>
                )}
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
