import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, CheckCircle2, Scale, Send, HelpCircle, 
  AlertTriangle, BookOpen, User, ArrowRight, ShieldCheck,
  Building, Loader2, RefreshCw
} from "lucide-react";

interface Message {
  role: "user" | "bot";
  text: string;
  timestamp: string;
}

const legalT = {
  KG: {
    badgeText: "КР Мыйзамдары & Укуктук Жардам",
    heroTitle: "Кыймылсыз Мүлк Бүтүмдөрүн Юридикалык Каттоо Коопсуздугу",
    heroDesc: "Кыргызстанда үйдү, батирди же жер тилкесин сатып алуу жана сатуу өтө жоопкерчиликтүү процесс. Төмөндө юристтерибиз тарабынан мыйзам чегинде даярдалган так документтердин тизмеси жана кадамдар көрсөтүлгөн. Бузуулардан жана алдоодон коргонуңуз!",
    warningBadge: "🚨 ӨТӨ МААНИЛҮҮ ЭСКЕРТҮҮ / ПРЕДУПРЕЖДЕНИЕ О БЕЗОПАСНОСТИ",
    warningTitle: "Коргоо системасынын негизги коопсуздук эрежеси:",
    kgReqTitle: "🇰🇬 МУКТАЖ УКУКТУК ТАЛАП:",
    kgReqDesc: "МАМЛЕКЕТТИК НОТАРИУС (ГОС НОТАРИУС) КАТЫШУУСУ ЖОК ОЗ АЛДЫНЧА ЭЧ КИМГЕ, ТЕХПАСПОРТ СУРАБАЙ ЖАНА КЕЛИШИМ ТҮЗБӨЙ ТУРУП, ЭЧ КАНДАЙ АКЧА КОТОРБОҢУЗ ЖАНА БӨТӨН КИШИЛЕРГЕ АКЧА БЕРБЕҢИЗ!",
    ruReqTitle: "🇷🇺 СТРОГОЕ ТРЕБОВАНИЕ БЕЗОПАСНОСТИ:",
    ruReqDesc: "БЕЗ УЧАСТИЯ ГОСУДАРСТВЕННОГО НОТАРИУСА САМОСТОЯТЕЛЬНО НИКОМУ НЕ ПЕРЕВОДИТЕ И НЕ ОТДАВАЙТЕ НИКАКИЕ ДЕНЬГИ! ИЗБЕГАЙТЕ ПРЕДОПЛАТ И КУПЛЮ-ПРОДАЖУ БЕЗ ВЫПИСКИ ИЗ ГОСРЕГИСТРА!",
    sosFooter: "* Эгер сизден кимдир бирөө «бейтааныш адистербиз» деп нотариалдык каттоосуз акча талап кылса, жарыяны дароо КР коопсуздук кызматтарына билдириңиз. Амандыгыңыз жана каражатыңыз сиздин колуңузда!",
    docListTitle: "Керектүү так документтердин тизмеси",
    docListSubtitle: "Келишим түзүүдө нотариуска же Госрегистрге көрсөтүлүүчү документтер",
    sellerTitle: "Сатуучу Тараптан (Seller)",
    buyerTitle: "Сатып алуучудан (Buyer)",
    stepsTitle: "Бүтүмдү Каттоонун укуктук 4 кадамы",
    stepsSubtitle: "КР мыйзамдарына ылайык менчик укугун өткөрүп берүүнүн схемасы",
    step1Title: "Текшерүү",
    step1Desc: "Сатып алаар алдында Госрегистрден мүлктүн «тазалыгын» выписка аркылуу текшерүү.",
    step2Title: "Келишим",
    step2Desc: "Нотариуста же түздөн-түз Госрегистрде расмий Сатып алуу-сатуу келишимин түзүү.",
    step3Title: "Эсептешүү",
    step3Desc: "Акча каражатын нотариус катышуусунда банктык эсеп же коопсуз жол менен тапшыруу.",
    step4Title: "Каттоо",
    step4Desc: "Келишимди Госрегистрге тапшырып, мүлктүн жаңы ээси катары жаңы техпаспорт алуу.",
    botTitle: "Юридикалык онлайн кеңешчи",
    botStatus: "Gemini 3.5 Flash | КР Юрист",
    clearTitle: "Чаты тазалоо",
    inputPlaceholder: "Юристке суроо жазыңыз (мис: Үйдү кантип текшерем?)...",
    loadingText: "Кеңешчи жооп даярдоодо...",
    quickQuestions: ["Кандай документтер керек?", "Госрегистрде каттоо баасы", "Кызыл китеп деген эмне?", "Арестти кантип текшерем?"],
    sellerDocs: [
      { id: "s1", bold: "Жеке паспорт", text: "(Түп нускасы, убагында алмашылган болуусу зарыл)." },
      { id: "s2", bold: "Укук белгилөөчү документ", text: "(Сатып алуу-сатуу келишими, белекке берүү же жекелештирүү токтому)." },
      { id: "s3", bold: "Техникалык Паспорт", text: "(Бөлмөлөрдүн жана имараттын так планы жазылган каттоо китепчеси)." },
      { id: "s4", bold: "Кызыл Китеп", text: "(Эгер жер тилкеси же жер үстүндө курулган үй сатылып жатса — укуктук акт)." },
      { id: "s5", bold: "Жубайынын нотариалдык макулдугу", text: "(Эгер мүлк никеде турганда сатылып алынган болсо)." },
      { id: "s6", bold: "Госрегистрден выписка", text: "(Күрөөдө/арестте жок экендигин күбөлөгө маалымдама)." }
    ],
    buyerDocs: [
      { id: "b1", bold: "Жеке паспорт", text: "(ID-карта же чет өлкөлүк жалпы жарандык паспорту)." },
      { id: "b2", bold: "Нике тууралуу күбөлүк", text: "(Сатып алууга жубайынын нотариалдык макулдугу талап кылынышы мүмкүн)." },
      { id: "b3", bold: "Келишим акчасы", text: "(Акчаны банктык эскроу же ишенимдүү которуу аркылуу жүргүзүү сунушталат)." }
    ],
    buyerWarn: "Эгерде сатып алуучу чет өлкөлүк жаран болсо, анда КР мыйзамдары боюнча жер участкаларын сатып алууга чектөөлөр бар!",
    backupAnswer: "Кечириңиз, сервер тараптан убактылуу байланыш үзүлдү. Бирок, Кыргызстанда сатуу үчүн негизги документтер: Толук курамдагы паспорттор, укук тастыктоочу келишимдер, Техпаспорт жана жер болсо Кызыл Китеп болуп саналат."
  },
  RU: {
    badgeText: "Законы КР и Юридическая Помощь",
    heroTitle: "Юридическая Безопасность Регистрации Сделок с Недвижимостью",
    heroDesc: "Покупка и продажа дома, квартиры или земельного участка в Кыргызстане — крайне ответственный процесс. Ниже представлен точный список документов и шагов, подготовленный нашими юристами в соответствии с законодательством. Защитите себя от нарушений и мошенничества!",
    warningBadge: "🚨 ПРЕДУПРЕЖДЕНИЕ О БЕЗОПАСНОСТИ / ӨТӨ МААНИЛҮҮ ЭСКЕРТҮҮ",
    warningTitle: "Основное правило безопасности системы защиты:",
    kgReqTitle: "🇰🇬 СТРОГОЕ ТРЕБОВАНИЕ НА КЫРГЫЗСКОМ:",
    kgReqDesc: "МАМЛЕКЕТТИК НОТАРИУС (ГОС НОТАРИУС) КАТЫШУУСУ ЖОК ОЗ АЛДЫНЧА ЭЧ КИМГЕ, ТЕХПАСПОРТ СУРАБАЙ ЖАНА КЕЛИШИМ ТҮЗБӨЙ ТУРУП, ЭЧ КАНДАЙ АКЧА КОТОРБОҢУЗ ЖАНА БӨТӨН КИШИЛЕРГЕ АКЧА БЕРБЕҢИЗ!",
    ruReqTitle: "🇷🇺 СТРОГОЕ ТРЕБОВАНИЕ БЕЗОПАСНОСТИ:",
    ruReqDesc: "БЕЗ УЧАСТИЯ ГОСУДАРСТВЕННОГО НОТАРИУСА САМОСТОЯТЕЛЬНО НИКОМУ НЕ ПЕРЕВОДИТЕ И НЕ ОТДАВАЙТЕ НИКАКИЕ ДЕНЬГИ! ИЗБЕГАЙТЕ ПРЕДОПЛАТ И КУПЛЮ-ПРОДАЖУ БЕЗ ВЫПИСКИ ИЗ ГОСРЕГИСТРА!",
    sosFooter: "* Если кто-то требует у вас деньги без нотариальной регистрации под предлогом «независимых специалистов», немедленно сообщите об этом объявлении в службы безопасности КР. Безопасность вас и ваших средств в ваших руках!",
    docListTitle: "Точный список необходимых документов",
    docListSubtitle: "Документы, предоставляемые нотариусу или в Госрегистр при заключении сделки",
    sellerTitle: "Со стороны продавца (Seller)",
    buyerTitle: "Со стороны покупателя (Buyer)",
    stepsTitle: "4 юридических шага регистрации сделки",
    stepsSubtitle: "Схема передачи права собственности в соответствии с законами КР",
    step1Title: "Проверка",
    step1Desc: "Проверка юридической чистоты недвижимости по выписке из Госрегистра перед покупкой.",
    step2Title: "Договор",
    step2Desc: "Оформление официального договора купли-продажи у государственного нотариуса или в Госрегистре.",
    step3Title: "Расчет",
    step3Desc: "Безопасная передача денежных средств в присутствии нотариуса или через банковский эскроу-счет.",
    step4Title: "Регистрация",
    step4Desc: "Подача подписанного договора в Госрегистр для официального переоформления права собственности на покупателя.",
    botTitle: "Онлайн юридический консультант",
    botStatus: "Gemini 3.5 Flash | Юрист КР",
    clearTitle: "Очистить чат",
    inputPlaceholder: "Напишите вопрос юристу (например: Какие документы нужны для продажи?)...",
    loadingText: "Консультант готовит ответ...",
    quickQuestions: ["Какие документы нужны?", "Стоимость регистрации", "Что такое красная книга?", "Как проверить арест?"],
    sellerDocs: [
      { id: "s1", bold: "Паспорт гражданина", text: "(Оригинал, должен быть действительным и своевременно замененным)." },
      { id: "s2", bold: "Правоустанавливающий документ", text: "(Договор купли-продажи, дарения, обмена или постановление о приватизации)." },
      { id: "s3", bold: "Технический паспорт", text: "(Регистрационная книжка с утвержденным планом дома/квартиры)." },
      { id: "s4", bold: "Красная книга", text: "(Госакт о праве собственности на земельный участок, если продается дом или пустой участок)." },
      { id: "s5", bold: "Нотариальное согласие супруга(и)", text: "(Требуется, если объект приобретался во время брака и оформлен на одного из супругов)." },
      { id: "s6", bold: "Выписка из Госрегистра", text: "(Справка об отсутствии арестов, залогов, запрещений или судебных обременений)." }
    ],
    buyerDocs: [
      { id: "b1", bold: "Паспорт гражданина", text: "(Для иностранных граждан — заграничный паспорт или вид на жительство)." },
      { id: "b2", bold: "Свидетельство о браке", text: "(Может потребоваться согласие супруга/супруги для завершения законной сделки покупки)." },
      { id: "b3", bold: "Сумма сделки", text: "(Для безопасности финансов настоятельно рекомендуется использовать аккредитивы или банковские ячейки)." }
    ],
    buyerWarn: "Если покупатель является иностранным гражданином, для него действуют законодательные ограничения КР на право приобретения земельных участков!",
    backupAnswer: "Извините, возникли временные неполадки со связью с сервером. Пожалуйста, помните, что основными документами при продаже в КР остаются: паспорта сторон, правоустанавливающий документ на объект, Техпаспорт и Красная книга при наличии земли."
  }
};

export default function LegalAdviser({ lang = "KG" }: { lang?: "KG" | "RU" }) {
  const [selectedLang, setSelectedLang] = useState<"KG" | "RU">(lang);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Sync state if prop changes
  useEffect(() => {
    setSelectedLang(lang);
  }, [lang]);

  // Reset messages to the localized greeting whenever language changes
  useEffect(() => {
    setMessages([
      {
        role: "bot",
        text: selectedLang === "KG"
          ? "Саламатсызбы! Мен сиздин Кыймылсыз мүлк боюнча укуктук санариптик кеңешчиңиз болом. Кыргыз Республикасында кыймылсыз мүлктү (батир, үй, жер тилкесин) коопсуз сатып алуу, сатуу, керектүү документтердин тизмеси же Госрегистр (Мамлекеттик каттоо кызматы) тууралуу суроолоруңуз болсо, мага жазыңыз. Кыргыз жана орус тилдеринде жооп берүүгө даярмын!"
          : "Здравствуйте! Я ваш цифровой юридический консультант по вопросам недвижимости в Кыргызстане. Пишите, если у вас есть вопросы о безопасной покупке, продаже жилья (квартиры, дома, участка), перечне необходимых документов или Госрегистре (ГРС КР). Буду рад ответить!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ]);
  }, [selectedLang]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const activeT = legalT[selectedLang];

  // Handle bot communication
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMsg = inputText.trim();
    setInputText("");
    
    // Add User Message to local state
    const formattedUserMsg: Message = {
      role: "user",
      text: userMsg,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
    setMessages(prev => [...prev, formattedUserMsg]);
    setIsLoading(true);

    try {
      // Map history for Gemini dialog structure
      const chatHistory = messages.map(m => ({
        role: m.role === "user" ? "user" : "bot",
        text: m.text
      }));

      const res = await fetch("/api/bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, chatHistory, lang: selectedLang })
      });

      if (!res.ok) {
        throw new Error("Connection failed");
      }

      const data = await res.json();
      
      setMessages(prev => [...prev, {
        role: "bot",
        text: data.response || (selectedLang === "KG" ? "Маалымат алууда ката кетти. Дагы бир жолу сурап көрүңүз." : "Ошибка получения информации. Пожалуйста, попробуйте еще раз."),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }]);
    } catch (error) {
      console.error("AI Legal bot communication failure:", error);
      setMessages(prev => [...prev, {
        role: "bot",
        text: activeT.backupAnswer,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickQuestion = (question: string) => {
    setInputText(question);
  };

  return (
    <div className="space-y-8" id="legal-adviser-root-section">
      
      {/* Intro Banner */}
      <div className="bg-radial from-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-md">
        <div className="absolute inset-0 bg-grid-white/[0.04] pointer-events-none" />
        
        {/* Language switch on top of advisor */}
        <div className="absolute top-4 right-4 z-20 flex gap-1.5 bg-slate-900/80 p-1.5 rounded-xl border border-white/10 text-[10px]">
          <button 
            type="button"
            onClick={() => setSelectedLang("KG")} 
            className={`px-2 py-1 rounded font-bold transition ${selectedLang === "KG" ? "bg-indigo-600 text-white" : "text-slate-300 hover:text-white"}`}
          >
            KG
          </button>
          <button 
            type="button"
            onClick={() => setSelectedLang("RU")} 
            className={`px-2 py-1 rounded font-bold transition ${selectedLang === "RU" ? "bg-indigo-600 text-white" : "text-slate-300 hover:text-white"}`}
          >
            RU
          </button>
        </div>

        <div className="relative z-10 max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 px-3 py-1 rounded-full text-xs font-semibold uppercase">
            <Scale className="w-3.5 h-3.5" /> {activeT.badgeText}
          </span>
          <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight">
            {activeT.heroTitle}
          </h2>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            {activeT.heroDesc}
          </p>
        </div>
      </div>

      {/* SOS Blinking Protection & Safety terminal widget */}
      <div className="relative">
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes sos-blink-bg {
            0%, 100% {
              background-color: #ef4444; /* red-500 */
              box-shadow: 0 0 16px rgba(239, 68, 68, 0.82);
            }
            50% {
              background-color: #22c55e; /* green-500 */
              box-shadow: 0 0 16px rgba(34, 197, 94, 0.82);
            }
          }
          @keyframes sos-glow-border {
            0%, 100% {
              border-color: #ef4444;
              box-shadow: 0 0 8px rgba(239, 68, 68, 0.15);
            }
            50% {
              border-color: #22c55e;
              box-shadow: 0 0 8px rgba(34, 197, 94, 0.15);
            }
          }
          .sos-pulse-badge {
            animation: sos-blink-bg 0.7s infinite ease-in-out;
          }
          .sos-glow-card {
            animation: sos-glow-border 1.4s infinite ease-in-out;
            border-width: 3px;
          }
        `}} />

        <div className="sos-glow-card bg-rose-50/40 rounded-3xl p-6 border-slate-200 shadow-lg flex flex-col md:flex-row items-center gap-6" id="sos-protection-widget">
          {/* Glowing SOS Indicator */}
          <div className="flex flex-col items-center shrink-0">
            <div className="sos-pulse-badge w-16 h-16 rounded-full flex items-center justify-center text-white text-base font-black tracking-wider transition-all select-none duration-75">
              SOS
            </div>
            <span className="text-[10px] font-black text-slate-900 mt-2 tracking-widest uppercase">
              {selectedLang === "KG" ? "КООПСУЗДУК ЛЕНТА" : "БЕЗОПАСНАЯ ЛЕНТА"}
            </span>
          </div>

          {/* Warning Texts in special bold custom typography */}
          <div className="flex-1 space-y-4 text-left">
            <div className="space-y-1">
              <span className="bg-rose-500 text-white text-[9px] font-black tracking-widest px-2.5 py-0.5 rounded uppercase">
                {activeT.warningBadge}
              </span>
              <h3 className="text-base font-black text-rose-700 tracking-tight">
                {activeT.warningTitle}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* KG Lang Warning */}
              <div className="bg-white/80 border border-rose-100 p-3.5 rounded-2xl">
                <p className="text-xs font-black text-slate-950 leading-relaxed uppercase tracking-wide">
                  {activeT.kgReqTitle}
                </p>
                <p className="text-sm font-black text-rose-600 leading-snug tracking-normal mt-1 block">
                  {activeT.kgReqDesc}
                </p>
              </div>

              {/* RU Lang Warning */}
              <div className="bg-white/80 border border-rose-100 p-3.5 rounded-2xl">
                <p className="text-xs font-black text-slate-950 leading-relaxed uppercase tracking-wide">
                  {activeT.ruReqTitle}
                </p>
                <p className="text-sm font-black text-rose-600 leading-snug tracking-normal mt-1 block">
                  {activeT.ruReqDesc}
                </p>
              </div>
            </div>

            <p className="text-[11px] font-bold text-slate-500 leading-relaxed">
              {activeT.sosFooter}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Interactive Document Checklist and Law Process (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Required Documents Section */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
              <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                <FileText className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">{activeT.docListTitle}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{activeT.docListSubtitle}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Sellers check list */}
              <div className="space-y-4 bg-slate-50 border border-slate-100 p-4.5 rounded-2xl">
                <h4 className="font-bold text-sm text-indigo-900 uppercase tracking-wide flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                  {activeT.sellerTitle}
                </h4>
                
                <ul className="space-y-3">
                  {activeT.sellerDocs.map((doc) => (
                    <li key={doc.id} className="flex items-start gap-2.5 text-xs text-gray-600">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <span><strong>{doc.bold}</strong> {doc.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Buyers Checklist */}
              <div className="space-y-4 bg-slate-50 border border-slate-100 p-4.5 rounded-2xl">
                <h4 className="font-bold text-sm text-green-950 uppercase tracking-wide flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                  {activeT.buyerTitle}
                </h4>
                
                <ul className="space-y-3">
                  {activeT.buyerDocs.map((doc) => (
                    <li key={doc.id} className="flex items-start gap-2.5 text-xs text-gray-600">
                      <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                      <span><strong>{doc.bold}</strong> {doc.text}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-2.5 text-xs text-amber-600 bg-amber-50 p-2.5 border border-amber-100 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>{activeT.buyerWarn}</span>
                  </li>
                </ul>
              </div>

            </div>
          </div>

          {/* Legal steps workflow (4 Steps to buy/sell) */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs space-y-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">{activeT.stepsTitle}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{activeT.stepsSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
              {[
                { step: "1", title: activeT.step1Title, desc: activeT.step1Desc, color: "bg-indigo-50 text-indigo-700 border-indigo-100" },
                { step: "2", title: activeT.step2Title, desc: activeT.step2Desc, color: "bg-blue-50 text-blue-700 border-blue-100" },
                { step: "3", title: activeT.step3Title, desc: activeT.step3Desc, color: "bg-emerald-50 text-emerald-700 border-emerald-100" },
                { step: "4", title: activeT.step4Title, desc: activeT.step4Desc, color: "bg-purple-50 text-purple-700 border-purple-100" }
              ].map((s, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-100 rounded-2xl p-4.5 space-y-3 relative">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border ${s.color}`}>
                    {s.step}
                  </div>
                  <h4 className="font-extrabold text-sm text-gray-800">{s.title}</h4>
                  <p className="text-[11px] text-gray-500 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Advanced Chatbot Panel (5 Cols) */}
        <div className="lg:col-span-5 bg-white border border-gray-100 rounded-3xl shadow-sm flex flex-col h-[520px] overflow-hidden justify-between">
          
          {/* Chatbot Header */}
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-indigo-950">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                <Scale className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold tracking-wide">{activeT.botTitle}</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[10px] text-slate-400 font-medium">{activeT.botStatus}</span>
                </div>
              </div>
            </div>

            {/* Reset Button */}
            <button
              onClick={() => setMessages([
                {
                  role: "bot",
                  text: selectedLang === "KG"
                    ? "Саламатсызбы! Мен сиздин Кыймылсыз мүлк боюнча укуктук санариптик кеңешчиңиз болом. Кыргыз Республикасында кыймылсыз мүлктү коопсуз сатып алуу, сатуу же керектүү документтердин тизмеси тууралуу суроолоруңуз болсо жазыңыз."
                    : "Здравствуйте! Я ваш цифровой юридический консультант по вопросам недвижимости в Кыргызстане. Пишите, если у вас есть вопросы о безопасной покупке, продаже жилья (квартиры, дома, участка), перечне необходимых документов или Госрегистре (ГРС КР). Буду рад ответить!",
                  timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                }
              ])}
              className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition"
              title={activeT.clearTitle}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Quick recommendations */}
          <div className="bg-slate-50 px-4 py-2 border-b border-gray-200/50 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
            {activeT.quickQuestions.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleQuickQuestion(q)}
                className="bg-white hover:bg-indigo-50 border border-gray-200 hover:border-indigo-200 px-2.5 py-1 rounded-full text-[10px] font-semibold text-gray-600 hover:text-indigo-700 transition shrink-0"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages scroll area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {messages.map((m, idx) => {
              const isUser = m.role === "user";
              return (
                <div key={idx} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] flex gap-2.5 items-start ${isUser ? "flex-row-reverse" : "flex-row"}`}>
                    
                    {/* Visual Avatar */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                       isUser 
                        ? "bg-indigo-600 text-white border-indigo-700" 
                        : "bg-white text-indigo-900 border-gray-100 shadow-xs"
                    }`}>
                      {isUser ? <User className="w-4.5 h-4.5" /> : <ShieldCheck className="w-4.5 h-4.5 text-indigo-700" />}
                    </div>

                    <div className="space-y-1">
                      <div className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-3xs ${
                        isUser 
                          ? "bg-indigo-600 text-white rounded-tr-none" 
                          : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
                      }`}>
                        {/* Display with pre-wrap line breaks */}
                        <div className="whitespace-pre-wrap">{m.text}</div>
                      </div>
                      <span className={`text-[9px] text-gray-400 block ${isUser ? "text-right" : "text-left"}`}>
                        {m.timestamp}
                      </span>
                    </div>

                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start">
                <div className="flex gap-2.5 items-start">
                  <div className="w-8 h-8 rounded-full bg-white border border-gray-100 flex items-center justify-center text-indigo-900 shadow-xs">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="bg-white border border-gray-100 p-3.5 rounded-2xl rounded-tl-none text-xs text-gray-400 flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                    {activeT.loadingText}
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Form input field */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 flex gap-2 bg-white">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={activeT.inputPlaceholder}
              className="flex-1 bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className={`p-2.5 rounded-xl flex items-center justify-center transition shrink-0 ${
                inputText.trim() && !isLoading
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
}
