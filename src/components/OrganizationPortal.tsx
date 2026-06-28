import React, { useState, useEffect } from "react";
import { Activity } from "../types";
import { Sparkles, FileJson, AlertCircle, CheckCircle2, Copy, FileText, ChevronRight, RefreshCw, Send, Plus } from "lucide-react";

interface OrganizationPortalProps {
  onPublishActivity: (activity: Omit<Activity, "id" | "slots_filled" | "verified">) => void;
  onClassifyRawText?: (text: string) => Promise<any>;
}

export default function OrganizationPortal({ onPublishActivity, onClassifyRawText }: OrganizationPortalProps) {
  
  // Form States
  const [activityName, setActivityName] = useState("");
  const [category, setCategory] = useState<"สิ่งแวดล้อม" | "การศึกษา" | "บริจาค-แพ็คของ" | "ศิลปะ-บันเทิง">("สิ่งแวดล้อม");
  const [province, setProvince] = useState("กรุงเทพมหานคร");
  const [district, setDistrict] = useState("");
  const [specificPlace, setSpecificPlace] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [hoursEarned, setHoursEarned] = useState(6);
  const [slotsTotal, setSlotsTotal] = useState(30);
  const [benefits, setBenefits] = useState("");
  const [rawText, setRawText] = useState("");
  const [stepsInput, setStepsInput] = useState([
    "กดสมัครเข้าร่วมในแอปพลิเคชัน ก้าวจิตอาสา",
    "รอระบบทำการส่งจดหมายตอบรับพร้อมคิวอาร์โค้ดสแกนทางเมล",
    "สแกนเพื่อรายงานตัวเช็กอิน ณ สถานที่ตามกำหนดการจริงและเริ่มดำเนินกิจกรรมเก็บชั่วโมง"
  ]);

  // AI copywriting state
  const [rawCopywriteInput, setRawCopywriteInput] = useState("");
  const [aiCopywriteResult, setAiCopywriteResult] = useState("");
  const [isCopywritingLoading, setIsCopywritingLoading] = useState(false);

  // AI Classification state (messy text input -> parsed JSON schema)
  const [messyClipboardText, setMessyClipboardText] = useState("");
  const [aiClassifyResultJson, setAiClassifyResultJson] = useState<any>(null);
  const [isClassifyLoading, setIsClassifyLoading] = useState(false);

  // Validation Quality Score
  const [qualityScore, setQualityScore] = useState(0);
  const [missingRequirements, setMissingRequirements] = useState<string[]>([]);
  const [successPublishMessage, setSuccessPublishMessage] = useState("");

  // Data Quality check evaluator
  useEffect(() => {
    const missing: string[] = [];
    
    if (!activityName.trim()) missing.push("ชื่อกิจกรรมจิตอาสา");
    if (!dateTime.trim()) missing.push("วันเวลาจัดกิจกรรม");
    if (!specificPlace.trim() || !province.trim() || !district.trim()) missing.push("สถานที่และพิกัดที่ชัดเจน");
    if (!slotsTotal || slotsTotal <= 0) missing.push("จำนวนสมัครที่รับ (Slots)");
    if (!benefits.trim()) missing.push("สวัสดิการสำหรับผู้สมัคร");
    if (!hoursEarned || hoursEarned <= 0) missing.push("จำนวนชั่วโมงสะสมที่ผู้รับจะได้รับ");
    if (stepsInput.some(s => !s.trim())) missing.push("ขั้นตอนการสมัครแบบ Step-by-Step");

    setMissingRequirements(missing);
    
    // Calculate quality score (7 categories total)
    const totalFilled = 7 - missing.length;
    const score = Math.round((totalFilled / 7) * 100);
    setQualityScore(score);
  }, [activityName, dateTime, province, district, specificPlace, slotsTotal, benefits, hoursEarned, stepsInput]);

  // Handle AI Copywrite
  const handleAICopywrite = async () => {
    if (!rawCopywriteInput.trim() || isCopywritingLoading) return;
    setIsCopywritingLoading(true);
    setAiCopywriteResult("");
    
    try {
      const res = await fetch("/api/gemini/copywrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ raw_text: rawCopywriteInput })
      });
      
      const data = await res.json();
      setAiCopywriteResult(data.text);
    } catch (e) {
      console.error(e);
      setAiCopywriteResult("⚠️ ไม่สามารถประมวลผล copywriting ได้ชั่วคราวกรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsCopywritingLoading(false);
    }
  };

  // Handle AI Classification / JSON mode
  const handleAIClassify = async () => {
    if (!messyClipboardText.trim() || isClassifyLoading) return;
    setIsClassifyLoading(true);
    setAiClassifyResultJson(null);
    
    try {
      const res = await fetch("/api/gemini/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: messyClipboardText })
      });
      
      const data = await res.json();
      setAiClassifyResultJson(data);
    } catch (e) {
      console.error(e);
      alert("ล้มเหลวในการสกัดโครงสร้าง ข้อมูลในข้อความอาจไม่เพียงพอ");
    } finally {
      setIsClassifyLoading(false);
    }
  };

  // Apply parsed JSON into form inputs automatically
  const applyJsonToForm = () => {
    if (!aiClassifyResultJson) return;
    
    setActivityName(aiClassifyResultJson.activity_name || "");
    setCategory(aiClassifyResultJson.category || "สิ่งแวดล้อม");
    
    if (aiClassifyResultJson.location) {
      setProvince(aiClassifyResultJson.location.province || "กรุงเทพมหานคร");
      setDistrict(aiClassifyResultJson.location.district || "");
      setSpecificPlace(aiClassifyResultJson.location.specific_place || "");
    }
    
    setHoursEarned(Number(aiClassifyResultJson.hours_earned) || 6);
    setBenefits(aiClassifyResultJson.summary_thai || "");
    setRawText(aiClassifyResultJson.summary_thai || "");
    
    if (aiClassifyResultJson.application_steps && Array.isArray(aiClassifyResultJson.application_steps)) {
      setStepsInput(aiClassifyResultJson.application_steps);
    }
    
    // Clear classified view and alert
    setAiClassifyResultJson(null);
    setMessyClipboardText("");
    alert("✨ กรอกแบบฟอร์มอัตโนมัติจากข้อมูล AI สำเร็จ! กรุณาตรวจสอบและกดเผยแพร่ได้เลยครับ");
  };

  // Handle Publish Submit
  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (qualityScore < 100) {
      alert("ไม่สามารถสร้างกิจกรรมได้: ข้อมูลกิจกรรมยังไม่ผ่านเกณฑ์คุณภาพ 100% กรุณากรอกหัวข้อที่ทักท้วงให้ครบถ้วนก่อนส่งระบบครับ");
      return;
    }

    onPublishActivity({
      activity_name: activityName,
      category,
      location: {
        province,
        district,
        specific_place: specificPlace
      },
      hours_earned: hoursEarned,
      application_steps: stepsInput,
      skills_required: ["การจัดการพิกัด", "วินัยใส่ใจ", "จิตสาธารณะ"],
      target_faculty: category === "สิ่งแวดล้อม" ? ["คณะวนศาสตร์", "คณะเกษตร"] :
                      category === "การศึกษา" ? ["คณะครุศาสตร์", "คณะศึกษาศาสตร์"] :
                      category === "บริจาค-แพ็คของ" ? ["คณะโลจิสติกส์", "คณะบริหาร"] :
                      ["คณะศิลปกรรมศาสตร์", "คณะนิเทศศาสตร์"],
      summary_thai: rawText || "ร่วมบำเพ็ญกิจกรรมเพื่อฟื้นฟูช่วยเหลือชุมชนร่วมใจ",
      search_tags: [`#${category}`, `#${province}`, "#ก้าวจิตอาสาใหม่"],
      date_time: dateTime,
      slots_total: slotsTotal,
      benefits: benefits
    });

    setSuccessPublishMessage("🎉 บันทึกและอนุมัติกิจกรรมจิตอาสาสำเร็จ! ข้อมูลถูกส่งเข้าฐานระบบค้นหาเรียบร้อยแล้ว");
    
    // Reset form fields
    setActivityName("");
    setDistrict("");
    setSpecificPlace("");
    setDateTime("");
    setBenefits("");
    setRawText("");
    
    setTimeout(() => {
      setSuccessPublishMessage("");
    }, 5000);
  };

  const handleStepChange = (index: number, val: string) => {
    const updated = [...stepsInput];
    updated[index] = val;
    setStepsInput(updated);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Info */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-[10px] bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-100 uppercase font-bold tracking-wider">
            Organization Center
          </span>
          <h2 className="text-lg font-black text-slate-800 mt-2 font-sans">
            ระบบบริหารจัดการกิจกรรมและสถิติตรวจสอบหลังบ้าน
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            แผงควบคุมหลักสำหรับ NGOs, มูลนิธิ และผู้สร้างกิจกรรม เพื่อการสร้างโพสต์จิตอาสาที่มีคุณภาพและดึงดูดใจเยาวชนรุ่นใหม่
          </p>
        </div>
      </div>

      {/* Success Banner */}
      {successPublishMessage && (
        <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-4 rounded-xl flex items-center gap-2 text-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successPublishMessage}</span>
        </div>
      )}

      {/* Grid Layout - AI Helpers Side Panel & Main Form Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form & Data Quality Checker */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Real-time DQC validation Box */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 animate-pulse" />
                <h3 className="text-xs font-bold text-slate-800 font-sans">
                  เกณฑ์ตรวจสอบคุณภาพข้อมูล (Data Quality Control Checklist)
                </h3>
              </div>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                qualityScore === 100 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
              }`}>
                ผ่านเกณฑ์คุณภาพ {qualityScore}%
              </span>
            </div>

            <div className="text-xs text-slate-600 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[11px] text-slate-700">เกณฑ์บังคับ 7 ข้อหลัก (คุณลักษณะความน่าเชื่อถือ):</span>
              </div>
              
              {qualityScore === 100 ? (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl flex items-center gap-2 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>กราบเรียนเชิญเผยแพร่ได้ทันที! โครงสร้างข้อมูลของคุณสมบูรณ์ตรงสเปกและปลอดภัยสูงสุดสำหรับเยาวชนครับ</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-400 font-medium">ทางระบบก้าวอาสาใคร่ขอความร่วมมือสุภาพ กรุณาระบุข้อมูลส่วนที่ขาดหายดังนี้ครับ:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {missingRequirements.map((req, idx) => (
                      <span key={idx} className="bg-rose-50 text-rose-700 border border-rose-100 px-2 py-0.5 rounded-md text-[10px] font-bold">
                        ⚠️ ขาด: {req}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Publishing Form Card */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-sans font-bold text-sm text-slate-800 flex items-center gap-2">
              <Plus className="w-4.5 h-4.5 text-emerald-600" />
              สร้างและเผยแพร่ข่าวรับสมัครกิจกรรมจิตอาสาใหม่
            </h3>

            <form onSubmit={handlePublishSubmit} className="space-y-4 text-xs">
              
              {/* Activity Name */}
              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">ชื่อกิจกรรม (ดึงดูดใจวัยรุ่น)</label>
                <input
                  type="text"
                  value={activityName}
                  onChange={(e) => setActivityName(e.target.value)}
                  placeholder="เช่น 🌱 อาสาลงเรือฟื้นฟูวิถีชีวิตป่าเลนบางปู..."
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-indigo-500 bg-slate-50 placeholder-slate-400"
                />
              </div>

              {/* Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">หมวดหมู่โครงการหลัก</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50 text-slate-700 cursor-pointer focus:outline-none focus:border-indigo-500"
                  >
                    <option value="สิ่งแวดล้อม">สิ่งแวดล้อม 🌱</option>
                    <option value="การศึกษา">การศึกษา 📚</option>
                    <option value="บริจาค-แพ็คของ">บริจาค-แพ็คของ 📦</option>
                    <option value="ศิลปะ-บันเทิง">ศิลปะ-บันเทิง 🎨</option>
                  </select>
                </div>

                {/* Day Time */}
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">วันเวลาจัดกิจกรรม</label>
                  <input
                    type="text"
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
                    placeholder="เช่น วันอาทิตย์ที่ 12 กรกฎาคม 2026 เวลา 08:30 น."
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-indigo-500 bg-slate-50 placeholder-slate-400"
                  />
                </div>
              </div>

              {/* Location Detail Group */}
              <div className="bg-slate-50 p-3.5 border border-slate-200/50 rounded-xl space-y-3">
                <span className="font-bold text-[10px] text-slate-400 uppercase tracking-wider block">พิกัดและสถานที่จัดกิจกรรม</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">จังหวัด</label>
                    <input
                      type="text"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      placeholder="เช่น สมุทรปราการ"
                      className="w-full border border-slate-250 bg-white rounded-lg px-2.5 py-2 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">อำเภอ/เขต</label>
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="เช่น ดอนเมือง"
                      className="w-full border border-slate-250 bg-white rounded-lg px-2.5 py-2 text-slate-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">สถานที่อย่างละเอียด (จุดลงรถ หรือชื่อคลัง/โรงเรียน)</label>
                  <input
                    type="text"
                    value={specificPlace}
                    onChange={(e) => setSpecificPlace(e.target.value)}
                    placeholder="เช่น อาคารคลังสินค้า บีทีเอสเคหะประตู 3"
                    className="w-full border border-slate-250 bg-white rounded-lg px-2.5 py-2 text-slate-800"
                  />
                </div>
              </div>

              {/* Slots and Hours */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">จำนวนที่นั่งที่รับสมัคร (คน)</label>
                  <input
                    type="number"
                    value={slotsTotal}
                    onChange={(e) => setSlotsTotal(Number(e.target.value))}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-indigo-500 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">จำนวนชั่วโมงสะสมที่ผู้รับจะได้รับ</label>
                  <input
                    type="number"
                    value={hoursEarned}
                    onChange={(e) => setHoursEarned(Number(e.target.value))}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-indigo-500 bg-slate-50"
                  />
                </div>
              </div>

              {/* Benefits */}
              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">สวัสดิการที่จัดเตรียมไว้ให้ผู้เข้าร่วม</label>
                <input
                  type="text"
                  value={benefits}
                  onChange={(e) => setBenefits(e.target.value)}
                  placeholder="เช่น เกียรติบัตรรับรองเวลา 8 ชม., รถรับส่งจากสถานีรถไฟฟ้า, อาหารว่างฟรี"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-indigo-500 bg-slate-50 placeholder-slate-400"
                />
              </div>

              {/* Raw / Official description text */}
              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">สรุปย่อหรือสโลแกนเชิญชวนกิจกรรม (ไม่เกิน 2 บรรทัด)</label>
                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="เช่น ชวนน้อง ๆ คัดแยกสิ่งของ ยา แว่นตาส่งผู้สบภัยพิบัติน้ำท่วม เพื่อปั้นผลงานพอร์ตให้แน่นและทำความดีกัน!"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-indigo-500 bg-slate-50 placeholder-slate-400 h-16 resize-none"
                />
              </div>

              {/* Step-by-Step Join Inputs */}
              <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-150">
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">
                  ขั้นตอนรับสมัครและเข้าร่วม (Step-by-Step 1-2-3)
                </span>
                <div className="space-y-2">
                  {stepsInput.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-300 text-slate-800 font-mono font-bold flex items-center justify-center text-xs flex-shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={step}
                        onChange={(e) => handleStepChange(idx, e.target.value)}
                        className="flex-grow border border-slate-200 bg-white rounded-lg px-2.5 py-2 text-slate-800 text-[11px]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                id="btn-publish-activity"
                disabled={qualityScore < 100}
                className={`w-full font-bold py-3.5 px-4 rounded-xl text-center transition-all cursor-pointer ${
                  qualityScore === 100 
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md" 
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                🚀 บันทึกและอนุมัติโพสต์กิจกรรม (Publish Live)
              </button>

            </form>
          </div>

        </div>

        {/* Right Column: AI Co-Working Tools */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* AI Copywriter Card */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-start gap-2.5">
              <div className="bg-emerald-500 text-white w-8 h-8 rounded-lg flex items-center justify-center shadow-md">
                <Sparkles className="w-4 h-4 animate-spin delay-1000" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-sm text-slate-800">
                  ระบบช่วยร่างและปรับสำนวน (AI Content Creator)
                </h3>
                <p className="text-[11px] text-slate-400">
                  แปลงหัวข้อที่เป็นทางการและกระด้าง ให้เป็นภาษาสำนวนวัยรุ่น Gen Z ที่ดึงดูดใจและเข้าใจง่ายในทันที
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] text-slate-500 font-bold mb-1">พิมพ์คำโปรโมตดิบที่เป็นทางการลงที่นี่</label>
                <textarea
                  value={rawCopywriteInput}
                  onChange={(e) => setRawCopywriteInput(e.target.value)}
                  placeholder="เช่น ขอประกาศข่าวเชิญชวนผู้มีจิตศรัทธาสมัครบำเพ็ญสาธารณประโยชน์เพื่อขจัดขยะชายหาด..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 bg-slate-50 h-20 resize-none focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                id="btn-trigger-copywrite"
                onClick={handleAICopywrite}
                disabled={!rawCopywriteInput.trim() || isCopywritingLoading}
                className="w-full bg-slate-900 hover:bg-indigo-600 text-white text-[11px] font-bold py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                {isCopywritingLoading ? "🔄 กำลังเรียบเรียงเป็นสำนวนวัยรุ่น..." : "✍️ ปรับเป็นภาษาโดนใจวัยรุ่นทันที!"}
              </button>

              {aiCopywriteResult && (
                <div className="p-3.5 bg-indigo-50 border border-indigo-100 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-bold text-indigo-700">
                    <span>✨ ผลลัพธ์ภาษาวัยรุ่น (วัยรุ่นชอบ!):</span>
                    <button
                      id="btn-copy-copywrite"
                      onClick={() => {
                        navigator.clipboard.writeText(aiCopywriteResult);
                        alert("คัดลอกคำโฆษณา AI สำเร็จ!");
                      }}
                      className="text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> คัดลอก
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-sans font-medium whitespace-pre-wrap">{aiCopywriteResult}</p>
                </div>
              )}
            </div>
          </div>

          {/* AI Automatic Classify Mode / JSON Mode (Requirement 3: back-end JSON automatic extraction) */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-start gap-2.5">
              <div className="bg-emerald-600 text-white w-8 h-8 rounded-lg flex items-center justify-center shadow-md">
                <FileJson className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-sm text-slate-800">
                  ระบบ AI สกัดข้อมูลหลังบ้านอัตโนมัติ (JSON mode)
                </h3>
                <p className="text-[11px] text-slate-400">
                  สกัดข้อความดิบหรือประวัติข่าวประกาศขนาดใหญ่ ออกมาเป็นฐานข้อมูล JSON และออโต้ฟิลฟอร์มกรอกข้อมูลอัตโนมัติด้วยคลิกเดียว!
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] text-slate-500 font-bold mb-1">วางเอกสารดิบ / ประวัติข่าวลอย ๆ ที่นี่</label>
                <textarea
                  value={messyClipboardText}
                  onChange={(e) => setMessyClipboardText(e.target.value)}
                  placeholder="วางคำอธิบายลอย ๆ สะเปะสะปะได้เลย เช่น 'มูลนิธิเพื่อการศึกษาจะทำกิจกรรมสอนหนังสือเด็กที่แม่สายวันที่ 12 มีนาคม ชวนเด็กศึกษาศาสตร์มากันนะ ได้สะสม 12 ชม. สวัสดิการเพียบสมัครทางไลน์...'"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 bg-slate-50 h-28 resize-none focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                id="btn-trigger-classify"
                onClick={handleAIClassify}
                disabled={!messyClipboardText.trim() || isClassifyLoading}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold py-2.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
              >
                {isClassifyLoading ? "🔄 กำลังสกัดโครงสร้างข้อมูล JSON..." : "⚡ สกัดเป็นโครงสร้างฐานข้อมูล JSON"}
              </button>

              {aiClassifyResultJson && (
                <div className="space-y-3">
                  <div className="p-3 bg-slate-900 text-emerald-400 rounded-xl font-mono text-[10px] overflow-x-auto max-h-56 scrollbar-thin border border-slate-800">
                    <pre>{JSON.stringify(aiClassifyResultJson, null, 2)}</pre>
                  </div>
                  
                  <button
                    id="btn-apply-classify-json"
                    onClick={applyJsonToForm}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold py-2.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                  >
                    💾 นำข้อมูลสกัดนี้กรอกฟอร์มอัตโนมัติ (Auto-Fill)
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
