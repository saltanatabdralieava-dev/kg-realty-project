import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquareCode, Send, X, ShieldAlert, CheckCircle, Clock } from "lucide-react";
import { Listing, ChatMessage, ChatSession } from "../types";

interface DirectChatPanelProps {
  listing: Listing;
  isOpen: boolean;
  onClose: () => void;
  buyerId?: string;
  buyerName?: string;
}

export default function DirectChatPanel({
  listing,
  isOpen,
  onClose,
  buyerId = "buyer-9922", // Default simulated buyer id (can be customized via input or verified ID)
  buyerName = "Сиз / Издөөчү"
}: DirectChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typedMessage, setTypedMessage] = useState("");
  const [customBuyerName, setCustomBuyerName] = useState("");
  const [isJoined, setIsJoined] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch chat session immediately upon loading and set up interval
  const fetchChatMessages = async () => {
    try {
      const res = await fetch(`/api/chats/${listing.id}/${buyerId}`);
      if (res.ok) {
        const data: ChatSession = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Failed to fetch direct messages:", err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchChatMessages();
      // Establish 4-second interval polling for real active communication
      pollingRef.current = setInterval(fetchChatMessages, 4000);
    }

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [isOpen, listing.id, buyerId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;

    const currentMsg = typedMessage.trim();
    setTypedMessage("");
    setIsLoading(true);

    // Optimistically load locally to feel ultra fast
    const optimisticMsg: ChatMessage = {
      id: `opt-${Date.now()}`,
      senderId: buyerId,
      senderName: customBuyerName || buyerName,
      text: currentMsg,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, optimisticMsg]);

    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          buyerId,
          buyerName: customBuyerName || buyerName,
          sellerId: listing.sellerId,
          senderId: buyerId,
          senderName: customBuyerName || buyerName,
          text: currentMsg
        })
      });

      if (!res.ok) {
        throw new Error();
      }

      const data: ChatSession = await res.json();
      setMessages(data.messages);
    } catch (err) {
      console.error("Direct send failure:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-end">
      
      {/* Background slide backdrop */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-3xs" onClick={onClose} />

      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 220 }}
        className="relative bg-white h-full w-full max-w-md shadow-2xl flex flex-col justify-between border-l border-slate-100 z-10"
      >
        
        {/* Chat Header */}
        <div className="bg-slate-900 text-white p-4.5 flex items-center justify-between border-b border-indigo-950 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50/10 border border-white/10 rounded-xl">
              <MessageSquareCode className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">ТҮЗ БАЙЛАНЫШУУ</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <h3 className="text-sm font-bold truncate max-w-[200px]">{listing.sellerName} (Сатуучу)</h3>
              <p className="text-[9px] text-slate-400 truncate max-w-[200px]">{listing.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Listing Mini Detail Card */}
        <div className="p-3.5 bg-indigo-50/50 border-b border-gray-100 flex items-center justify-between text-xs shrink-0">
          <div className="min-w-0 flex-1">
            <span className="text-[10px] text-indigo-600 font-bold block">{listing.city} ш., {listing.region} обл.</span>
            <span className="font-semibold text-gray-700 truncate block mt-0.5">{listing.title}</span>
          </div>
          <div className="text-right pl-3 shrink-0">
            <span className="text-sm font-black text-indigo-950">${listing.priceUsd.toLocaleString()}</span>
            <span className="text-[10px] text-gray-400 block">~{(listing.priceUsd * 89).toLocaleString()} сом</span>
          </div>
        </div>

        {/* Dynamic Name Joiner (Optional Custom Name set step) */}
        {!isJoined && !customBuyerName ? (
          <div className="p-6 bg-slate-50 border-b border-gray-100 space-y-4 shrink-0">
            <div>
              <h4 className="text-xs font-bold text-slate-700">Атыңызды көрсөтүп чатка кириңиз</h4>
              <p className="text-[10px] text-gray-400 mt-0.5">Сатуучу сизге саламдашуу үчүн атыңызды жазыңыз:</p>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Мисалы: Элдар Кожоев"
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (typedMessage.trim()) {
                    setCustomBuyerName(typedMessage.trim());
                    setTypedMessage("");
                    setIsJoined(true);
                  } else {
                    setIsJoined(true);
                  }
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition"
              >
                Кирүү
              </button>
            </div>
          </div>
        ) : null}

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
          <div className="bg-indigo-50/80 p-3 rounded-2xl border border-indigo-100/50 text-[11px] text-indigo-900 leading-relaxed max-w-sm mx-auto mb-1 flex items-start gap-2">
            <Clock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5 animate-spin" />
            <span>
              Бул түз баарлашуу куралы. Сатуучунун мүчөлүк <strong>ID номери {listing.sellerId}</strong>. Бул жакта жазган суроолоруңуз коопсуз түрдө сатуучунун жеке кутусуна токтоосуз түшөт.
            </span>
          </div>

          {messages.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
                💬
              </div>
              <h4 className="text-xs font-bold text-gray-500">Бул сатуучу менен сүйлөшүү азырынча жок</h4>
              <p className="text-[10px] text-gray-400 max-w-[200px] mx-auto">Каалаган сунуш, соодалашуу же укуктук документтерди суроо үчүн биринчи билдирүүнү жазыңыз.</p>
            </div>
          ) : (
            messages.map((m, idx) => {
              const isMe = m.senderId === buyerId;
              return (
                <div key={idx} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl p-3 text-xs ${
                    isMe 
                      ? "bg-indigo-600 text-white rounded-tr-none" 
                      : "bg-white border border-gray-100 text-gray-800 rounded-tl-none shadow-3xs"
                  }`}>
                    {!isMe && (
                      <span className="font-black text-[9px] text-indigo-700 uppercase tracking-wide block mb-1">
                        {m.senderName}
                      </span>
                    )}
                    <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                    <span className={`text-[8px] mt-1 block text-right ${isMe ? "text-indigo-200" : "text-gray-400"}`}>
                      {new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Send Input Panel */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 bg-white flex gap-2 shrink-0">
          <input
            type="text"
            value={typedMessage}
            onChange={(e) => setTypedMessage(e.target.value)}
            placeholder="Кабарлама жазыңыз..."
            className="flex-1 bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
          />
          <button
            type="submit"
            disabled={!typedMessage.trim()}
            className={`p-2.5 rounded-xl flex items-center justify-center transition shrink-0 ${
              typedMessage.trim()
                ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                : "bg-gray-100 text-gray-450 cursor-not-allowed"
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </motion.div>
    </div>
  );
}
