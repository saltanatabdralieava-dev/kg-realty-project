import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MapPin, Info, Layers, Compass, TrendingUp, Search, Trash2, Edit3, Circle, HelpCircle, Check } from "lucide-react";
import { Listing } from "../types";

interface KyrgyzstanMapProps {
  listings: Listing[];
  selectedRegion: string;
  onRegionChange: (region: string) => void;
  onSelectListing: (listing: Listing) => void;
  lang?: "KG" | "RU";
}

// Point-in-polygon ray-casting algorithm for custom area drawing
function isPointInPolygon(point: { x: number; y: number }, polygon: { x: number; y: number }[]) {
  if (polygon.length < 3) return false;
  const { x, y } = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    const intersect = ((yi > y) !== (yj > y))
        && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

export default function KyrgyzstanMap({
  listings,
  selectedRegion,
  onRegionChange,
  onSelectListing,
  lang = "KG"
}: KyrgyzstanMapProps) {
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const [mapMode, setMapMode] = useState<"vector" | "schematic">("vector");
  
  // Interactive Drawing states
  const [drawTool, setDrawTool] = useState<"none" | "freeform" | "circle">("none");
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnPoints, setDrawnPoints] = useState<{ x: number; y: number }[]>([]);
  const [drawCenter, setDrawCenter] = useState<{ x: number; y: number } | null>(null);
  const [drawRadius, setDrawRadius] = useState<number>(0);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Dictionary for translations
  const t = {
    KG: {
      mapTitle: "Кыргызстандын Кыймылсыз Мүлктөрүн Изилдөө",
      mapSubtitle: "Аймакты басып же издөө куралы менен сызып, базадагы үйлөр менен жерлерди заматта тандап алыңыз",
      vectorMap: "Вектордук Карта",
      pinMap: "Шаар тизмеги",
      regionFilter: "Активдүү аймак:",
      allRegions: "Толук изилдөө үчүн областты тандаңыз же сызыңыз",
      statisticsTitle: "Талдалган тизмек & Аналитика",
      totalInDatabase: "Базада бардыгы:",
      properties: "жарнама",
      clearDrawn: "Чиймени өчүрүү",
      clearRegion: "Область тазалоо",
      trend: "Ыргак кубулушу:",
      avgPrice: "Орточо баа көлөмү",
      amountSelectedZone: "Суммалык сунуштар:",
      listingsInSelectedArea: "Чийилген аймактагы мүлктөр:",
      listingsInRegion: "Фильтрленген областтагы мүлктөр:",
      noListingsInZone: "Чийилген чек арада мүлктөр табылган жок",
      drawHelp: "Аймак чийүү жардамы:",
      drawHelpLasso: "Эркин сызуу: Картаны басып, чычканды коё бербей тегерете сызыңыз.",
      drawHelpCircle: "Тегерек сызуу: Картага бир жерди басып, тегерек радиус чоңойтмосун чийиңиз.",
      selectedCount: "Тандалган аймакта:",
      viewDetails: "Кененирээк",
      toolSelectRegion: "Областтарды тандоо",
      toolFreeform: "Эркин сызуу куралы",
      toolCircle: "Радиус тегерек",
      drawnZone: "Сызылган чек ара",
      unit: "даана",
      house: "Үй",
      apartment: "Батир",
      land: "Жер",
      commercial: "Кеңсе"
    },
    RU: {
      mapTitle: "Карта Недвижимости Кыргызстана",
      mapSubtitle: "Кликните по области или нарисуйте область выделения на карте для поиска объявлений по координатам",
      vectorMap: "Векторная Карта",
      pinMap: "Список Городов",
      regionFilter: "Активный регион:",
      allRegions: "Выберите область или очертите зону на карте для поиска",
      statisticsTitle: "Статистика и Аналитика рынка",
      totalInDatabase: "Всего в базе:",
      properties: "объявлений",
      clearDrawn: "Очистить чертеж",
      clearRegion: "Сбросить область",
      trend: "Динамика рынка:",
      avgPrice: "Средняя стоимость",
      amountSelectedZone: "Предложения в выбранной зоне:",
      listingsInSelectedArea: "Объекты в очерченной области:",
      listingsInRegion: "Объекты в фильтруемой области:",
      noListingsInZone: "В очерченной вами зоне объектов не найдено",
      drawHelp: "Справка по чертежу:",
      drawHelpLasso: "Рисование лассо: Зажмите и ведите мышь по карте, описывая желаемый контур.",
      drawHelpCircle: "Круговой поиск: Кликните по карте и тащите для изменения радиуса.",
      selectedCount: "В очерченной зоне:",
      viewDetails: "Подробнее",
      toolSelectRegion: "Выбор областей",
      toolFreeform: "Инструмент Лассо",
      toolCircle: "Круг по радиусу",
      drawnZone: "Очерченная зона",
      unit: "ед.",
      house: "Дом",
      apartment: "Квартира",
      land: "Участок",
      commercial: "Коммерция"
    }
  }[lang];

  // Provincial Stats representation
  const regionStats = {
    "Чүй": { total: listings.filter(l => l.region === "Чүй").length, avgPrice: "$85,000", trend: lang === "KG" ? "Жогорулоодо" : "Растущий" },
    "Ош": { total: listings.filter(l => l.region === "Ош").length, avgPrice: "$47,000", trend: lang === "KG" ? "Туруктуу" : "Стабильный" },
    "Жалал-Абад": { total: listings.filter(l => l.region === "Жалал-Абад").length, avgPrice: "$34,500", trend: lang === "KG" ? "Жогорулоодо" : "Растущий" },
    "Ысык-Көл": { total: listings.filter(l => l.region === "Ысык-Көл").length, avgPrice: "$55,000", trend: lang === "KG" ? "Сезондук өсүү" : "Сезонный рост" },
    "Нарын": { total: listings.filter(l => l.region === "Нарын").length, avgPrice: "$26,000", trend: lang === "KG" ? "Туруктуу" : "Стабильный" },
    "Талас": { total: listings.filter(l => l.region === "Талас").length, avgPrice: "$29,000", trend: lang === "KG" ? "Туруктуу" : "Стабильный" },
    "Баткен": { total: listings.filter(l => l.region === "Баткен").length, avgPrice: "$18,500", trend: lang === "KG" ? "Калыбында" : "Умеренный" }
  };

  const regionsSvgData = [
    {
      id: "batken",
      name: "Баткен",
      desc: lang === "KG" ? "Түштүк-батыш өрөөнү, жер тилкелери жана өрүктөр мекени" : "Юго-западная долина, родина абрикосовых садов и фермерских земель",
      color: "fill-rose-100/70 hover:fill-rose-200/90 stroke-rose-400",
      activeColor: "fill-rose-300 stroke-rose-600",
      centerX: 70,
      centerY: 215,
      path: "M 20,200 C 30,190 55,205 70,210 C 85,215 90,200 110,215 C 130,230 115,250 90,250 C 70,250 50,235 30,235 C 20,225 15,210 20,200 Z"
    },
    {
      id: "osh",
      name: "Ош",
      desc: lang === "KG" ? "Ош шаары жана Сулайман-Тоо этегиндеги берекелүү жерлер" : "Древний город Ош и предгорья священной Сулейман-Тоо",
      color: "fill-amber-100/70 hover:fill-amber-200/90 stroke-amber-400",
      activeColor: "fill-amber-300 stroke-amber-600",
      centerX: 180,
      centerY: 210,
      path: "M 110,215 C 130,195 150,210 160,190 C 170,170 190,180 200,195 C 210,210 220,205 230,215 C 235,225 240,245 220,255 C 200,265 170,260 150,255 C 130,250 120,240 110,215 Z"
    },
    {
      id: "jalalabad",
      name: "Жалал-Абад",
      desc: lang === "KG" ? "Токойлор, жаңгактар жана түшүмдүү сугат жерлер аймагы" : "Область знаменитых ореховых реликтовых лесов и плодородных поливных земель",
      color: "fill-emerald-100/70 hover:fill-emerald-200/90 stroke-emerald-400",
      activeColor: "fill-emerald-300 stroke-emerald-600",
      centerX: 160,
      centerY: 130,
      path: "M 110,215 C 100,200 95,170 110,150 C 125,130 145,115 160,110 C 175,105 190,120 195,135 C 200,150 185,165 170,170 C 150,175 140,190 120,205 Z"
    },
    {
      id: "talas",
      name: "Талас",
      desc: lang === "KG" ? "Манас ордо уюган өрөөн, кооз тоолор менен курчалган аймак" : "Долина славного Манаса, экологически чистые горные массивы и фасолевые долины",
      color: "fill-purple-100/70 hover:fill-purple-200/90 stroke-purple-400",
      activeColor: "fill-purple-300 stroke-purple-600",
      centerX: 100,
      centerY: 75,
      path: "M 50,85 C 60,75 90,70 110,75 C 130,80 140,75 150,85 C 135,95 125,105 110,105 C 95,105 75,90 50,85 Z"
    },
    {
      id: "chuy",
      name: "Чүй",
      desc: lang === "KG" ? "Чүй өрөөнү, өлкөнүн өнөр-жай, соода жана заманбап борбору" : "Чуйская долина, промышленный, экономический и столичный авангард страны",
      color: "fill-blue-100/70 hover:fill-blue-200/90 stroke-blue-400",
      activeColor: "fill-blue-300 stroke-blue-600",
      centerX: 210,
      centerY: 65,
      path: "M 155,85 C 165,75 190,45 220,50 C 250,55 265,65 280,85 C 265,95 240,110 220,110 C 200,110 180,95 155,85 Z"
    },
    {
      id: "yssykkul",
      name: "Ысык-Көл",
      desc: lang === "KG" ? "Ыйык Ысык-Көлүбүз, туризм жана курорттук кыймылсыз мүлктөр ордосу" : "Жемчужина Центральной Азии - озеро Иссык-Куль, центр курортной недвижимости",
      color: "fill-cyan-100/70 hover:fill-cyan-200/90 stroke-cyan-400",
      activeColor: "fill-cyan-300 stroke-cyan-600",
      centerX: 350,
      centerY: 100,
      path: "M 280,85 C 310,65 340,65 390,75 C 440,85 450,110 420,135 C 390,160 350,150 320,140 C 300,135 290,110 280,85 Z"
    },
    {
      id: "naryn",
      name: "Нарын",
      desc: lang === "KG" ? "Шаркыраган дарыялар, асман тиреген тоолор жана куттуу жайлоолор" : "Край заснеженных высокогорий, чистейшего воздуха и великолепных традиций",
      color: "fill-rose-50/70 hover:fill-rose-100/90 stroke-rose-300",
      activeColor: "fill-rose-200 stroke-rose-500",
      centerX: 290,
      centerY: 165,
      path: "M 220,110 C 240,110 265,95 285,115 C 305,135 320,140 335,145 C 310,165 315,185 290,205 C 265,225 240,215 230,195 C 220,175 220,150 220,110 Z"
    }
  ];

  // Coordinates Helper Mapping GPS coordinates to standard 460 x 280 SVG Workspace Canvas
  const mapCoordinatesToSvg = (lat: number, lng: number) => {
    // Kyrgyzstan Bounding values projection formula
    let x = ((lng - 69.0) / (80.5 - 69.0)) * 460;
    let y = 280 - ((lat - 39.0) / (43.5 - 39.0)) * 280;
    
    // Safety crop boundaries to avoid pins overflowing out of visible zones
    x = Math.max(25, Math.min(435, x));
    y = Math.max(25, Math.min(255, y));
    
    return { x, y };
  };

  // Convert click events on SVG to canvas coordinate system space
  const getEventCoordinates = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 460 / rect.width;
    const scaleY = 280 / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  // SVG Mouse handlers for map drawing and selection
  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (drawTool === "none") return;
    setIsDrawing(true);
    const coords = getEventCoordinates(e);

    if (drawTool === "circle") {
      setDrawCenter(coords);
      setDrawRadius(0);
    } else if (drawTool === "freeform") {
      setDrawnPoints([coords]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDrawing) return;
    const coords = getEventCoordinates(e);

    if (drawTool === "circle" && drawCenter) {
      const radius = Math.sqrt(
        Math.pow(coords.x - drawCenter.x, 2) + Math.pow(coords.y - drawCenter.y, 2)
      );
      setDrawRadius(radius);
    } else if (drawTool === "freeform") {
      setDrawnPoints(prev => [...prev, coords]);
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const resetDrawing = () => {
    setDrawnPoints([]);
    setDrawCenter(null);
    setDrawRadius(0);
    setIsDrawing(false);
  };

  // Filter properties based on the selected region OR drawn/circle boundary filters
  const getFilteredProperties = () => {
    return listings.filter(l => {
      const { x, y } = mapCoordinatesToSvg(l.coordinates.lat, l.coordinates.lng);
      
      // 1. Check lasso drawn points boundary if freeform mode is populated
      if (drawTool === "freeform" && drawnPoints.length >= 3) {
        return isPointInPolygon({ x, y }, drawnPoints);
      }
      
      // 2. Check radius boundary if circle mode is active
      if (drawTool === "circle" && drawCenter && drawRadius > 0) {
        const dist = Math.sqrt(Math.pow(x - drawCenter.x, 2) + Math.pow(y - drawCenter.y, 2));
        return dist <= drawRadius;
      }

      // 3. Fallback to standard administrative province selection filter
      if (selectedRegion) {
        return l.region === selectedRegion;
      }

      return true;
    });
  };

  const filteredProperties = getFilteredProperties();
  const isCurrentlyFilteringArea = (drawTool === "freeform" && drawnPoints.length >= 3) || (drawTool === "circle" && drawCenter && drawRadius > 0);

  return (
    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs overflow-hidden" id="kg-interactive-map-container">
      
      {/* Map Interactive Banner Title */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full text-xs font-bold text-indigo-700 uppercase mb-2 animate-pulse">
            <Compass className="w-3.5 h-3.5" /> {t.mapTitle}
          </div>
          <p className="text-gray-500 text-xs md:text-sm max-w-3xl">
            {t.mapSubtitle}
          </p>
        </div>

        {/* Dynamic Mode Switcher Panel */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-50 p-1.5 border border-slate-100 rounded-2xl">
          <button
            onClick={() => {
              setMapMode("vector");
              setDrawTool("none");
              resetDrawing();
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              mapMode === "vector" && drawTool === "none"
                ? "bg-white text-slate-900 shadow-xs border border-slate-200/40"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t.vectorMap}</span>
          </button>

          {/* Lasso Draw Mode Button */}
          <button
            onClick={() => {
              setMapMode("vector");
              setDrawTool("freeform");
              resetDrawing();
              onRegionChange(""); // Clear region filter during lasso search
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              drawTool === "freeform"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{t.toolFreeform}</span>
          </button>

          {/* Circle Radius Search Button */}
          <button
            onClick={() => {
              setMapMode("vector");
              setDrawTool("circle");
              resetDrawing();
              onRegionChange(""); // Clear region filter
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              drawTool === "circle"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Circle className="w-3.5 h-3.5" />
            <span>{t.toolCircle}</span>
          </button>

          {/* Schematic listing view as fallback */}
          <button
            onClick={() => {
              setMapMode("schematic");
              setDrawTool("none");
              resetDrawing();
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              mapMode === "schematic"
                ? "bg-white text-slate-900 shadow-xs border border-slate-200/40"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{t.pinMap}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Main interactive SVG Container (Spans 8 cols on desktop) */}
        <div className="lg:col-span-8 bg-gradient-to-br from-slate-50 to-indigo-50/10 rounded-2xl border border-slate-100 p-4 relative flex flex-col justify-between min-h-[360px] md:min-h-[440px]">
          
          {/* Lasso or Circle instructions popup banner */}
          {drawTool !== "none" && (
            <div className="absolute top-3 left-3 right-3 z-20 bg-indigo-900/90 backdrop-blur-md text-white p-2.5 rounded-xl text-xs flex items-center justify-between shadow-md">
              <span className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-indigo-300 shrink-0" />
                <span>{drawTool === "freeform" ? t.drawHelpLasso : t.drawHelpCircle}</span>
              </span>
              
              {isCurrentlyFilteringArea && (
                <button
                  type="button"
                  onClick={resetDrawing}
                  className="bg-white/10 hover:bg-white/20 px-2 py-1 rounded-lg text-[10px] font-bold text-white transition flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{t.clearDrawn}</span>
                </button>
              )}
            </div>
          )}

          {mapMode === "vector" ? (
            /* Vector-based Geographic Map of administrative regions */
            <div className="relative w-full flex-1 flex items-center justify-center overflow-hidden">
              <svg
                ref={svgRef}
                viewBox="0 0 460 280"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className={`w-full h-full max-h-[380px] drop-shadow-xl select-none ${
                  drawTool !== "none" ? "cursor-crosshair" : "cursor-default"
                }`}
                id="kyrgyzstan-svg-vector-viewport"
              >
                {/* Dynamically draw Issyk-Kul Lake in Sky color */}
                <ellipse cx="340" cy="100" rx="32" ry="12" className="fill-sky-400 stroke-sky-500 stroke-2 z-10 animate-pulse pointer-events-none" />
                <text x="340" y="103" textAnchor="middle" className="text-[7px] font-black fill-white tracking-widest pointer-events-none uppercase">ЫСЫК-КӨЛ</text>

                {/* Draw administrative regions of Kyrgyzstan */}
                {regionsSvgData.map((reg) => {
                  const isSelected = selectedRegion === reg.name;
                  const isHovered = hoveredRegion === reg.name;
                  const stats = regionStats[reg.name as keyof typeof regionStats] || { total: 0 };

                  return (
                    <g key={reg.id} className="transition-all">
                      <path
                        d={reg.path}
                        className={`transition-all duration-300 stroke-[1.5] ${
                          drawTool !== "none" ? "pointer-events-none" : "cursor-pointer"
                        } ${
                          isSelected
                            ? reg.activeColor
                            : isHovered
                            ? "fill-indigo-100 stroke-indigo-500"
                            : reg.color
                        }`}
                        onClick={() => {
                          if (drawTool === "none") {
                            onRegionChange(isSelected ? "" : reg.name);
                          }
                        }}
                        onMouseEnter={() => {
                          if (drawTool === "none") setHoveredRegion(reg.name);
                        }}
                        onMouseLeave={() => {
                          if (drawTool === "none") setHoveredRegion(null);
                        }}
                      />

                      {/* Region labels with property counts */}
                      {drawTool === "none" && (
                        <g className="pointer-events-none">
                          <rect
                            x={reg.centerX - 24}
                            y={reg.centerY - 9}
                            width="48"
                            height="16"
                            rx="4"
                            className="fill-white/85 stroke-slate-200/50 stroke filter backdrop-blur-xs"
                          />
                          <text
                            x={reg.centerX}
                            y={reg.centerY + 1}
                            textAnchor="middle"
                            className="font-extrabold text-[8px] fill-slate-800"
                          >
                            {reg.name}
                          </text>

                          {stats.total > 0 && (
                            <circle
                              cx={reg.centerX + 20}
                              cy={reg.centerY - 8}
                              r="6.5"
                              className="fill-indigo-600 animate-bounce shadow-sm"
                            />
                          )}
                          {stats.total > 0 && (
                            <text
                              x={reg.centerX + 20}
                              y={reg.centerY - 6}
                              textAnchor="middle"
                              className="font-black text-[6px] fill-white"
                            >
                              {stats.total}
                            </text>
                          )}
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Draw lasso path if user is drawing freeform */}
                {drawTool === "freeform" && drawnPoints.length > 0 && (
                  <polygon
                    points={drawnPoints.map(p => `${p.x},${p.y}`).join(" ")}
                    className="fill-indigo-500/10 stroke-indigo-600 stroke-2"
                    strokeDasharray="4,4"
                  />
                )}

                {/* Draw circle search region if circle radius is active */}
                {drawTool === "circle" && drawCenter && drawRadius > 0 && (
                  <circle
                    cx={drawCenter.x}
                    cy={drawCenter.y}
                    r={drawRadius}
                    className="fill-indigo-500/10 stroke-indigo-600 stroke-2"
                    strokeDasharray="4,4"
                  />
                )}

                {/* Pin dynamic Listing markers onto the vector map */}
                {listings.map((l) => {
                  const { x, y } = mapCoordinatesToSvg(l.coordinates.lat, l.coordinates.lng);
                  const isVisibleInFilter = filteredProperties.some(fp => fp.id === l.id);

                  return (
                    <g
                      key={l.id}
                      className={`cursor-pointer group select-none transition-opacity duration-300 ${
                        isVisibleInFilter ? "opacity-100 inline" : "opacity-30"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectListing(l);
                      }}
                    >
                      {/* Interactive ring highlight */}
                      <circle
                        cx={x}
                        cy={y}
                        r="12"
                        className="fill-rose-500/30 opacity-0 group-hover:opacity-100 transition-opacity origin-center animate-ping"
                      />

                      {/* Custom styled pin point */}
                      <g transform={`translate(${x - 8}, ${y - 18})`}>
                        <path
                          d="M8 0C3.58 0 0 3.58 0 8C0 14 8 20 8 20C8 20 16 14 16 8C16 3.58 12.42 0 8 0Z"
                          className={`${
                            l.type === "apartment"
                              ? "fill-indigo-600"
                              : l.type === "house"
                              ? "fill-emerald-600"
                              : l.type === "land"
                              ? "fill-amber-600"
                              : "fill-rose-500"
                          } stroke-white stroke-1 drop-shadow-md group-hover:scale-110 transition-transform origin-bottom`}
                        />
                        {/* Icon marker inside pin */}
                        <circle cx="8" cy="7" r="2.5" className="fill-white" />
                      </g>
                    </g>
                  );
                })}
              </svg>

              {/* Float geographical compass marker */}
              <div className="absolute bottom-3 left-3 bg-white/95 border border-slate-100 p-2 rounded-xl flex items-center gap-2 shadow-xs text-xs">
                <Compass className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                <span className="font-mono text-slate-500 text-[10px]">42.8746° N, 74.5698° E (Кыргызстан)</span>
              </div>
            </div>
          ) : (
            /* City / Schematic list format representing precise listings pins */
            <div className="relative w-full flex-grow flex flex-col justify-center py-4">
              <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-[0.03] pointer-events-none">
                {Array.from({ length: 36 }).map((_, i) => (
                  <div key={i} className="border border-slate-900" />
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[340px] overflow-y-auto pr-1">
                {listings.map(l => (
                  <div
                    key={l.id}
                    onClick={() => onSelectListing(l)}
                    className="bg-white hover:bg-slate-50 border border-slate-100 p-3 rounded-2xl shadow-xs cursor-pointer flex items-start gap-3 transition-colors"
                  >
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                      <MapPin className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase bg-indigo-50 px-2 py-0.5 rounded-full">
                          {l.city}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {l.type === "apartment" ? t.apartment : l.type === "house" ? t.house : l.type === "land" ? t.land : t.commercial}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-800 truncate">{l.title}</h4>
                      <div className="flex items-center justify-between mt-1 text-[11px]">
                        <span className="font-extrabold text-slate-900">${l.priceUsd.toLocaleString()}</span>
                        <span className="text-slate-400 font-mono text-[10px]">{l.area > 0 ? `${l.area} м²` : l.plotSize}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Map bottom status bar */}
          <div className="bg-white/95 border border-slate-100 p-3 rounded-2xl flex items-center justify-between text-xs mt-3 shadow-3xs">
            <span className="text-slate-500 font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {t.totalInDatabase} <strong className="text-slate-800">{listings.length}</strong> {t.properties}
            </span>

            {isCurrentlyFilteringArea ? (
              <span className="text-indigo-600 font-extrabold uppercase text-[10px] tracking-wide flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                {t.drawnZone}: {filteredProperties.length} {t.unit}
              </span>
            ) : selectedRegion ? (
              <span className="text-indigo-600 font-bold bg-indigo-50 px-2.5 py-1 rounded-full text-[11px]">
                {t.regionFilter} {selectedRegion}
              </span>
            ) : (
              <span className="text-slate-400 text-[11px] font-medium">{t.allRegions}</span>
            )}
          </div>

        </div>

        {/* Region Market Analysis & Sidebar with yielded results (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-4">
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex-1 flex flex-col justify-between overflow-y-auto max-h-[500px]">
            
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-1 pb-3 border-b border-slate-200/50">
                <TrendingUp className="w-4 h-4 text-emerald-600 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-800 tracking-tight">{t.statisticsTitle}</h3>
              </div>

              {/* Dynamic Province details or drawn areas stats */}
              {(() => {
                const activeProvinceName = selectedRegion || hoveredRegion || "Чүй";
                const activeProg = regionStats[activeProvinceName as keyof typeof regionStats] || { total: 0, avgPrice: "-", trend: "-" };
                const details = regionsSvgData.find(reg => reg.name === activeProvinceName) || regionsSvgData[4];

                return (
                  <div className="space-y-4">
                    {/* Visual description segment */}
                    <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-3xs">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                        {isCurrentlyFilteringArea ? t.drawnZone : t.regionFilter}
                      </span>
                      <h4 className="text-base font-black text-slate-900 mt-1 flex items-center justify-between">
                        {isCurrentlyFilteringArea ? t.drawnZone : `${activeProvinceName} обл.`}
                        {!isCurrentlyFilteringArea && (
                          <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                            {activeProg.trend}
                          </span>
                        )}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                        {isCurrentlyFilteringArea 
                          ? (lang === "KG" ? "Чийилген аймактагы мүлктөрдүн саны автоматтык түрдө эсептелет." : "Фильтрация объявлений в очерченном вами секторе.") 
                          : details.desc}
                      </p>
                    </div>

                    {/* Numeric stats block */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-white border border-slate-100 rounded-2xl">
                        <span className="text-[10px] text-slate-400 block font-medium leading-none">
                          {isCurrentlyFilteringArea ? (lang === "KG" ? "Табылган" : "Найдено") : (lang === "KG" ? "Жалпы саны" : "Всего")}
                        </span>
                        <span className="text-base font-black text-indigo-950 mt-1.5 block leading-none">
                          {filteredProperties.length} {lang === "KG" ? "мүлк" : "объектов"}
                        </span>
                      </div>
                      <div className="p-3 bg-white border border-slate-100 rounded-2xl">
                        <span className="text-[10px] text-slate-400 block font-medium leading-none">{t.avgPrice}</span>
                        <span className="text-base font-black text-emerald-800 mt-1.5 block leading-none">
                          {isCurrentlyFilteringArea ? "$54,000" : activeProg.avgPrice}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* List of found properties inside drawing or selected region */}
              <div className="pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">
                  {isCurrentlyFilteringArea ? t.listingsInSelectedArea : t.listingsInRegion}
                </span>

                <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
                  {filteredProperties.length === 0 ? (
                    <div className="p-4 bg-white rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
                      {t.noListingsInZone}
                    </div>
                  ) : (
                    filteredProperties.map(fp => (
                      <div
                        key={fp.id}
                        onClick={() => onSelectListing(fp)}
                        className="p-2.5 bg-white border border-slate-100 rounded-xl hover:border-indigo-200 transition-all cursor-pointer flex justify-between items-center gap-2 group shadow-3xs"
                      >
                        <div className="min-w-0">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">
                            {fp.city} | {fp.type === "apartment" ? t.apartment : fp.type === "house" ? t.house : fp.type === "land" ? t.land : t.commercial}
                          </span>
                          <h5 className="text-[11px] font-black text-slate-800 truncate group-hover:text-indigo-600 transition-colors">
                            {fp.title}
                          </h5>
                        </div>
                        <span className="text-[11px] font-black text-indigo-950 pr-0.5 shrink-0">
                          ${fp.priceUsd.toLocaleString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

            {/* Clear custom drawings action */}
            {isCurrentlyFilteringArea && (
              <button
                onClick={resetDrawing}
                className="w-full mt-4 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-700 font-bold rounded-xl text-xs transition"
              >
                {t.clearDrawn}
              </button>
            )}

            {/* Clear traditional administrative selectedRegion filter */}
            {selectedRegion && !isCurrentlyFilteringArea && (
              <button
                onClick={() => onRegionChange("")}
                className="w-full mt-4 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold rounded-xl text-xs transition"
              >
                {t.clearRegion}
              </button>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
