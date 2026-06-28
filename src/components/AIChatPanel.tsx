import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { Send, Sparkles, MessageSquare, AlertCircle } from "lucide-react";

interface AIChatPanelProps {
  portal: "volunteer" | "organization";
  onTriggerQuiz?: () => void;
  onSelectCategory?: (category: string) => void;
}

export default function AIChatPanel({ portal, onTriggerQuiz, onSelectCategory }: AIChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial welcome message based on selected portal
  useEffect(() => {
    if (portal === "volunteer") {
      setMessages([
        {
          sender: "ai",
          text: "สวัสดีครับน้อง ๆ ยินดีต้อนรับสู่เว็บก้าวจิตอาสานะครับ พี่ชื่อ 'พี่ก้าวอาสา' ยินดีที่จะช่วยหาพิกัดงาน แนะนำการเก็บเวลาสะสมอัดเลเวล และเตรียมเล่มพอร์ตโฟลิโอ TCAS ยื่นคณะในฝันของน้อง ๆ อย่างมีความสุขเลยน้าาา อยากคุยเรื่องไหนบอกพี่ได้เลยครับ! 🌳📚🎒",
          timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } else {
      setMessages([
        {
          sender: "ai",
          text: "กราบเรียนเชิญทางหน่วยงานและคุณลูกค้าทุกท่านครับ กระผมเป็น 'ระบบผู้ช่วยก้าวอาสา' ประจำระบบจัดการส่วนหลังบ้าน ยินดีให้คำแนะนำในการร่างและปรับแต่งคำโปรโมตกิจกรรมเพื่อให้ดึงดูดใจวัยรุ่น ตรวจเช็กมาตรฐานเกณฑ์คุณภาพข้อมูล (DQC) รวมถึงสกัดข้อมูลเอกสารดิบให้เป็นระเบียบพร้อมเผยแพร่ครับผม มีสิ่งใดให้ผมช่วยเหลือแจ้งเข้ามาได้เลยครับ 💼🤝",
          timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    }
  }, [portal]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Quick preset options
  const volunteerPresets = [
    { text: "🧠 เริ่มทำควิซค้นหาตัวเอง", action: () => onTriggerQuiz?.() },
    { text: "🌱 กิจกรรมสายสิ่งแวดล้อมมีอะไรบ้าง?", action: () => onSelectCategory?.("สิ่งแวดล้อม") },
    { text: "🎓 สะสมชั่วโมงเอาไปใช้ทำอะไรได้บ้าง?", query: "สะสมชั่วโมงจิตอาสาเอาไปใช้ยื่น TCAS หรือทำอะไรได้บ้างครับพี่ก้าว" },
    { text: "✅ เกียรติบัตรแท้ 100% คืออะไร?", query: "ระบบการันตีเกียรติบัตรแท้ 100% และความปลอดภัยของกิจกรรมก้าวจิตอาสายังไงบ้างครับ" }
  ];

  const organizationPresets = [
    { text: "✍️ ขอคำแนะนำเขียนโพสต์ดึงดูดเด็กวัยรุ่น", query: "มีทริคเด็ด ๆ หรือหลักการเขียนคำโฆษณากิจกรรมจิตอาสายังไงให้เด็กวัยรุ่นยุคนี้แย่งกันสมัครจนสล็อตเต็มบ้างครับ?" },
    { text: "📊 เช็ก 7 หัวข้อเกณฑ์ข้อมูลมาตรฐานมีอะไรบ้าง?", query: "เกณฑ์ตรวจสอบคุณภาพข้อมูล (Data Quality Control) 7 ข้อสำคัญของระบบก้าวจิตอาสาสุภาพมีอะไรบ้างครับ" },
    { text: "💡 ช่วยร่างข่าวกิจกรรมปลูกป่าชายเลนให้หน่อย", query: "ช่วยร่างและเกลาข่าวจัดกิจกรรม 'ปลูกป่าโกงกางอนุรักษ์ธรรมชาติเลนชายฝั่งบางขุนเทียน วันเสาร์หน้า รับ 30 คน สะสม 6 ชม.' ให้โดนใจวัยรุ่นหน่อยครับ" }
  ];

  const presets = portal === "volunteer" ? volunteerPresets : organizationPresets;

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      // Map frontend history to API format
      const historyPayload = messages.map(m => ({
        sender: m.sender === "user" ? "user" : "ai",
        text: m.text
      }));

      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          portal: portal
        })
      });

      if (!response.ok) {
        throw new Error("API call failed");
      }

      const data = await response.json();
      
      const aiMsg: ChatMessage = {
        sender: "ai",
        text: data.text,
        timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
      };
      
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMsg: ChatMessage = {
        sender: "ai",
        text: "ขออภัยด้วยครับผม เกิดข้อขัดข้องชั่วคราวในการต่อสายคุยกับระบบ AI สมองกลก้าวอาสา คุณสามารถพิมพ์ทดสอบซ้ำหรือใช้ฟีเจอร์เกลาข้อความ/ระบบควิซที่มีฟังก์ชันจำลองความปลอดภัยรองรับอยู่ได้ทันทีเลยครับผม 🙏",
        timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      id={`ai-chat-panel-${portal}`}
      className="flex flex-col h-[550px] bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-xl overflow-hidden"
    >
      {/* Chat Header */}
      <div className="bg-slate-800 p-4 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center ${portal === "volunteer" ? "bg-emerald-500" : "bg-indigo-500"} shadow-lg animate-pulse`}>
            <Sparkles className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <h4 className="font-sans font-semibold text-sm">
              {portal === "volunteer" ? "พี่ก้าวอาสา (Core AI)" : "ระบบก้าวอาสา (Smart Helper)"}
            </h4>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping"></span>
              ประมวลผลสมองกลอัจฉริยะแบบ Real-Time
            </span>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-mono bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800">
          GEMINI-3.5
        </span>
      </div>

      {/* Messages list */}
      <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-950/60 scrollbar-thin">
        {messages.map((m, idx) => (
          <div 
            key={idx} 
            className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] text-slate-500 font-medium">
                {m.sender === "user" ? "คุณ" : portal === "volunteer" ? "พี่ก้าวอาสา" : "ผู้ช่วยก้าวอาสา"}
              </span>
              <span className="text-[9px] text-slate-600">
                {m.timestamp}
              </span>
            </div>
            <div 
              className={`max-w-[85%] text-xs rounded-2xl p-3.5 leading-relaxed whitespace-pre-line shadow-sm border ${
                m.sender === "user" 
                  ? "bg-indigo-600 text-white border-indigo-500 rounded-tr-none" 
                  : "bg-slate-850 text-slate-100 border-slate-850 rounded-tl-none"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex flex-col items-start">
            <span className="text-[10px] text-slate-500 mb-1">AI กำลังวิเคราะห์ความคิด...</span>
            <div className="bg-slate-850 border border-slate-800 text-slate-300 text-xs rounded-2xl rounded-tl-none p-3.5 flex items-center gap-2">
              <div className="flex space-x-1">
                <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce delay-100"></div>
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-bounce delay-200"></div>
                <div className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-bounce delay-300"></div>
              </div>
              <span className="font-mono text-[10px] text-slate-400">ประมวลผลคำตอบ...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Preset Action Tags */}
      <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
        {presets.map((preset, i) => (
          <button
            key={i}
            id={`preset-btn-${i}`}
            className="text-[11px] bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700/80 hover:border-slate-600 px-2.5 py-1 rounded-lg transition-colors cursor-pointer text-left"
            onClick={() => {
              if (preset.action) {
                preset.action();
              } else if (preset.query) {
                handleSendMessage(preset.query);
              }
            }}
          >
            {preset.text}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={portal === "volunteer" ? "ถามพี่ก้าวเรื่องงานจิตอาสา, TCAS พอร์ต..." : "พิมพ์ให้ AI ช่วยเขียนคำโปรโมต หรือพิมพ์สอบถาม..."}
          className="flex-grow bg-slate-950 text-white placeholder-slate-500 text-xs px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500 transition-colors"
          disabled={isLoading}
        />
        <button
          type="submit"
          id="btn-send-message"
          className={`p-2.5 rounded-xl ${input.trim() ? "bg-indigo-600 hover:bg-indigo-500 text-white" : "bg-slate-800 text-slate-500"} transition-colors`}
          disabled={!input.trim() || isLoading}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
