import React from "react";
import { Activity } from "../types";
import { MapPin, Clock, Users, Award, Sparkles, CheckCircle } from "lucide-react";

interface ActivityCardProps {
  key?: string;
  activity: Activity;
  onViewDetails: (activity: Activity) => void;
}

export default function ActivityCard({ activity, onViewDetails }: ActivityCardProps) {
  // Category colors and icons
  const getCategoryTheme = (category: string) => {
    switch (category) {
      case "สิ่งแวดล้อม":
        return {
          bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
          badge: "bg-emerald-500",
          icon: "🌱",
          accentColor: "emerald"
        };
      case "การศึกษา":
        return {
          bg: "bg-violet-50 text-violet-700 border-violet-200",
          badge: "bg-violet-500",
          icon: "📚",
          accentColor: "violet"
        };
      case "บริจาค-แพ็คของ":
        return {
          bg: "bg-amber-50 text-amber-700 border-amber-200",
          badge: "bg-amber-500",
          icon: "📦",
          accentColor: "amber"
        };
      case "ศิลปะ-บันเทิง":
        return {
          bg: "bg-rose-50 text-rose-700 border-rose-200",
          badge: "bg-rose-500",
          icon: "🎨",
          accentColor: "rose"
        };
      default:
        return {
          bg: "bg-slate-50 text-slate-700 border-slate-200",
          badge: "bg-slate-500",
          icon: "🤝",
          accentColor: "slate"
        };
    }
  };

  const theme = getCategoryTheme(activity.category);
  const slotsLeft = activity.slots_total - activity.slots_filled;
  const progressPercent = (activity.slots_filled / activity.slots_total) * 100;

  return (
    <div 
      id={`activity-card-${activity.id}`}
      className="group relative flex flex-col bg-white rounded-3xl border border-slate-150 hover:border-emerald-500/30 transition-all duration-350 shadow-sm hover:shadow-lg overflow-hidden cursor-pointer h-full hover:-translate-y-1"
      onClick={() => onViewDetails(activity)}
    >
      {/* Category Top Banner */}
      <div className={`h-2 w-full ${theme.badge}`} />

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Header Tags */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${theme.bg}`}>
              <span className="mr-1">{theme.icon}</span>
              {activity.category}
            </span>
            {activity.verified && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                <CheckCircle className="w-3 h-3 text-blue-500" />
                Verified
              </span>
            )}
          </div>
          <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md flex items-center gap-1">
            <Award className="w-3.5 h-3.5" />
            +{activity.hours_earned} ชม.
          </span>
        </div>

        {/* Title */}
        <h3 className="font-sans font-semibold text-base text-slate-800 line-clamp-2 leading-snug group-hover:text-indigo-600 transition-colors duration-200 mb-2">
          {activity.activity_name}
        </h3>

        {/* Summary */}
        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4 flex-grow">
          {activity.summary_thai}
        </p>

        {/* Metadata Details */}
        <div className="space-y-2.5 text-xs text-slate-600 border-t border-slate-100 pt-3.5 mb-4">
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
            <span className="line-clamp-1">
              {activity.location.district}, {activity.location.province}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="line-clamp-1 text-slate-500">{activity.date_time || "ติดต่อหน่วยงานเพื่อตรวจสอบวันจัดงาน"}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span>
                สมัครแล้ว {activity.slots_filled}/{activity.slots_total} คน
              </span>
            </div>
            {slotsLeft <= 5 && slotsLeft > 0 ? (
              <span className="text-[10px] font-bold text-rose-500 animate-pulse bg-rose-50 px-1.5 py-0.5 rounded">
                ด่วน! เหลือ {slotsLeft} ที่นั่ง
              </span>
            ) : slotsLeft === 0 ? (
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                เต็มแล้ว
              </span>
            ) : null}
          </div>
        </div>

        {/* Target Faculty Suggestions */}
        <div className="bg-slate-50 rounded-lg p-2.5 mb-4 text-[11px] text-slate-700">
          <span className="font-semibold text-indigo-700 flex items-center gap-1 mb-1">
            <Sparkles className="w-3 h-3" />
            เหมาะยื่นเข้าพอร์ตคณะ:
          </span>
          <div className="flex flex-wrap gap-1">
            {activity.target_faculty.slice(0, 2).map((fac, i) => (
              <span key={i} className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-600">
                {fac}
              </span>
            ))}
            {activity.target_faculty.length > 2 && (
              <span className="text-slate-400 pl-0.5">+{activity.target_faculty.length - 2} คณะ</span>
            )}
          </div>
        </div>

        {/* Action button */}
        <button 
          id={`btn-view-${activity.id}`}
          className="w-full text-xs font-bold py-2.5 px-4 rounded-xl text-center bg-slate-50 hover:bg-emerald-600 border border-slate-100 hover:border-emerald-600 text-slate-700 hover:text-white transition-all duration-300"
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(activity);
          }}
        >
          ดูรายละเอียดและสมัครเข้าร่วม
        </button>
      </div>
    </div>
  );
}
