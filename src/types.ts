export interface ListingImage {
  url: string;
  labelKg: string;
  labelRu: string;
}

export interface LandmarkDistance {
  nameKg: string;
  nameRu: string;
  minutes: number;
  type: "walking" | "driving" | "transit";
}

export interface AIAssessment {
  status: "bargain" | "fair" | "premium";
  score: number;
  rationaleKg: string;
  rationaleRu: string;
}

export interface ComfortScores {
  walkability: number;
  ecology: number;
  safety: number;
  infrastructure: number;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  type: "apartment" | "house" | "land" | "commercial";
  dealType: "sale" | "rent";
  priceUsd: number;
  priceKgs: number;
  city: string;
  region: "Чүй" | "Ош" | "Жалал-Абад" | "Ысык-Көл" | "Нарын" | "Талас" | "Баткен";
  address: string;
  rooms: number;
  area: number;
  plotSize: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  sellerWhatsapp: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  imageTheme: string;
  dateAdded: string;
  viewsCount?: number;
  negotiationsCount?: number;
  isActual?: boolean;
  isUrgent?: boolean;
  images?: ListingImage[];
  advantages?: string[];
  advantagesRu?: string[];
  locationFeatures?: string[];
  locationFeaturesRu?: string[];
  heatingType?: string;
  heatingTypeRu?: string;
  hasGas?: boolean;
  landmarks?: LandmarkDistance[];
  aiAssessment?: AIAssessment;
  comfortScores?: ComfortScores;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  service: string;
  paid: boolean;
  paymentId: string;
  type: "seller" | "buyer";
  dateRegistered: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  listingId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  messages: ChatMessage[];
  listingTitle?: string;
  listingPrice?: number;
  listingCity?: string;
}

export const KYRGYZSTAN_REGIONS = [
  { id: "chuy", name: "Чүй", capital: "Бишкек", color: "from-blue-500 to-indigo-600", path: "chuy_path_placeholder" },
  { id: "osh", name: "Ош", capital: "Ош шаары", color: "from-amber-500 to-orange-600", path: "osh_path_placeholder" },
  { id: "jalalabad", name: "Жалал-Абад", capital: "Жалал-Абад", color: "from-emerald-500 to-teal-600", path: "jalalabad_path_placeholder" },
  { id: "yssykkul", name: "Ысык-Көл", capital: "Каракол", color: "from-cyan-500 to-blue-600", path: "yssykkul_path_placeholder" },
  { id: "naryn", name: "Нарын", capital: "Нарын шаары", color: "from-red-500 to-rose-600", path: "naryn_path_placeholder" },
  { id: "talas", name: "Талас", capital: "Талас шаары", color: "from-purple-500 to-fuchsia-600", path: "talas_path_placeholder" },
  { id: "batken", name: "Баткен", capital: "Баткен шаары", color: "from-pink-500 to-rose-600", path: "batken_path_placeholder" }
] as const;
