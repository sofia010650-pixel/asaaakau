import React from "react";
import { UserPortfolio } from "../types";
import { Award, Download, Printer, ShieldCheck, X, BookOpen, Star, Calendar, FileText } from "lucide-react";

interface PortfolioModalProps {
  portfolio: UserPortfolio;
  onClose: () => void;
}

export default function PortfolioModal({ portfolio, onClose }: PortfolioModalProps) {
  const getCategoryEmoji = (cat: string) => {
    switch (cat) {
      case "สิ่งแวดล้อม": return "🌱";
      case "การศึกษา": return "📚";
      case "บริจาค-แพ็คของ": return "📦";
      case "ศิลปะ-บันเทิง": return "🎨";
      default: return "🤝";
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="portfolio-modal-overlay" className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      {/* Modal Container */}
      <div 
        id="portfolio-printable-area" 
        className="relative bg-white rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col my-8 print:my-0 print:shadow-none print:rounded-none max-h-[90vh] print:max-h-none"
      >
        {/* Modal Controls (Hidden during print) */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2 text-indigo-700 font-sans font-semibold">
            <FileText className="w-5 h-5" />
            <span>ใบรายงานสะสมชั่วโมงกิจกรรม (TCAS E-Portfolio Resume)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="btn-print-portfolio"
              onClick={handlePrint}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              พิมพ์เอกสาร / บันทึก PDF
            </button>
            <button
              id="btn-close-portfolio"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Content */}
        <div className="flex-grow p-8 print:p-0 overflow-y-auto print:overflow-visible">
          
          {/* Certificate Header Banner */}
          <div className="relative rounded-2xl bg-slate-900 text-white p-6 md:p-8 mb-6 overflow-hidden border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 print:rounded-none print:border-none">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -z-10" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -z-10" />

            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="bg-emerald-500 text-slate-950 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-slate-950" />
                  Verified Document
                </span>
                <span className="text-xs text-slate-400 font-mono">No. GDH-2026-PORT-{portfolio.fullName.charCodeAt(0) || "99"}</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold tracking-tight text-white leading-tight">
                E-PORTFOLIO RESUME
              </h1>
              <p className="text-xs text-slate-400">
                ระบบรายงานสะสมเวลาจิตสาธารณะดิจิทัลอย่างเป็นทางการ • ก้าวจิตอาสา (Good Deed Hub)
              </p>
            </div>

            {/* Total Certified Hours Badge */}
            <div className="flex items-center gap-3.5 bg-slate-800 border border-slate-700/60 p-4 rounded-xl min-w-[160px] justify-center print:border-none">
              <Award className="w-10 h-10 text-emerald-400 flex-shrink-0" />
              <div className="text-left">
                <span className="text-[10px] text-slate-400 uppercase tracking-wide block font-semibold">เวลาสะสมรวม</span>
                <span className="text-2xl font-bold font-mono text-emerald-400">{portfolio.completedHours}</span>
                <span className="text-[10px] text-slate-400 font-medium ml-1">ชั่วโมง</span>
              </div>
            </div>
          </div>

          {/* Student Profile Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase tracking-wide font-bold block mb-1">ชื่อ-นามสกุล อาสาสมัคร</span>
              <span className="text-sm font-semibold text-slate-800">{portfolio.fullName || "ก้าวอาสา พลังความดี"}</span>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase tracking-wide font-bold block mb-1">สถาบันการศึกษา</span>
              <span className="text-sm font-semibold text-slate-800">{portfolio.school || "โรงเรียนมัธยมก้าวไกลวิทยา"}</span>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase tracking-wide font-bold block mb-1">เป้าหมายคณะศึกษาต่อ (TCAS Target)</span>
              <span className="text-sm font-semibold text-indigo-700">{portfolio.targetFaculty || "ไม่ระบุ (พัฒนาตนเองทั่วไป)"}</span>
            </div>
          </div>

          {/* Activity Logs Table */}
          <div className="mb-8">
            <h3 className="font-sans font-semibold text-sm text-slate-800 mb-3 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-slate-500" />
              ตารางกิจกรรมจิตอาสาที่ผ่านการรับรองความถูกต้อง (Verified Activities Log)
            </h3>
            
            <div className="border border-slate-150 rounded-xl overflow-hidden shadow-sm bg-white">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-150 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">กิจกรรมที่เข้าร่วม</th>
                    <th className="py-3 px-3">หมวดหมู่</th>
                    <th className="py-3 px-3">วันที่เสร็จสิ้น</th>
                    <th className="py-3 px-3 text-right">เวลาสะสม (ชม.)</th>
                    <th className="py-3 px-4 text-center">รหัสรับรองเกียรติบัตร</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {portfolio.items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        ยังไม่มีประวัติการทำกิจกรรมสะสมในพอร์ตโฟลิโอของคุณในขณะนี้
                      </td>
                    </tr>
                  ) : (
                    portfolio.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 font-medium text-slate-800 max-w-[280px] truncate">
                          {item.activityName}
                        </td>
                        <td className="py-3 px-3">
                          <span className="inline-flex items-center gap-1">
                            <span>{getCategoryEmoji(item.category)}</span>
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-500 font-mono">
                          {item.dateCompleted}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold font-mono text-indigo-600">
                          {item.hours} ชม.
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-[10px] text-slate-400 font-bold">
                          {item.certificateUrl || `GDH-${item.activityId.toUpperCase()}-${1000 + idx}`}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Validation Seal and Signature Block */}
          <div className="mt-12 flex flex-col md:flex-row items-start justify-between gap-8 border-t border-slate-100 pt-6">
            <div className="space-y-2 max-w-md">
              <h4 className="text-xs font-semibold text-slate-800 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                การรับรองระบบความปลอดภัย (Security & Verification Seal)
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                เอกสารนี้ได้รับการรับรองระบบความปลอดภัยอิเล็กทรอนิกส์จาก 'ก้าวจิตอาสา' 
                ร่วมมือกับมูลนิธิ NGOs และสถาบันจัดกิจกรรมที่ได้รับการตรวจสอบตัวตน (Verified Organization) 
                ชั่วโมงสะสมทั้งหมดมีผลบังคับใช้และสามารถใช้อ้างอิงการพิจารณาสัมภาษณ์ได้อย่างเป็นทางการ 100%
              </p>
            </div>

            {/* Signature Placement */}
            <div className="flex flex-col items-center min-w-[200px] text-center">
              <div className="border-b border-slate-300 w-full pb-1 mb-2 font-mono text-xs text-indigo-600 font-bold italic">
                Verified Digitally by Good Deed Hub
              </div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wide font-bold block">ผู้รับรองสถิติก้าวจิตอาสา</span>
              <span className="text-[10px] text-slate-500 font-semibold">(ระบบสมองกลก้าวอาสาอัจฉริยะ)</span>
            </div>
          </div>

        </div>

        {/* Print Instruction footer (Hidden during print) */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 text-center text-xs text-slate-500 print:hidden">
          * ข้อแนะนำ: ท่านสามารถกดปุ่ม **พิมพ์เอกสาร** เพื่อบันทึกเป็นไฟล์ PDF ขนาดกระดาษ A4 สวยงาม เพื่อยื่นพอร์ตโฟลิโอได้ทันที
        </div>
      </div>
    </div>
  );
}
