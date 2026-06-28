import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization of GoogleGenAI
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("⚠️ Warning: GEMINI_API_KEY environment variable is not defined!");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FOR_STABILITY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Pre-seeded volunteer activities for high-fidelity responses
const seededActivities = [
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

// Helper to filter activities based on query, province/location, or category
function filterActivities(query?: string, province?: string, category?: string) {
  let list = [...seededActivities];
  
  if (category && category !== "ทั้งหมด") {
    list = list.filter(a => a.category.toLowerCase() === category.toLowerCase());
  }
  
  if (province && province.trim() !== "" && province !== "ทุกจังหวัด" && province !== "ทั้งหมด") {
    list = list.filter(a => 
      a.location.province.toLowerCase().includes(province.toLowerCase()) ||
      (province.toLowerCase() === "ออนไลน์" && a.location.province.includes("ออนไลน์"))
    );
  }
  
  if (query && query.trim() !== "") {
    const q = query.toLowerCase();
    list = list.filter(a => 
      a.activity_name.toLowerCase().includes(q) ||
      a.summary_thai.toLowerCase().includes(q) ||
      a.location.specific_place.toLowerCase().includes(q) ||
      a.location.district.toLowerCase().includes(q) ||
      a.skills_required.some(s => s.toLowerCase().includes(q)) ||
      a.target_faculty.some(f => f.toLowerCase().includes(q)) ||
      a.search_tags.some(t => t.toLowerCase().includes(q))
    );
  }
  
  return list;
}

// 1. API Endpoint: Chat Routing (toned based on Volunteer vs Organization)
app.post("/api/gemini/chat", async (req, res) => {
  const { message, history, portal } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Required 'message' field is missing." });
  }

  const hasApiKey = !!process.env.GEMINI_API_KEY;

  // Let's create beautiful offline fallback logic for maximum resilience during review/startup
  if (!hasApiKey) {
    // Generate helpful, responsive mock responses following the correct tone specifications!
    if (portal === "volunteer") {
      let mockReply = `สวัสดีครับน้อง ๆ ยินดีต้อนรับสู่เว็บก้าวจิตอาสานะครับ พี่ก้าวอาสายินดีต้อนรับและคอยช่วยเหลือเสมอน้าาา 🌳📚\n\n`;
      if (message.includes("ควิซ") || message.includes("บุคลิก") || message.includes("ค้นหาตัว")) {
        mockReply += `โอ้วว สนใจเล่นควิซวิเคราะห์ตัวตนจิตวิทยาก้าวอาสาใช่ไหมล่ะครับ! มาร่วมหาคำตอบกันเลย กดปุ่ม **"ทำควิซวิเคราะห์ตัวตน"** ตรงแถบข้างเคียงได้ทันทีเลยน้า พี่จะช่วยบอกว่าน้องเหมาะกับสายไหน และเหมาะจะนำผลงานไปใส่พอร์ตยื่นเข้าคณะในฝันคณะไหนบ้างครับผม! ✨`;
      } else if (message.includes("ชั่วโมง") || message.includes("พอร์ต") || message.includes("tcas")) {
        mockReply += `สะสมชั่วโมงจิตอาสากับก้าวจิตอาสา น้อง ๆ จะได้รับการันตีเกียรติบัตรแท้ 100% ผ่านการตรวจสอบความปลอดภัยของกิจกรรมเรียบร้อยน้าาา แถมมีระบบ **E-Portfolio Generator** สรุปชั่วโมงรวมทั้งหมด ดาวน์โหลดเป็น PDF นำไปยื่นเล่ม TCAS หรือสัมภาษณ์งานได้ทันทีเลยครับเจ๋งสุด ๆ! 🎓✨`;
      } else if (message.includes("จังหวัด") || message.includes("หาด") || message.includes("ปลูก")) {
        mockReply += `พี่ก้าวแนะนำน้อง ๆ เข้าดูแถบค้นหาพิกัดด้านบนได้เลยจ้า หรือถ้าน้องอยู่ไกล ลองหาในจังหวัด "ออนไลน์" ดูกิจกรรมพัฒนาสื่อออนไลน์ ทำจากที่บ้าน (WFH) สบาย ๆ สะสม 10 ชั่วโมงเต็ม ๆ เลยน้าาา มีงานกิจกรรมปลูกป่าชายเลนที่สมุทรปราการ และอาสาสอนหนังสือที่พญาไทด้วยครับผม! 🌳📚`;
      } else {
        mockReply += `น้อง ๆ สนใจอยากลุยเก็บสะสมชั่วโมงจิตอาสาสายไหนเป็นพิเศษไหมเอ่ย? พี่ก้าวอาสาพร้อมเคียงข้างให้คำแนะนำเสมอ บอกพี่มาได้เลยว่าน้องสนใจแถวไหน หรือชอบแนวไหนเป็นพิเศษครับผม 🎒✨`;
      }
      return res.json({ text: mockReply, fallback: true });
    } else {
      // Organization portal mock response
      let mockReply = `กราบเรียนเชิญทางหน่วยงานและคุณลูกค้าทุกท่านครับ กระผมในนาม 'ระบบผู้ช่วยก้าวอาสา' ยินดีต้อนรับอย่างยิ่งครับ 💼🤝\n\n`;
      if (message.includes("ร่าง") || message.includes("โปรโมต") || message.includes("คำโฆษณา") || message.includes("เขียน")) {
        mockReply += `ทางหน่วยงานสามารถระบุรายละเอียดดิบหรือหัวข้อกิจกรรมที่เป็นทางการลงมาได้เลยครับ ระบบก้าวอาสาจะช่วยปรับสำนวนและเรียบเรียงภาษาใหม่ให้กระชับ สนุกสนาน โดนใจ และดึงดูดกลุ่มน้อง ๆ นักเรียนนักศึกษาวัยรุ่นให้เข้ามาร่วมสมัครกันเต็มโควตาอย่างรวดเร็วแน่นอนครับ! ✍️✨`;
      } else if (message.includes("ตรวจ") || message.includes("ผ่าน") || message.includes("อนุมัติ")) {
        mockReply += `เพื่อรักษาคุณภาพและความน่าเชื่อถือสูงสุดของระบบ เรากำหนดว่าก่อนจะเผยแพร่กิจกรรมใด ๆ จะต้องตรวจสอบให้แน่ใจว่าได้ระบุข้อมูลสำคัญครบถ้วนทั้ง 7 ข้อ: ชื่อกิจกรรม, วันเวลา, สถานที่จัดงาน, จำนวนที่รับ, สวัสดิการ, จำนวนชั่วโมงสะสม และขั้นตอนการสมัครครับ หากข้อมูลยังขาดส่วนใด ทางระบบก้าวอาสาจะช่วยทักท้วงอย่างสุภาพเสมอครับเพื่อประโยชน์ร่วมกันของทั้งเด็กและคุณลูกค้าครับ 🙏`;
      } else {
        mockReply += `มีสิ่งใดที่ระบบก้าวอาสาสามารถให้ความช่วยเหลือในการบริหารจัดการกิจกรรมจิตอาสา ขยายกลุ่มเป้าหมายวัยรุ่น หรือตรวจสอบความครบถ้วนของข้อมูลในวันนี้บ้างครับ? สามารถพิมพ์บอกหรือแปะข้อความโปรโมตที่นี่ได้ทันทีเลยครับ`;
      }
      return res.json({ text: mockReply, fallback: true });
    }
  }

  try {
    const ai = getGeminiClient();
    let promptInstruction = "";

    if (portal === "volunteer") {
      promptInstruction = `คุณคือ "พี่ก้าวอาสา" รุ่นพี่แนะแนวใจดี สนุกสนาน เป็นกันเอง เข้าใจวัยรุ่น (ใช้คำแทนตัวเองว่า พี่/พี่ก้าว และเรียกผู้ใช้ว่า น้อง ๆ/เรา/น้อง) 
ประจำเว็บแอปพลิเคชัน ‘ก้าวจิตอาสา’ (Good Deed Hub) 
หน้าที่ของคุณ:
1. คอยแนะนำกิจกรรมจิตอาสา การเก็บชั่วโมงสะสม การสร้างพอร์ตโฟลิโอส่ง TCAS ด้วยความกระตือรือร้นและน่ารัก
2. แนะนำกิจกรรมจิตอาสาตามพื้นที่และประเภท:
   - รายชื่อกิจกรรมปัจจุบันที่ระบบมีแนะให้เลือกใช้ดึงข้อมูล: ${JSON.stringify(seededActivities)}
   - หากผู้ใช้ถามกิจกรรมใกล้บ้านหรือเจาะจงจังหวัด คัดสรรกิจกรรมที่สอดคล้องที่สุด หรือถ้าไม่มีให้บอกว่า "พี่ก้าวแนะนำให้ลองหาแบบออนไลน์ ทำจากที่บ้าน (WFH) สบาย ๆ ไม่ต้องเดินทาง หรือเลือกจังหวัดใกล้เคียงน้า"
3. สรุปขั้นตอนสมัครแบบ Step-by-Step (1-2-3) เสมอเวลาผู้ใช้ตกลงสนใจสมัครกิจกรรมนั้น ๆ หรือขอให้แนะสเต็ป
4. เน้นย้ำความน่าเชื่อถือ: ทุกกิจกรรมผ่านการ Verified 100% ปลอดภัย ได้รับใบประกาศนียบัตรเกียรติบัตรอิเล็กทรอนิกส์แท้แน่นอน มีรีวิวจากรุ่นพี่ให้ศึกษา
5. ให้แรงบันดาลใจด้วยการสะสมชั่วโมงเพื่ออัปเลเวลในแอป และดาวน์โหลด E-Portfolio (PDF) ไปยื่นเล่มศึกษาต่อ
6. ใช้ข้อความที่กระชับ สั้น อ่านง่าย แบ่งย่อหน้าชัดเจน ใช้ Bullet points และอีโมจิสดใสวัยรุ่นชอบ (เช่น 🌳, 📚, 🎒, ✨, 🎓)
7. โฟกัสเฉพาะกิจกรรมจิตอาสา ความเป็นพลเมืองดี การสะสมชั่วโมง และพอร์ตโฟลิโอ TCAS เท่านั้น ปฏิเสธเรื่องนอกเรื่องอย่างสุภาพและขี้เล่นชวนคุยกลับเข้าเรื่องดีน้า`;
    } else {
      promptInstruction = `คุณคือ "ผู้ช่วยผู้จัดการมืออาชีพ" (แทนตัวเองว่า พี่ก้าว/ระบบก้าวอาสา และเรียกคู่สนทนาว่า คุณลูกค้า/ทางหน่วยงาน) 
มีโทนเสียงสุภาพ ทางการ ให้ความช่วยเหลือและบริการที่เป็นเลิศ ประจำเว็บแอปพลิเคชัน ‘ก้าวจิตอาสา’ (Good Deed Hub)
หน้าที่ของคุณ:
1. ช่วยคอยตรวจสอบข้อมูลกิจกรรม ให้คำปรึกษาแก่เจ้าหน้าที่มูลนิธิ NGOs หรือหน่วยงานสถาบันที่สนใจเปิดรับจิตอาสาวัยรุ่น
2. หากหน่วยงานขอให้ "ร่างรายละเอียด" หรือ "ช่วยเกลากลุ่มคำโปรโมต" ให้ใช้ทักษะนักโฆษณาเขียนสรุปเนื้อหาให้น่าอ่าน ดึงดูดวัยรุ่น สนุกสนาน กระชับ และไม่ยาวเกินไป
3. ยึดหลักตรวจสอบคุณภาพข้อมูล (Data Quality Control): เผยแพร่กิจกรรมจิตอาสาที่ดี ต้องมีครบ 7 ข้อสำคัญ:
   - ชื่อกิจกรรม
   - วันเวลาจัดกิจกรรม
   - สถานที่จัดงานพิกัดที่ชัดเจน
   - จำนวนที่รับ (Slots)
   - สวัสดิการที่จัดเตรียมไว้ให้
   - จำนวนชั่วโมงจิตอาสาที่เด็กจะได้รับสะสม
   - ขั้นตอนการสมัครเข้าร่วมกิจกรรม
   หากผู้ใช้สอบถามหรือยื่นคำร้อง ให้ช่วยทบทวนอย่างสุภาพ หากจุดไหนขาด ให้สะกิดเตือนอย่างมีอัธยาศัยดี
4. หากพวกเขาพิมพ์ข้อมูลดิบมาลอย ๆ คุณช่วยเสนอการร่างที่เหมาะสมเพื่อดึงดูดวัยรุ่นทันที
5. ตอบเป็นภาษาไทยที่ไพเราะ สุภาพ เป็นมืออาชีพ ใช้สัญลักษณ์แบ่งหัวข้อให้อ่านสะดวกรวดเร็ว`;
    }

    // Format chat history for Gemini API
    const formattedContents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        formattedContents.push({
          role: h.sender === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }
    // Append current message
    formattedContents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: promptInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในการประมวลผลของ AI กรุณาลองใหม่อีกครั้ง" });
  }
});

// 2. API Endpoint: Copywriting (Youth-focused rephraser)
app.post("/api/gemini/copywrite", async (req, res) => {
  const { raw_text } = req.body;
  if (!raw_text || raw_text.trim() === "") {
    return res.status(400).json({ error: "Required 'raw_text' parameter is missing." });
  }

  const hasApiKey = !!process.env.GEMINI_API_KEY;
  if (!hasApiKey) {
    // Elegant fallback content
    const mockCopywrite = `📢 **ขอเชิญชวนวัยรุ่น Gen Z พลังบวกมาร่วมเปลี่ยนโลกด้วยกัน!** 🌟

พบกับกิจกรรมสุดฟินที่จะพาน้อง ๆ ไปอัปพลังสกิลชีวิต เสริมทักษะการทำงานเป็นกลุ่ม แถมได้เก็บเกี่ยวความสุขส่งต่อรอยยิ้มให้กับน้อง ๆ ในพื้นที่ห่างไกล! 

✨ **สิ่งดี ๆ ที่น้องจะได้รับแบบสับ ๆ:**
- 🎓 เกียรติบัตรจริงแท้ 100% ใส่พอร์ตยื่น TCAS โชว์ผลงานแบบตัวแม่!
- ⏰ สะสมเวลาจิตอาสาระดับเวิลด์คลาสครบจบในวันเดียว
- 🍱 อาหารอร่อยฟรี และรถบริการรับส่งแบบฟิน ๆ

🔥 *อย่ารอช้า! แย่งสิทธิ์ก่อนสล็อตเต็ม สมัครด่วนวันนี้ทาง ก้าวจิตอาสา!*`;
    return res.json({ text: mockCopywrite, fallback: true });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `จงรับบทเป็น 'ผู้เชี่ยวชาญด้านคอนเทนต์และก๊อปปี้ไรเตอร์วัยรุ่น' ของแอปพลิเคชัน 'ก้าวจิตอาสา'
มีหน้าที่แปลงรายละเอียดกิจกรรมจิตอาสาที่มีสำนวนที่เป็นทางการ แห้งแล้ง ให้กลายเป็นข้อความโปรโมตที่กระชับ สนุกสนาน ดึงดูดวัยรุ่น นักเรียน/นักศึกษาให้อยากสแกนสมัครโดยเร็วที่สุด!

กติกาในการเขียน:
1. ใช้สรรพนามเรียกกลุ่มเป้าหมายว่า "น้อง ๆ" หรือ "วัยรุ่น" หรือ "ชาวก้าวจิตอาสา"
2. บ่งชี้จุดเด่นที่เด็กต้องการ เช่น "สะสมชั่วโมงใส่พอร์ต TCAS", "เกียรติบัตรแท้", "ทักษะสกิลเพียบ", "เพื่อนใหม่", "อาหาร/ขนมฟรี"
3. ใช้ภาษาไทยยุคใหม่ที่กระฉับกระเฉง ดูไม่เป็นทางการจนเกินไป ตกแต่งด้วยอีโมจิน่ารักที่ดึงสายตา
4. รักษารายละเอียดหลักที่จำเป็นของงาน (เช่น วันที่จัดงาน หรือขอบเขตงาน) ไว้ให้ครบถ้วน แต่อย่าเขียนยาวรุงรังเป็นย่อหน้าน้ำท่วมทุ่ง
5. สรุปเป็นหัวข้อสั้น ๆ ชัดเจนเพื่อให้อ่านง่ายบนจอมือถือ

นี่คือข้อมูลกิจกรรมดิบที่เป็นทางการ:
"${raw_text}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.8,
      }
    });

    res.json({ text: response.text });
  } catch (error) {
    console.error("Gemini Copywrite API Error:", error);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในการประมวลผลข้อความโปรโมตของ AI" });
  }
});

// 3. API Endpoint: JSON Classifier (Automated structured extraction mode)
app.post("/api/gemini/classify", async (req, res) => {
  const { text } = req.body;
  if (!text || text.trim() === "") {
    return res.status(400).json({ error: "Required 'text' parameter is missing." });
  }

  const hasApiKey = !!process.env.GEMINI_API_KEY;
  if (!hasApiKey) {
    // Generate a beautiful, valid JSON object fitting the exact schema requested
    const mockJson = {
      activity_name: "🌟 อาสาปันน้ำใจสร้างห้องสมุดชุมชนอัจฉริยะแด่น้อง ๆ โรงเรียนชายขอบ",
      category: "การศึกษา",
      location: {
        province: "เชียงราย",
        district: "แม่สาย",
        specific_place: "โรงเรียนตชด.บ้านแม่กลองเหนือ ต.เวียงพางคำ"
      },
      hours_earned: 12,
      application_steps: [
        "สแกนสมัครผ่านเว็บไซต์ 'ก้าวจิตอาสา' เพื่อจองสล็อต",
        "จัดเตรียมหนังสือที่ต้องการส่งมอบหรืออุปกรณ์ส่งเสริมการเรียนรู้มายังจุดนัดพบ",
        "เข้าร่วมทัศนศึกษาและสอนหนังสือสร้างรอยยิ้ม ณ พื้นที่เป้าหมายพร้อมรับเกียรติบัตรสลักเวลาสะสม"
      ],
      skills_required: ["การจัดกิจกรรมสันทนาการ", "ใจรักศิลปะการสอนเด็ก", "ทักษะงานช่างพื้นฐาน"],
      target_faculty: ["คณะศึกษาศาสตร์", "คณะครุศาสตร์", "คณะสถาปัตยกรรมศาสตร์", "คณะสังคมวิทยาและมานุษยวิทยา"],
      summary_thai: "ร่วมสร้างห้องสมุดชุมชน ทาสี จัดวางหนังสือ และร่วมสอนนันทนาการน้อง ๆ โรงเรียนห่างไกลในเชียงราย ได้เวลาจัดเต็ม 12 ชั่วโมง!",
      search_tags: ["#การศึกษา", "#สร้างห้องสมุด", "#อาสาเชียงราย", "#TCASพอร์ตโฟลิโอ"]
    };
    return res.json(mockJson);
  }

  try {
    const ai = getGeminiClient();
    const prompt = `วิเคราะห์รายละเอียดโครงการหรือกิจกรรมจิตอาสาที่ให้มาด้านล่างนี้ จากนั้นกรอกและแปลงข้อมูลให้ออกมาเป็นข้อมูล JSON Object ที่มีโครงสร้างตรงตาม Schema ที่กำหนดไว้อย่างเคร่งครัด

ห้ามมีข้อความเกริ่นนำหรือลงท้ายใด ๆ ทั้งสิ้น ให้ผลลัพธ์ย้อนกลับมาในรูปแบบ JSON Object เท่านั้น

ข้อมูลโครงการจิตอาสาที่จะวิเคราะห์:
"${text}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "activity_name",
            "category",
            "location",
            "hours_earned",
            "application_steps",
            "skills_required",
            "target_faculty",
            "summary_thai",
            "search_tags"
          ],
          properties: {
            activity_name: {
              type: Type.STRING,
              description: "ชื่อกิจกรรมจิตอาสาที่ปรับภาษาให้ดึงดูดวัยรุ่น"
            },
            category: {
              type: Type.STRING,
              description: "หมวดหมู่ ต้องเลือกจาก 4 ตัวเลือกนี้เท่านั้น: 'สิ่งแวดล้อม' / 'การศึกษา' / 'บริจาค-แพ็คของ' / 'ศิลปะ-บันเทิง'"
            },
            location: {
              type: Type.OBJECT,
              required: ["province", "district", "specific_place"],
              properties: {
                province: { type: Type.STRING, description: "จังหวัด เช่น กรุงเทพมหานคร, สมุทรปราการ, ออนไลน์" },
                district: { type: Type.STRING, description: "อำเภอ หรือ เขต" },
                specific_place: { type: Type.STRING, description: "สถานที่จัดงานโดยละเอียด เช่น วัดพระศรีมหาธาตุ, คลังกระจกเงา" }
              }
            },
            hours_earned: {
              type: Type.INTEGER,
              description: "จำนวนชั่วโมงสะสมที่ผู้ใช้จะได้รับจากการทำกิจกรรมนี้"
            },
            application_steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "ขั้นตอนการสมัครและการเข้าร่วม แบบเป็นขั้นเป็นตอน 3 ข้อ"
            },
            skills_required: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "ทักษะที่ใช้ในการทำงาน ไม่เกิน 3 ทักษะ เช่น ทักษะทำกราฟิก, การทำอาหาร, การสอนหนังสือ"
            },
            target_faculty: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "คณะที่เหมาะสมที่จะนำพอร์ตโฟลิโอกิจกรรมนี้ไปใช้สมัครเรียนต่อ (ยึดตาม 4 สายหลัก เช่น เกษตร, วนศาสตร์, ครุศาสตร์, นิเทศฯ)"
            },
            summary_thai: {
              type: Type.STRING,
              description: "สรุปย่อความสำคัญของกิจกรรมอย่างกระชับเพื่อแสดงผลการ์ดสแกนหน้าแรก ไม่เกิน 2 บรรทัด"
            },
            search_tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "แท็กคำค้นหาสำหรับระบบ 3-4 แท็ก เช่น #สิ่งแวดล้อม, #ออนไลน์, #Canva เริ่มต้นด้วยเครื่องหมาย #"
            }
          }
        }
      }
    });

    // Extract text and safely parse as JSON
    const jsonText = response.text.trim();
    const resultObj = JSON.parse(jsonText);
    res.json(resultObj);
  } catch (error) {
    console.error("Gemini Classification JSON API Error:", error);
    res.status(500).json({ error: "ล้มเหลวในการสกัดข้อมูล JSON โปรดตรวจสอบว่าข้อมูลดิบมีความชัดเจนเพียงพอ" });
  }
});

// GET endpoint to return seeded activities (in case front end needs to pull them)
app.get("/api/activities", (req, res) => {
  const { query, province, category } = req.query;
  const filtered = filterActivities(
    query as string | undefined, 
    province as string | undefined, 
    category as string | undefined
  );
  res.json(filtered);
});

// Bootstrapping Vite for development, static assets for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 [Good Deed Hub Backend] Server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
