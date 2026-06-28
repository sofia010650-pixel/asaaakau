import React, { useState, useEffect } from "react";
import { Activity, UserPortfolio, QuizQuestion } from "../types";
import ActivityCard from "./ActivityCard";
import { Search, MapPin, Sparkles, Award, Star, Clock, Calendar, CheckCircle, Flame, User, AlertCircle, RefreshCw } from "lucide-react";

interface VolunteerPortalProps {
  activities: Activity[];
  onApplyActivity: (activity: Activity) => void;
  portfolio: UserPortfolio;
  onOpenPortfolio: () => void;
  onUpdateProfile: (name: string, school: string, targetFaculty: string) => void;
  onSelectCategoryExternally?: (category: string) => void;
}

export default function VolunteerPortal({ 
  activities, 
  onApplyActivity, 
  portfolio, 
  onOpenPortfolio,
  onUpdateProfile,
  onSelectCategoryExternally
}: VolunteerPortalProps) {
  
  // Search state
  const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
  const [provinceSearch, setProvinceSearch] = useState("ทั้งหมด");
  const [keywordSearch, setKeywordSearch] = useState("");
  
  // Selected Activity detail slide-over
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  
  // Personality Quiz State
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [quizResult, setQuizResult] = useState<string | null>(null);

  // Profile Edit State
  const [fullName, setFullName] = useState(portfolio.fullName);
  const [school, setSchool] = useState(portfolio.school);
  const [targetFaculty, setTargetFaculty] = useState(portfolio.targetFaculty);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Sync profile edits with parent state
  useEffect(() => {
    setFullName(portfolio.fullName);
    setSchool(portfolio.school);
    setTargetFaculty(portfolio.targetFaculty);
  }, [portfolio]);

  // List of provinces with active events
  const provinces = ["ทั้งหมด", "กรุงเทพมหานคร", "สมุทรปราการ", "ปทุมธานี", "เชียงราย", "ออนไลน์"];

  // Psychological Quiz Questions (Based on user guidelines)
  const quizQuestion: QuizQuestion = {
    id: "q-1",
    question: "วันหยุดเสาร์-อาทิตย์ที่กำลังจะมาถึงนี้ หากเลือกทำกิจกรรมที่รู้สึกฟิตและมีความสุขที่สุด น้อง ๆ จะอยากไปทำสิ่งใดมากที่สุดครับ?",
    options: [
      {
        text: "🌱 ลุยป่าชายเลน ถือจอบขุดหลุมปลูกต้นโกงกาง หรือเก็บขยะพลาสติกฟื้นฟูระบบนิเวศน์ร่วมกับสัตว์ป่า",
        score: "สิ่งแวดล้อม"
      },
      {
        text: "📚 นั่งติวหนังสือ ออกแบบกราฟิกสวย ๆ ทำใบงาน หรือคิดเกมนันทนาการเพื่อสอนเด็กประถมหรือน้องผู้ด้อยโอกาส",
        score: "การศึกษา"
      },
      {
        text: "📦 คัดแยกยา คีย์ข้อมูลตรวจสต็อก แพ็คสิ่งของบริจาคส่งผู้ประสพภัย จัดหมวดหมู่ตู้เอกสารให้เป็นระเบียบเรียบร้อย",
        score: "บริจาค-แพ็คของ"
      },
      {
        text: "🎨 หยิบพู่กันระบายสีกำแพงการ์ตูน เล่นอูคูเลเล่สร้างเสียงดนตรีบำบัดคนแก่ หรือจัดงานนันทนาการเฮฮาตลกขบขัน",
        score: "ศิลปะ-บันเทิง"
      }
    ]
  };

  const handleQuizSubmit = () => {
    if (!quizAnswer) return;
    setQuizResult(quizAnswer);
  };

  const handleApplyQuizResult = (track: string) => {
    let faculty = "";
    switch (track) {
      case "สิ่งแวดล้อม":
        faculty = "คณะวนศาสตร์ / คณะวิทยาศาสตร์สิ่งแวดล้อม";
        break;
      case "การศึกษา":
        faculty = "คณะครุศาสตร์ / คณะศึกษาศาสตร์";
        break;
      case "บริจาค-แพ็คของ":
        faculty = "คณะบริหารธุรกิจ / คณะโลจิสติกส์";
        break;
      case "ศิลปะ-บันเทิง":
        faculty = "คณะศิลปกรรมศาสตร์ / คณะนิเทศศาสตร์";
        break;
    }
    
    onUpdateProfile(fullName, school, faculty);
    setTargetFaculty(faculty);
    setSelectedCategory(track);
    setIsQuizOpen(false);
    setQuizAnswer(null);
    setQuizResult(null);
  };

  // Filter activities dynamically
  const filteredActivities = activities.filter(act => {
    // 1. Category Filter
    const matchCategory = selectedCategory === "ทั้งหมด" || act.category === selectedCategory;
    
    // 2. Province Filter
    const matchProvince = provinceSearch === "ทั้งหมด" || 
      act.location.province.toLowerCase().includes(provinceSearch.toLowerCase());
      
    // 3. Keyword Filter
    const q = keywordSearch.trim().toLowerCase();
    const matchKeyword = q === "" || 
      act.activity_name.toLowerCase().includes(q) ||
      act.summary_thai.toLowerCase().includes(q) ||
      act.location.district.toLowerCase().includes(q) ||
      act.skills_required.some(s => s.toLowerCase().includes(q)) ||
      act.target_faculty.some(f => f.toLowerCase().includes(q));

    return matchCategory && matchProvince && matchKeyword;
  });

  // Safe checks for showing nearby/online suggestions when search returns nothing
  const showSuggestions = filteredActivities.length === 0;
  const onlineActivities = activities.filter(act => act.location.province === "ออนไลน์" || act.category === "การศึกษา");

  // Level Progression Math
  const getLevelInfo = (hours: number) => {
    if (hours < 6) return { name: "ก้าวอาสาฝึกหัด 🌱", level: 1, next: 6, percent: (hours / 6) * 100, color: "text-emerald-600 bg-emerald-50 border-emerald-100" };
    if (hours < 16) return { name: "ก้าวอาสารุ่นพี่ 📚", level: 2, next: 16, percent: ((hours - 6) / 10) * 100, color: "text-violet-600 bg-violet-50 border-violet-100" };
    if (hours < 26) return { name: "ก้าวอาสาสายพิทักษ์ 🛡️", level: 3, next: 26, percent: ((hours - 16) / 10) * 100, color: "text-amber-600 bg-amber-50 border-amber-100" };
    return { name: "ยอดวีรบุรุษก้าวจิตอาสา 👑", level: 4, next: 999, percent: 100, color: "text-rose-600 bg-rose-50 border-rose-100" };
  };

  const levelInfo = getLevelInfo(portfolio.completedHours);

  return (
    <div className="space-y-6">
      
      {/* Gamification Dashboard & User Level Indicator (Bento Featured Style) */}
      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white border-none shadow-md relative overflow-hidden">
        {/* Decorative absolute background symbol (Bento style) */}
        <div className="absolute -right-4 -bottom-4 text-9xl opacity-10 select-none">
          🌿
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          
          {/* User Info & Level */}
          <div className="space-y-3.5 flex-grow">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="bg-white/20 text-white font-bold px-3 py-1 rounded-full text-xs flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-yellow-300 animate-bounce" />
                แนะนำโดยพี่ก้าวอาสา
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/10 text-white">
                ฉายา: {levelInfo.name} (LV.{levelInfo.level})
              </span>
            </div>
            
            <div>
              <h2 className="text-xl md:text-2xl font-black leading-tight">
                สวัสดีครับ! น้อง ๆ ชาวก้าวจิตอาสาสายพลังบวก 🌳
              </h2>
              <p className="text-xs text-emerald-50 opacity-90 mt-1 max-w-xl">
                สะสมกิจกรรมเพื่อเปลี่ยนสังคมให้ดีขึ้น พร้อมสร้างผลงาน E-Portfolio ระดับท็อปเพื่อยื่นเข้าศึกษาต่อและก้าวสู่อนาคตที่สดใสไปด้วยกันน้า!
              </p>
            </div>

            {/* Progress Bar */}
            <div className="max-w-md space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-100 font-medium">ระดับขั้นปัจจุบัน {portfolio.completedHours} ชั่วโมง</span>
                <span className="text-emerald-100 font-bold">
                  {levelInfo.next === 999 ? "เลเวลสูงสุดแล้ว!" : `อีก ${levelInfo.next - portfolio.completedHours} ชม. เพื่ออัปเวล`}
                </span>
              </div>
              <div className="w-full bg-white/25 h-2.5 rounded-full border border-white/10 overflow-hidden">
                <div 
                  className="bg-white h-full rounded-full transition-all duration-500" 
                  style={{ width: `${levelInfo.percent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Portfolio Stats Card (Bento Overlay style) */}
          <div className="bg-black/10 backdrop-blur-sm border border-white/20 p-5 rounded-2xl flex flex-col items-center justify-center min-w-[200px] text-center shadow-inner self-stretch md:self-auto">
            <Award className="w-10 h-10 text-yellow-300 mb-2 animate-pulse" />
            <span className="text-[10px] text-emerald-100 font-bold uppercase tracking-wider">ชั่วโมงสะสมรวมในพอร์ต</span>
            <span className="text-3xl font-black text-white mt-1">{portfolio.completedHours} ชม.</span>
            
            <button
              id="btn-open-portfolio-portal"
              onClick={onOpenPortfolio}
              className="mt-4 w-full bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-all shadow-md cursor-pointer"
            >
              เปิด E-Portfolio ของฉัน
            </button>
          </div>

        </div>
      </div>

      {/* Profile Setting Panel */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <User className="w-4.5 h-4.5 text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-800">ข้อมูลและเป้าหมายการศึกษาของฉัน</h3>
          </div>
          <button
            id="btn-toggle-edit-profile"
            onClick={() => {
              if (isEditingProfile) {
                onUpdateProfile(fullName, school, targetFaculty);
              }
              setIsEditingProfile(!isEditingProfile);
            }}
            className="text-xs text-emerald-600 hover:text-emerald-800 font-bold"
          >
            {isEditingProfile ? "💾 บันทึกข้อมูล" : "✏️ แก้ไขข้อมูลของฉัน"}
          </button>
        </div>

        {isEditingProfile ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-500 font-semibold mb-1">ชื่อ-นามสกุลอาสา</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800"
                placeholder="ระบุชื่อจริง นามสกุล"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 font-semibold mb-1">สถาบันการศึกษา</label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800"
                placeholder="ระบุโรงเรียน หรือสถาบัน"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 font-semibold mb-1">คณะเป้าหมาย (TCAS)</label>
              <input
                type="text"
                value={targetFaculty}
                onChange={(e) => setTargetFaculty(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800"
                placeholder="เช่น คณะครุศาสตร์, คณะสถาปัตยกรรมฯ"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <span className="text-slate-400 block mb-0.5">ชื่อ-นามสกุล</span>
              <span className="font-semibold text-slate-800">{portfolio.fullName || "อาสาสมัครพลังบวก"}</span>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <span className="text-slate-400 block mb-0.5">สถาบันการศึกษา</span>
              <span className="font-semibold text-slate-800">{portfolio.school || "โรงเรียนมัธยมความดีวิทยานุสรณ์"}</span>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <span className="text-slate-400 block mb-0.5">คณะเป้าหมายแนะแนวพอร์ต</span>
              <span className="font-semibold text-emerald-600">{portfolio.targetFaculty || "กดปุ่มทำควิซเพื่อวิเคราะห์และตั้งค่า"}</span>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Psychological Quiz Button Card (Bento Gradient Layout) */}
      <div className="bg-gradient-to-br from-white to-indigo-50/50 rounded-3xl p-6 border border-slate-200/60 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm hover:to-indigo-50 transition-all">
        <div className="flex items-start gap-3">
          <div className="bg-emerald-500 text-white w-10 h-10 rounded-xl flex items-center justify-center shadow-md">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-sm text-slate-800 flex items-center gap-1.5">
              🧠 ควิซวิเคราะห์ตัวตนหาแนวทางที่ใช่ (Smart Personality Matcher)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              ทำคำถามจิตวิทยาสั้น ๆ 1 ข้อ เพื่อวิเคราะห์ตัวตน 4 สายงาน พร้อมแนะนำคณะยื่นพอร์ตรอบ TCAS ได้ตรงสเปกมากที่สุด!
            </p>
          </div>
        </div>
        <button
          id="btn-open-personality-quiz"
          onClick={() => setIsQuizOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-5 py-3 rounded-xl transition-all shadow-sm cursor-pointer whitespace-nowrap self-start md:self-auto"
        >
          🎮 ทำควิซวิเคราะห์ตัวตนเลย!
        </button>
      </div>

      {/* Personality Quiz Dialog Overlay */}
      {isQuizOpen && (
        <div id="quiz-modal-overlay" className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden border border-slate-100">
            {/* Header */}
            <div className="bg-emerald-600 p-4 text-white flex items-center justify-between">
              <h3 className="font-sans font-bold text-sm flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-yellow-300" />
                ควิซวิเคราะห์ตัวตนจิตวิทยาก้าวอาสา
              </h3>
              <button 
                id="btn-close-quiz"
                className="text-white hover:text-emerald-200" 
                onClick={() => {
                  setIsQuizOpen(false);
                  setQuizAnswer(null);
                  setQuizResult(null);
                }}
              >
                ปิด
              </button>
            </div>

            {/* Quiz Content */}
            <div className="p-6">
              {!quizResult ? (
                <div className="space-y-4">
                  <p className="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-100 p-3 rounded-xl">
                    พี่ก้าวแนะแนว: "ลองเลือกคำตอบที่ตรงกับความรู้สึกข้างในของน้องมากที่สุดน้าา เพื่อพี่จะได้จัดงานและคณะที่ตรงความถนัดให้ครับ!"
                  </p>
                  
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                    {quizQuestion.question}
                  </p>

                  <div className="space-y-2.5">
                    {quizQuestion.options.map((opt, i) => (
                      <label 
                        key={i} 
                        className={`flex items-start gap-3 p-3.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                          quizAnswer === opt.score 
                            ? "bg-emerald-50 border-emerald-500 text-emerald-800 font-medium shadow-sm" 
                            : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        <input
                          type="radio"
                          name="quiz-answer"
                          value={opt.score}
                          checked={quizAnswer === opt.score}
                          onChange={() => setQuizAnswer(opt.score)}
                          className="mt-0.5 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>{opt.text}</span>
                      </label>
                    ))}
                  </div>

                  <button
                    id="btn-submit-quiz"
                    onClick={handleQuizSubmit}
                    disabled={!quizAnswer}
                    className={`w-full text-xs font-bold py-3 rounded-xl transition-all ${
                      quizAnswer 
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md" 
                        : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    วิเคราะห์ผลลัพธ์ด่วน ✨
                  </button>
                </div>
              ) : (
                <div className="space-y-5 text-center py-3">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-3xl">
                    {quizResult === "สิ่งแวดล้อม" && "🌱"}
                    {quizResult === "การศึกษา" && "📚"}
                    {quizResult === "บริจาค-แพ็คของ" && "📦"}
                    {quizResult === "ศิลปะ-บันเทิง" && "🎨"}
                  </div>
                  
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wide text-slate-400 block">ยินดีด้วยครับ น้อง ๆ เหมาะสมกับ</span>
                    <h4 className="text-lg font-bold text-slate-800 mt-1">
                      อาสาสมัครสาย [{quizResult === "สิ่งแวดล้อม" && "สายลุย / สิ่งแวดล้อม"}
                      {quizResult === "การศึกษา" && "สายวิชาการ / สร้างสรรค์"}
                      {quizResult === "บริจาค-แพ็คของ" && "สายจัดการ / ออฟฟิศ"}
                      {quizResult === "ศิลปะ-บันเทิง" && "สายศิลปะ / บันเทิง"}]
                    </h4>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs text-left text-slate-600 space-y-2">
                    <p>
                      💡 **จุดเด่นตัวตน:** {quizResult === "สิ่งแวดล้อม" && "คุณรักความท้าทาย อดทน แข็งแกร่ง ชอบลุยกลางแจ้ง รักธรรมชาติ แฟนคลับป่าเขาและสัตว์โลก"}
                      {quizResult === "การศึกษา" && "คุณมีทักษะถ่ายทอดความรู้ ยินดีเป็นผู้แนะแนวทาง รักความถูกต้อง อบอุ่น ใจเย็น เป็นกันเอง"}
                      {quizResult === "บริจาค-แพ็คของ" && "คุณเป็นคนรักความเป็นระเบียบ จัดเก็บสต็อกสินค้าแม่นยำ คล่องตัว ทำงานอย่างเป็นระบบ ไว้วางใจได้"}
                      {quizResult === "ศิลปะ-บันเทิง" && "คุณรักอิสระ มีรสนิยม รักเสียงดนตรี ภาพวาดสีสัน ชอบความบันเทิง นำเสนอความตลกสนุกสนานให้ผู้อื่น"}
                    </p>
                    <p className="text-indigo-700 font-semibold mt-1">
                      🎓 **คณะแนะแนวสำหรับทำพอร์ตยื่น TCAS:** 
                      {quizResult === "สิ่งแวดล้อม" && " คณะเกษตรศาสตร์, คณะวิทยาศาสตร์, คณะวนศาสตร์, เทคโนโลยีสิ่งแวดล้อม"}
                      {quizResult === "การศึกษา" && " คณะครุศาสตร์, คณะศึกษาศาสตร์, คณะมนุษยศาสตร์, อักษรศาสตร์, สังคมสงเคราะห์ฯ"}
                      {quizResult === "บริจาค-แพ็คของ" && " คณะบริหารธุรกิจ, คณะบัญชี, คณะวิศวกรรมการจัดส่ง/โลจิสติกส์, สาธารณสุขฯ"}
                      {quizResult === "ศิลปะ-บันเทิง" && " คณะศิลปกรรมศาสตร์, คณะวิจิตรศิลป์, คณะนิเทศศาสตร์, คณะสถาปัตยกรรมศาสตร์"}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      id="btn-apply-quiz-result"
                      onClick={() => handleApplyQuizResult(quizResult)}
                      className="flex-grow bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-3 rounded-xl transition-colors shadow-sm"
                    >
                      💾 บันทึกเป้าหมายและฟิลเตอร์งานนี้ทันที!
                    </button>
                    <button
                      id="btn-retry-quiz"
                      onClick={() => {
                        setQuizAnswer(null);
                        setQuizResult(null);
                      }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 rounded-xl transition-colors border border-slate-200"
                    >
                      ทำใหม่
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Catalog Filtering Grid (Bento Grid Style) */}
      <div className="space-y-4">
        <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
          <Search className="w-5 h-5 text-emerald-600 animate-pulse" />
          ค้นหากิจกรรมเก็บชั่วโมงสะสมพอร์ตโฟลิโอ
        </h3>

        {/* Filters Panel Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
          
          {/* Row 1: Location Province Dropdown & Keyword Search */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3">
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">พิกัด/พื้นที่จัดงาน</label>
              <div className="relative">
                <select
                  value={provinceSearch}
                  onChange={(e) => setProvinceSearch(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 appearance-none cursor-pointer"
                >
                  {provinces.map((prov, idx) => (
                    <option key={idx} value={prov}>{prov}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-3.5 text-slate-400 pointer-events-none text-[10px]">▼</div>
              </div>
            </div>

            <div className="md:col-span-9">
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">คำค้นหาหลัก (เช่น วาดภาพ, สอนหนังสือ, BTS, คณะ)</label>
              <div className="relative">
                <input
                  type="text"
                  value={keywordSearch}
                  onChange={(e) => setKeywordSearch(e.target.value)}
                  placeholder="ค้นหาชื่อกิจกรรม ทักษะ คณะเป้าหมาย หรือแท็กต่าง ๆ..."
                  className="w-full text-xs border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder-slate-450"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Row 2: Category Filters Tabs */}
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2.5">หมวดหมู่กิจกรรมจิตอาสา</span>
            <div className="flex flex-wrap gap-2">
              {["ทั้งหมด", "สิ่งแวดล้อม", "การศึกษา", "บริจาค-แพ็คของ", "ศิลปะ-บันเทิง"].map((cat, i) => (
                <button
                  key={i}
                  id={`cat-filter-btn-${cat}`}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-4 py-2.5 rounded-xl border font-bold cursor-pointer transition-all duration-200 ${
                    selectedCategory === cat 
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-sm" 
                      : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  {cat === "ทั้งหมด" ? "🌟 ทั้งหมด" : null}
                  {cat === "สิ่งแวดล้อม" ? "🌱 สิ่งแวดล้อม" : null}
                  {cat === "การศึกษา" ? "📚 การศึกษา" : null}
                  {cat === "บริจาค-แพ็คของ" ? "📦 บริจาค-แพ็คของ" : null}
                  {cat === "ศิลปะ-บันเทิง" ? "🎨 ศิลปะ-บันเทิง" : null}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Activities Listing Container */}
        {showSuggestions ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-slate-400 mx-auto animate-bounce" />
            <div>
              <h4 className="font-sans font-bold text-sm text-slate-800">
                ไม่พบกิจกรรมจิตอาสาตรงกับพิกัด "{provinceSearch}" หรือคำค้นนี้ครับ
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                พี่ก้าวแนะนำให้ลองขยับขยายพื้นที่หาแบบ **กิจกรรมรูปแบบออนไลน์ (WFH)** ทำได้จากที่บ้าน สะสมชั่วโมงพอร์ตสะดวกรวดเร็ว หรือเลือกหมวดหมู่อื่นเพื่อสะสมบุญความดีน้า!
              </p>
            </div>
            
            <div className="pt-4 border-t border-slate-200 max-w-lg mx-auto">
              <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700 block mb-3">
                🌱 แนะนำกิจกรรมออนไลน์ และกิจกรรมยอดฮิตสำหรับน้อง ๆ:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
                {onlineActivities.map((act) => (
                  <div 
                    key={act.id}
                    onClick={() => setSelectedActivity(act)}
                    className="p-3 bg-white border border-slate-100 rounded-xl hover:border-slate-300 transition-all cursor-pointer flex justify-between items-center gap-2"
                  >
                    <div>
                      <h5 className="font-semibold text-xs text-slate-800 truncate max-w-[150px]">{act.activity_name}</h5>
                      <span className="text-[10px] text-indigo-600 font-bold">+{act.hours_earned} ชั่วโมง • {act.location.province}</span>
                    </div>
                    <span className="text-xs">➡️</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              id="btn-reset-filters"
              onClick={() => {
                setProvinceSearch("ทั้งหมด");
                setSelectedCategory("ทั้งหมด");
                setKeywordSearch("");
              }}
              className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
            >
              🔄 รีเซ็ตการค้นหาทั้งหมด
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredActivities.map((act) => (
              <ActivityCard 
                key={act.id} 
                activity={act} 
                onViewDetails={(activity) => setSelectedActivity(activity)} 
              />
            ))}
          </div>
        )}
      </div>

      {/* Activity Details Slide-Over / Modal Detail Drawer */}
      {selectedActivity && (
        <div id="activity-detail-drawer" className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-end z-50 transition-opacity">
          <div className="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl relative animate-slide-in overflow-hidden">
            
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wide text-emerald-400 font-bold">Verified Activity ✅</span>
                <h4 className="font-sans font-bold text-sm leading-tight text-white line-clamp-1">
                  {selectedActivity.activity_name}
                </h4>
              </div>
              <button 
                id="btn-close-activity-detail"
                onClick={() => setSelectedActivity(null)}
                className="text-white hover:text-slate-300 bg-slate-800 p-1.5 rounded-lg text-xs"
              >
                ปิดหน้าต่าง
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-grow p-5 space-y-6 overflow-y-auto">
              
              {/* Category, verified and Hours badge */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400 block font-semibold">หมวดหมู่และพิกัด</span>
                  <span className="font-semibold text-slate-800 text-xs bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                    {selectedActivity.category}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block font-semibold">เวลาสะสมที่จะได้รับ</span>
                  <span className="font-bold text-indigo-600 text-sm bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                    +{selectedActivity.hours_earned} ชั่วโมง
                  </span>
                </div>
              </div>

              {/* Main summary */}
              <div>
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">คำโปรโมตกิจกรรมสำหรับน้อง ๆ</h5>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-100 p-3.5 rounded-xl">
                  {selectedActivity.summary_thai}
                </p>
              </div>

              {/* Essential Specs Grid */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="border border-slate-100 p-3 rounded-xl bg-white space-y-1 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold block">วันเวลาจัดกิจกรรม</span>
                  <span className="text-xs font-semibold text-slate-800 block line-clamp-2">{selectedActivity.date_time}</span>
                </div>
                <div className="border border-slate-100 p-3 rounded-xl bg-white space-y-1 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold block">สถานที่จัดงานละเอียด</span>
                  <span className="text-xs font-semibold text-slate-800 block line-clamp-2">{selectedActivity.location.specific_place}</span>
                </div>
                <div className="border border-slate-100 p-3 rounded-xl bg-white space-y-1 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold block">สวัสดิการที่จะได้รับ</span>
                  <span className="text-xs font-semibold text-slate-800 block line-clamp-2">{selectedActivity.benefits || "อาหารฟรี และเกียรติบัตรแท้"}</span>
                </div>
                <div className="border border-slate-100 p-3 rounded-xl bg-white space-y-1 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold block">เหมาะยื่นเข้าพอร์ตคณะ</span>
                  <span className="text-xs font-semibold text-indigo-600 block line-clamp-2">{selectedActivity.target_faculty.join(", ")}</span>
                </div>
              </div>

              {/* Step-by-Step Join Flow (Mandatory according to requirements) */}
              <div className="space-y-2.5">
                <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  ขั้นตอนสมัครแบบ Step-by-Step (สรุปโดยระบบก้าวอาสา)
                </h5>
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 space-y-3 text-xs">
                  {selectedActivity.application_steps.map((step, idx) => (
                    <div key={idx} className="flex gap-2.5 items-start">
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-slate-700 leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews Section from Seniors */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold text-slate-800 flex items-center justify-between">
                  <span>💬 รีวิวจากรุ่นพี่ที่เคยทำ (Seniors Feedbacks)</span>
                  <span className="text-amber-500 flex items-center gap-0.5 text-[11px]">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> 
                    4.9 / 5.0 (รีวิวดีเยี่ยม)
                  </span>
                </h5>
                <div className="space-y-2.5">
                  {!selectedActivity.reviews || selectedActivity.reviews.length === 0 ? (
                    <div className="text-center p-4 border border-dashed border-slate-200 rounded-xl text-xs text-slate-400">
                      ยังไม่มีรีวิวกิจกรรมนี้ น้อง ๆ จะเป็นผู้ทำความดีรุ่นแรกที่จะเข้ามาเขียนบันทึกน้าาา ✨
                    </div>
                  ) : (
                    selectedActivity.reviews.map((rev) => (
                      <div key={rev.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5 text-xs">
                        <div className="flex justify-between items-center text-slate-500 text-[10px]">
                          <span className="font-bold text-slate-700">{rev.author} ({rev.role})</span>
                          <span className="font-mono text-amber-500">⭐ {rev.rating}</span>
                        </div>
                        <p className="text-slate-600 leading-relaxed font-sans">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

            {/* Application Simulation Bottom Action block */}
            <div className="p-4 bg-slate-50 border-t border-slate-200">
              <div className="flex gap-2">
                <button
                  id="btn-apply-drawer"
                  onClick={() => {
                    onApplyActivity(selectedActivity);
                    setSelectedActivity(null);
                  }}
                  className="flex-grow bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-3.5 px-4 rounded-xl transition-all shadow-md text-center cursor-pointer"
                >
                  🚀 กดสมัครบนเว็บและเก็บเวลาสะสมออโต้!
                </button>
                <button
                  id="btn-close-drawer-bottom"
                  onClick={() => setSelectedActivity(null)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold px-4 rounded-xl transition-all"
                >
                  ยกเลิก
                </button>
              </div>
              <p className="text-[10px] text-center text-slate-400 mt-2">
                * กิจกรรมนี้ได้รับการการันตีเวลาสะสมและใบเกียรติบัตรจากระบบก้าวจิตอาสา ปลอดภัย 100%
              </p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
