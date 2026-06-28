export interface Location {
  province: string;
  district: string;
  specific_place: string;
}

export interface Review {
  id: string;
  author: string;
  role: string; // e.g. "รุ่นพี่ ม.ปลาย" / "รุ่นพี่ มหาลัย"
  rating: number;
  comment: string;
  date?: string;
}

export interface Activity {
  id: string;
  activity_name: string;
  category: "สิ่งแวดล้อม" | "การศึกษา" | "บริจาค-แพ็คของ" | "ศิลปะ-บันเทิง";
  location: Location;
  hours_earned: number;
  application_steps: string[];
  skills_required: string[];
  target_faculty: string[];
  summary_thai: string;
  search_tags: string[];
  
  // Additional helpful fields for a complete application
  date_time: string;
  slots_total: number;
  slots_filled: number;
  benefits: string;
  verified: boolean;
  reviews?: Review[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: {
    text: string;
    score: "สิ่งแวดล้อม" | "การศึกษา" | "บริจาค-แพ็คของ" | "ศิลปะ-บันเทิง";
  }[];
}

export interface ChatMessage {
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export interface PortfolioItem {
  activityId: string;
  activityName: string;
  category: string;
  hours: number;
  dateCompleted: string;
  certificateUrl?: string;
  notes?: string;
}

export interface UserPortfolio {
  fullName: string;
  school: string;
  targetFaculty: string;
  completedHours: number;
  items: PortfolioItem[];
}
