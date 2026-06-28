import React, { useState, useEffect } from "react";
import { Activity, UserPortfolio, Review } from "./types";
import VolunteerPortal from "./components/VolunteerPortal";
import OrganizationPortal from "./components/OrganizationPortal";
import AIChatPanel from "./components/AIChatPanel";
import PortfolioModal from "./components/PortfolioModal";
import { Sparkles, Award, ShieldCheck, Heart, User, Building, Landmark, HelpCircle, CheckCircle2, RefreshCw } from "lucide-react";

const initialSeededActivities: Activity[] = [
  {
    id: "act-1",
    activity_name: "🌱 กิจกรรมปลูกป่าชายเลนและอนุรักษ์ระบบนิเวศน์บางปู",
    category: "สิ่งแวดล้อม",
    location: {
      province: "สมุทรปราการ",
      district: "เมืองสมุทรปราการ",
      specific_place: "สถานตากอากาศบางปู ซอย 12"
    },
    hours_earned: 8,
    application_steps: [
      "กดปุ่มสมัครในหน้ากิจกรรมบนเว็บ ก้าวจิตอาสา",
      "รอรับการประกาศรายชื่อผู้เข้าร่วมและรับบาร์โค้ดผ่านทางอีเมลก่อนวันจัดงาน 3 วัน",
      "เดินทางไปลงทะเบียน ณ จุดจัดงานตามวันเวลาที่กำหนด ร่วมกิจกรรม และรับเกียรติบัตรอิเล็กทรอนิกส์"
    ],
    skills_required: ["การทำงานเป็นทีม", "ความอดทนกลางแจ้ง", "ใจรักธรรมชาติ"],
    target_faculty: ["คณะวนศาสตร์", "คณะวิทยาศาสตร์", "คณะเทคโนโลยีสิ่งแวดล้อม", "คณะเกษตร"],
    summary_thai: "ชวนน้อง ๆ ลุยเลน ปลูกต้นโกงกาง ฟื้นฟูแหล่งอนุบาลสัตว์น้ำชายฝั่ง สมัครด่วน ได้รับเวลาสะสม 8 ชั่วโมงพอร์ตเต็มสตรีม!",
    search_tags: ["#สิ่งแวดล้อม", "#ปลูกป่าชายเลน", "#อนุรักษ์ธรรมชาติ", "#สมุทรปราการ"],
    date_time: "วันอาทิตย์ที่ 12 กรกฎาคม 2026 เวลา 08:30 - 16:30 น.",
    slots_total: 50,
    slots_filled: 34,
    benefits: "เกียรติบัตรรับรองเวลา 8 ชม., รถรับส่งจาก BTS เคหะฯ, อาหารกลางวันและน้ำดื่มฟรี, อุปกรณ์กันแดด",
    verified: true,
    reviews: [
      {
        id: "rev-1",
        author: "น้องมิ้นท์ ม.6",
        role: "รุ่นพี่ ม.ปลาย",
        rating: 5,
        comment: "สนุกมากก ได้ความรู้จัดเต็ม พี่ ๆ สต๊าฟดูแลดีมาก ลุยเลนเปื้อนหน่อยแต่สะใจสุด ๆ เกียรติบัตรออกเร็วมากเอาไปใส่พอร์ต TCAS เรียบร้อยค่ะ"
      },
      {
        id: "rev-2",
        author: "พี่บิ๊ก ปี 2",
        role: "รุ่นพี่ มหาวิทยาลัย",
        rating: 4.8,
        comment: "เดินทางสะดวก นั่ง BTS มาต่อรถตู้ที่นัดหมายได้เลย บรรยากาศอบอุ่น ได้เจอเพื่อนใหม่ต่างสถาบันเพียบ แนะนำเลยครับสายลุย"
      }
    ]
  },
  {
    id: "act-2",
    activity_name: "📚 อาสาสอนหนังสือและวาดรูปน้อง ๆ บ้านเด็กกำพร้าพญาไท",
    category: "การศึกษา",
    location: {
      province: "กรุงเทพมหานคร",
      district: "ราชเทวี",
      specific_place: "สถานสงเคราะห์เด็กหญิงบ้านราชวิถี/พญาไท ถ.พญาไท"
    },
    hours_earned: 6,
    application_steps: [
      "ลงทะเบียนสมัครผ่านแอปพอร์ต และเลือกวิชา/ทักษะที่ตนเองสนใจสอน (คณิต / อังกฤษ / ศิลปะ / นิทาน)",
      "เข้ารับการปฐมนิเทศแนวทางการสื่อสารกับเด็กทางออนไลน์ระยะเวลา 1 ชั่วโมง",
      "ร่วมสอนน้อง ๆ ในสถานที่จริงตามตารางเวลา และรับเกียรติบัตรบันทึกชั่วโมงก้าวจิตอาสา"
    ],
    skills_required: ["การสื่อสารอย่างเข้าใจ", "ความคิดสร้างสรรค์", "ความใจเย็น"],
    target_faculty: ["คณะครุศาสตร์", "คณะศึกษาศาสตร์", "คณะมนุษยศาสตร์", "คณะสังคมสงเคราะห์ศาสตร์"],
    summary_thai: "เติมเต็มรอยยิ้มด้วยการสอนหนังสือ ทบทวนบทเรียน และทำสื่อการเรียนรู้สนุก ๆ ร่วมกับน้อง ๆ วัยประถม",
    search_tags: ["#การศึกษา", "#สอนหนังสือ", "#บ้านเด็กกำพร้า", "#พญาไท", "#กรุงเทพ"],
    date_time: "วันเสาร์ที่ 18 กรกฎาคม 2026 เวลา 09:00 - 15:00 น.",
    slots_total: 20,
    slots_filled: 15,
    benefits: "เกียรติบัตรรับรองชั่วโมงจิตอาสา 6 ชม., อาหารว่างบ่าย, คู่มือการจัดกิจกรรมนันทนาการสำหรับเด็ก",
    verified: true,
    reviews: [
      {
        id: "rev-3",
        author: "น้องออย ม.5",
        role: "รุ่นพี่ ม.ปลาย",
        rating: 5,
        comment: "น้อง ๆ น่ารักและตั้งใจฟังมากค่ะ ตอนสอนคณิตด้วยเกมสนุกมาก แนะนำเพื่อน ๆ ที่อยากเข้าครุศาสตร์มาทำงานนี้เลยค่ะ ได้ลองสอนจริง ๆ"
      }
    ]
  },
  {
    id: "act-3",
    activity_name: "📦 อาสาจัดคลังยาและคัดแยกสิ่งของบริจาคส่งผู้ประสบภัยน้ำท่วม",
    category: "บริจาค-แพ็คของ",
    location: {
      province: "กรุงเทพมหานคร",
      district: "ดอนเมือง",
      specific_place: "คลังเก็บของ มูลนิธิกระจกเงา ดอนเมือง"
    },
    hours_earned: 5,
    application_steps: [
      "สมัครเข้าร่วมกิจกรรมผ่านหน้าเว็บ และกรอกเบอร์โทรติดต่อ",
      "เดินทางไปที่คลังสินค้ามูลนิธิกระจกเงา ดอนเมือง ตามวันเวลาที่ระบุ",
      "ลงทะเบียนและสแกนคิวอาร์โค้ดเข้างานเพื่อบันทึกเวลาปฏิบัติงานจิตอาสาจริง"
    ],
    skills_required: ["ความคล่องแคล่วว่องไว", "การจัดหมวดหมู่ระบบสินค้า", "ความใส่ใจรายละเอียด"],
    target_faculty: ["คณะบริหารธุรกิจ", "คณะบัญชี", "คณะโลจิสติกส์", "คณะสาธารณสุขศาสตร์"],
    summary_thai: "ช่วยจัดแบ่ง คัดแยก และแพ็คกล่องบรรจุยา เวชภัณฑ์ เสื้อผ้า และสิ่งของอุปโภคบริจาค เพื่อส่งด่วนถึงมือชาวบ้านผู้ประสบอุทกภัย",
    search_tags: ["#บริจาค", "#แพ็คของ", "#โลจิสติกส์", "#มูลนิธิกระจกเงา", "#ดอนเมือง"],
    date_time: "วันเสาร์ที่ 25 กรกฎาคม 2026 เวลา 13:00 - 18:00 น.",
    slots_total: 40,
    slots_filled: 38,
    benefits: "เกียรติบัตรฉบับจริงส่งถึงบ้าน, ชั่วโมงจิตอาสา 5 ชม., อาหารว่างและน้ำดื่มเย็น ๆ บริการตลอดบ่าย",
    verified: true,
    reviews: [
      {
        id: "rev-4",
        author: "น้องกาย ม.6",
        role: "รุ่นพี่ ม.ปลาย",
        rating: 4.5,
        comment: "เหนื่อยหน่อยแต่สะใจดีครับ งานโลจิสติกส์คลังสินค้าของจริง ได้ช่วยคนจริง ๆ ด้วย ได้ชั่วโมงจิตอาสาครบถ้วนรวดเร็วดีครับ"
      }
    ]
  },
  {
    id: "act-4",
    activity_name: "🎨 อาสาแต่งแต้มสีสัน วาดภาพบนกำแพงโรงเรียนชุมชนวัดรังสิต",
    category: "ศิลปะ-บันเทิง",
    location: {
      province: "ปทุมธานี",
      district: "เมืองปทุมธานี",
      specific_place: "โรงเรียนวัดรังสิต ใกล้มหาวิทยาลัยรังสิต"
    },
    hours_earned: 8,
    application_steps: [
      "สมัครทางเว็บก้าวจิตอาสาและส่งแนบลิงก์ผลงานวาดภาพ/พอร์ตโฟลิโอสั้น ๆ เพื่อประกอบการจัดสรรกลุ่มสีกำแพง",
      "ร่วมปฐมนิเทศย่อยเพื่อรับทราบแบบร่างการระบายสีและเทคนิคการใช้สีอะคริลิกกลางแจ้ง",
      "เข้าร่วมกิจกรรมแต่งแต้มระบายสีกำแพงโรงเรียนตามกำหนดการ สแกนรับเวลากิจกรรม 8 ชั่วโมงและเกียรติบัตร"
    ],
    skills_required: ["การใช้คู่สี", "ความพยายามและอดทน", "การสื่อสารแนวคิดศิลปะ"],
    target_faculty: ["คณะศิลปกรรมศาสตร์", "คณะสถาปัตยกรรมศาสตร์", "คณะดิจิทัลอาร์ต", "คณะนิเทศศาสตร์"],
    summary_thai: "ชวนน้อง ๆ ปลุกพลังจิตนาการ ปรับปรุงภูมิทัศน์โรงเรียนประถมด้วยฝีมือระบายสีกำแพงการ์ตูนเสริมพัฒนาการ",
    search_tags: ["#ศิลปะ", "#ระบายสี", "#วาดภาพกำแพง", "#ปทุมธานี", "#จิตอาสาปทุมธานี"],
    date_time: "วันอาทิตย์ที่ 2 สิงหาคม 2026 เวลา 08:00 - 16:00 น.",
    slots_total: 30,
    slots_filled: 12,
    benefits: "ชั่วโมงสะสมสะสม 8 ชม., สีกระป๋องและแปรงฟรีตลอดกิจกรรม, อาหารกลางวันและขนมฟรีสำหรับนักเรียน",
    verified: true,
    reviews: []
  },
  {
    id: "act-5",
    activity_name: "💻 อาสาพัฒนาสื่อการสอนออนไลน์และจัดทำ e-Book สำหรับโรงเรียนห่างไกล",
    category: "การศึกษา",
    location: {
      province: "ออนไลน์",
      district: "ทำงานจากที่บ้าน (Work from Home)",
      specific_place: "เข้าร่วมผ่านระบบ Zoom และส่งงานทางออนไลน์"
    },
    hours_earned: 10,
    application_steps: [
      "เลือกวิชาและกรอกแบบฟอร์มขอเข้าถึงสื่อดิบในระบบก้าวจิตอาสา",
      "ออกแบบกราฟิกเนื้อหาในรูปแบบ Canva Template หรือพิมพ์ดีดจัดทำ e-Book ตามคู่มือมาตรฐาน",
      "ส่งผลงานตรวจเช็กความถูกต้องผ่านระบบคัดกรอง และรับเกียรติบัตรออนไลน์เมื่อผลงานผ่านเกณฑ์"
    ],
    skills_required: ["ทักษะด้าน Canva หรือการออกแบบ", "ความถูกต้องทางภาษา", "การสืบค้นข้อมูล"],
    target_faculty: ["คณะเทคโนโลยีสารสนเทศ", "คณะศึกษาศาสตร์ (เทคโนโลยีการศึกษา)", "คณะศิลปกรรมศาสตร์ (กราฟิก)"],
    summary_thai: "กิจกรรมอาสาในรูปแบบออนไลน์ร้อยเปอร์เซ็นต์ อยู่บ้านก็ทำความดีและเก็บชั่วโมงสะสมเอาไปอัดพอร์ต TCAS ได้สบาย ๆ ถึง 10 ชม.!",
    search_tags: ["#ออนไลน์", "#สอนหนังสือ", "#กราฟิก", "#Canva", "#WFH"],
    date_time: "ระยะเวลาการส่งผลงาน: 1 กรกฎาคม - 31 กรกฎาคม 2026",
    slots_total: 100,
    slots_filled: 74,
    benefits: "บันทึกเวลาสะสม 10 ชั่วโมงทันทีที่ส่งตรวจผ่าน, ตรวจสอบผ่านออนไลน์, ไม่ต้องเดินทาง, มีรางวัลสื่อยอดเยี่ยม",
    verified: true,
    reviews: [
      {
        id: "rev-5",
        author: "น้องกั๊ต ม.6",
        role: "รุ่นพี่ ม.ปลาย",
        rating: 5,
        comment: "ดีมาก ๆ เลยค่ะสำหรับเด็กต่างจังหวัดอย่างหนูที่เดินทางลำบาก ได้ใช้เวลาว่างวันหยุดออกแบบ Canva สอนสุขศึกษา ได้พอร์ตเก๋ ๆ ไปยื่นพยาบาลด้วยค่ะ"
      }
    ]
  }
];

export default function App() {
  
  // App-wide state
  const [portal, setPortal] = useState<"volunteer" | "organization">("volunteer");
  const [activities, setActivities] = useState<Activity[]>(initialSeededActivities);
  
  // Portfolio state
  const [portfolio, setPortfolio] = useState<UserPortfolio>({
    fullName: "น้องก้าว ใจอารีย์",
    school: "โรงเรียนเตรียมคุณธรรมพัฒนา",
    targetFaculty: "คณะแพทยศาสตร์ / คณะสาธารณสุขศาสตร์",
    completedHours: 14,
    items: [
      {
        activityId: "act-101",
        activityName: "🌱 อาสาฟื้นฟูป่าชายฝั่งเก็บขยะชายหาดบางแสน",
        category: "สิ่งแวดล้อม",
        hours: 6,
        dateCompleted: "14 พฤษภาคม 2026",
        certificateUrl: "GDH-ENV-9321",
        notes: "ได้ลุยทำความสะอาดฟื้นฟูธรรมชาติเพื่ออนุบาลพันธุ์เต่าทะเลชายฝั่ง"
      },
      {
        activityId: "act-102",
        activityName: "🎨 อาสาวาดภาพกำแพงห้องสมุดเด็กวัดอัมพวัน",
        category: "ศิลปะ-บันเทิง",
        hours: 8,
        dateCompleted: "02 มิถุนายน 2026",
        certificateUrl: "GDH-ART-8419",
        notes: "ร่วมกับรุ่นพี่ทาสีกำแพงตกแต่งกำแพงห้องสมุดให้น้อง ๆ ระดับปฐมวัย"
      }
    ]
  });

  const [isPortfolioOpen, setIsPortfolioOpen] = useState(false);
  const [successAnimation, setSuccessAnimation] = useState<string | null>(null);

  // Load state from LocalStorage on mount
  useEffect(() => {
    const savedActivities = localStorage.getItem("gdh_activities");
    const savedPortfolio = localStorage.getItem("gdh_portfolio");

    if (savedActivities) {
      try {
        setActivities(JSON.parse(savedActivities));
      } catch (e) {
        console.error("Failed to parse saved activities:", e);
      }
    }
    
    if (savedPortfolio) {
      try {
        setPortfolio(JSON.parse(savedPortfolio));
      } catch (e) {
        console.error("Failed to parse saved portfolio:", e);
      }
    }
  }, []);

  // Save changes to LocalStorage whenever state updates
  const saveState = (updatedActivities: Activity[], updatedPortfolio: UserPortfolio) => {
    localStorage.setItem("gdh_activities", JSON.stringify(updatedActivities));
    localStorage.setItem("gdh_portfolio", JSON.stringify(updatedPortfolio));
  };

  // Switch role portal
  const handlePortalSwitch = (target: "volunteer" | "organization") => {
    setPortal(target);
  };

  // Update profile handler (name, school, target faculty)
  const handleUpdateProfile = (name: string, school: string, faculty: string) => {
    const updated = {
      ...portfolio,
      fullName: name,
      school: school,
      targetFaculty: faculty
    };
    setPortfolio(updated);
    saveState(activities, updated);
  };

  // Volunteer Registers and Completes an activity
  const handleApplyActivity = (activity: Activity) => {
    // Check if already registered
    const isAlreadyCompleted = portfolio.items.some(item => item.activityId === activity.id);
    if (isAlreadyCompleted) {
      alert("น้อง ๆ เคยเข้าร่วมและบันทึกชั่วโมงกิจกรรมนี้ใน E-Portfolio เรียบร้อยแล้วน้าาา 🌟");
      return;
    }

    // 1. Update activity spots
    const updatedActivities = activities.map(act => {
      if (act.id === activity.id && act.slots_filled < act.slots_total) {
        return {
          ...act,
          slots_filled: act.slots_filled + 1
        };
      }
      return act;
    });

    // 2. Add to completed portfolio
    const dateStr = new Date().toLocaleDateString("th-TH", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    const newPortfolioItem = {
      activityId: activity.id,
      activityName: activity.activity_name,
      category: activity.category,
      hours: activity.hours_earned,
      dateCompleted: dateStr,
      certificateUrl: `GDH-${activity.id.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`
    };

    const updatedPortfolio = {
      ...portfolio,
      completedHours: portfolio.completedHours + activity.hours_earned,
      items: [newPortfolioItem, ...portfolio.items]
    };

    setActivities(updatedActivities);
    setPortfolio(updatedPortfolio);
    saveState(updatedActivities, updatedPortfolio);

    // Show congratulations overlay
    setSuccessAnimation(`ยินดีด้วยครับ! สมัครเข้าร่วม '${activity.activity_name}' และบันทึกสะสมชั่วโมงจิตอาสาสำเร็จแล้ว! รับ +${activity.hours_earned} ชั่วโมงเรียบร้อย 🎓✨`);
    setTimeout(() => {
      setSuccessAnimation(null);
    }, 5000);
  };

  // Organization Publishes a New Activity
  const handlePublishActivity = (newAct: Omit<Activity, "id" | "slots_filled" | "verified">) => {
    const id = `act-${Date.now()}`;
    const activityWithId: Activity = {
      ...newAct,
      id,
      slots_filled: 0,
      verified: true, // Auto-verified by back-end for seamless testing
      reviews: []
    };

    const updatedActivities = [activityWithId, ...activities];
    setActivities(updatedActivities);
    saveState(updatedActivities, portfolio);
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] text-slate-800 font-sans flex flex-col pb-12">
      
      {/* Top Header Navigation bar (Bento Grid Style) */}
      <header className="h-20 bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white text-2xl font-bold italic shadow-lg shadow-emerald-200">
              ก
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-emerald-600 leading-tight">
                ก้าวจิตอาสา
              </h1>
              <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">
                Good Deed Hub • Core AI Engine
              </p>
            </div>
          </div>

          {/* Toggle Swapper between Volunteer and Organization Portals */}
          <div className="flex bg-slate-100 p-1 rounded-full border border-slate-200">
            <button
              id="switch-to-volunteer"
              onClick={() => handlePortalSwitch("volunteer")}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                portal === "volunteer" 
                  ? "bg-white text-emerald-600 shadow-sm" 
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              สำหรับอาสาสมัคร
            </button>
            <button
              id="switch-to-organization"
              onClick={() => handlePortalSwitch("organization")}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                portal === "organization" 
                  ? "bg-white text-emerald-600 shadow-sm" 
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              สำหรับหน่วยงาน
            </button>
          </div>

          {/* User profile level pill & avatar */}
          <div className="hidden sm:flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-bold text-slate-800">{portfolio.fullName || "น้องก้าว ใจอารีย์"}</p>
              <p className="text-[10px] text-emerald-500 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full">
                Social Hero Level {portfolio.completedHours >= 26 ? 15 : portfolio.completedHours >= 16 ? 12 : portfolio.completedHours >= 6 ? 6 : 2}
              </p>
            </div>
            <div 
              onClick={() => setIsPortfolioOpen(true)}
              className="w-12 h-12 rounded-full border-2 border-emerald-500 p-1 bg-white shadow-md cursor-pointer hover:scale-105 transition-transform"
            >
              <div className="w-full h-full rounded-full bg-slate-100 flex items-center justify-center text-lg">
                👧
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* Hero Accent Bar */}
      <div className="bg-emerald-500 h-1 w-full" />

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow">
        
        {/* Confetti Celebration Banner */}
        {successAnimation && (
          <div 
            id="simulation-success-banner"
            className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg flex items-center gap-3.5 animate-bounce"
          >
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Award className="w-5 h-5 text-white animate-pulse" />
            </div>
            <p className="text-xs font-bold leading-relaxed">{successAnimation}</p>
          </div>
        )}

        {/* Side-by-Side Co-Working Responsive Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive Portal Workspace (70% width on Desktop) */}
          <div className="lg:col-span-8 space-y-6">
            {portal === "volunteer" ? (
              <VolunteerPortal 
                activities={activities} 
                onApplyActivity={handleApplyActivity} 
                portfolio={portfolio}
                onOpenPortfolio={() => setIsPortfolioOpen(true)}
                onUpdateProfile={handleUpdateProfile}
              />
            ) : (
              <OrganizationPortal 
                onPublishActivity={handlePublishActivity} 
              />
            )}
          </div>

          {/* Right Column: Embedded Smart AI Assistant Chat (30% width on Desktop) */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="space-y-4">
              <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-indigo-600" />
                  คุณลักษณะ Core AI Engine บูรณาการ
                </h4>
                <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                  สลับโหมดอัตโนมัติ: ระบบวิเคราะห์ตัวตนอัจฉริยะ (Personality Quiz) และระบบร่างปรับคำโปรโมต (AI Copywriter) ควบคุมและดูแลพอร์ตโฟลิโอของคุณได้ในแผงเดียว!
                </p>
              </div>
              <AIChatPanel portal={portal} />
            </div>
          </div>

        </div>
      </main>

      {/* Footer credits and information */}
      <footer className="mt-12 border-t border-slate-200 pt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-400 space-y-2">
        <p className="font-semibold text-slate-500">ก้าวจิตอาสา (Good Deed Hub) — พลังแห่งการทำความดี ยกระดับทักษะชีวิตคนรุ่นใหม่</p>
        <p>© 2026 ก้าวจิตอาสา • ข้อมูลและการันตีเกียรติบัตรแท้ ตรวจสอบความถูกต้องโดยระบบสมองกลก้าวอาสาอัจฉริยะ</p>
      </footer>

      {/* Portfolio Viewer Modal */}
      {isPortfolioOpen && (
        <PortfolioModal 
          portfolio={portfolio} 
          onClose={() => setIsPortfolioOpen(false)} 
        />
      )}

    </div>
  );
}
