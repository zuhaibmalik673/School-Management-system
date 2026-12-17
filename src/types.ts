export type Gender = "male" | "female";
export type StudentStatus = "active" | "inactive";
export type AttendanceStatus = "present" | "absent" | "late" | "leave";
export type FeeStatus = "paid" | "pending" | "overdue";
export type EventType = "exam" | "holiday" | "event" | "meeting" | "result";
export type Role = "focal" | "student";

export interface Student {
  id: string;
  rollNumber: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  dob: string;
  email: string;
  phone: string;
  address: string;
  guardianName: string;
  guardianPhone: string;
  bloodGroup: string;
  classId: string;
  enrollmentDate: string;
  status: StudentStatus;
  password: string;
}

export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
  qualification: string;
  experience: number;
  joinDate: string;
  salary: number;
  status: StudentStatus;
}

export interface SchoolClass {
  id: string;
  name: string;
  section: string;
  room: string;
  classTeacherId: string;
  capacity: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // yyyy-mm-dd
  status: AttendanceStatus;
}

export interface GradeRecord {
  id: string;
  studentId: string;
  subject: string;
  score: number;
  maxScore: number;
  term: string;
  year: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  title: string;
  amount: number;
  dueDate: string;
  status: FeeStatus;
  paidDate?: string;
  method?: string;
}

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  type: EventType;
  description: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date: string;
  pinned?: boolean;
}

export interface Message {
  id: string;
  senderId: string; // "focal" or student id
  senderName: string;
  senderRole: Role;
  recipientId: string;
  recipientRole: Role;
  text: string;
  createdAt: number;
  read: boolean;
}

export interface Session {
  role: Role;
  name: string;
  studentId?: string;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatMoney(n: number): string {
  return n.toLocaleString(undefined, {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  });
}

export function initials(first: string, last: string): string {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export function fullName(first: string, last: string): string {
  return `${first} ${last}`;
}

export function gradeFromScore(score: number, maxScore: number): string {
  const pct = (score / maxScore) * 100;
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
}

/* ---------- Amount in words (PKR) ---------- */
const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : "");
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  let s = "";
  if (h) s += ONES[h] + " Hundred";
  if (rest) s += (s ? " " : "") + twoDigits(rest);
  return s;
}

export function amountInWords(amount: number): string {
  if (!amount) return "Zero Rupees Only";
  let n = Math.floor(amount);
  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  const lakh = Math.floor(n / 100000);
  n %= 100000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  const parts: string[] = [];
  if (crore) parts.push(twoDigits(crore) + " Crore");
  if (lakh) parts.push(twoDigits(lakh) + " Lakh");
  if (thousand) parts.push(twoDigits(thousand) + " Thousand");
  if (n) parts.push(threeDigits(n));
  return parts.join(" ") + " Rupees Only";
}

export const SUBJECTS = [
  "Mathematics",
  "English",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "History",
  "Geography",
  "Islamiat",
  "Urdu",
] as const;

export const TERMS = ["Term 1", "Term 2", "Final"] as const;

export const EVENT_TYPE_META: Record<EventType, { label: string; badge: string; dot: string }> = {
  exam: {
    label: "Exam",
    badge: "bg-rose-500/10 text-rose-600 ring-rose-500/25 dark:text-rose-400",
    dot: "bg-rose-500",
  },
  holiday: {
    label: "Holiday",
    badge: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  event: {
    label: "Event",
    badge: "bg-fuchsia-500/10 text-fuchsia-600 ring-fuchsia-500/25 dark:text-fuchsia-400",
    dot: "bg-fuchsia-500",
  },
  meeting: {
    label: "Meeting",
    badge: "bg-amber-500/10 text-amber-600 ring-amber-500/25 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  result: {
    label: "Result",
    badge: "bg-sky-500/10 text-sky-600 ring-sky-500/25 dark:text-sky-400",
    dot: "bg-sky-500",
  },
};

export const ATTENDANCE_META: Record<AttendanceStatus, { label: string; badge: string; btn: string }> = {
  present: {
    label: "Present",
    badge: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400",
    btn: "bg-emerald-500 text-white border-emerald-500",
  },
  absent: {
    label: "Absent",
    badge: "bg-rose-500/10 text-rose-600 ring-rose-500/25 dark:text-rose-400",
    btn: "bg-rose-500 text-white border-rose-500",
  },
  late: {
    label: "Late",
    badge: "bg-amber-500/10 text-amber-600 ring-amber-500/25 dark:text-amber-400",
    btn: "bg-amber-500 text-white border-amber-500",
  },
  leave: {
    label: "Leave",
    badge: "bg-sky-500/10 text-sky-600 ring-sky-500/25 dark:text-sky-400",
    btn: "bg-sky-500 text-white border-sky-500",
  },
};

export const GENDER_META: Record<Gender, string> = {
  male: "text-sky-600 bg-sky-500/10 ring-sky-500/25 dark:text-sky-400",
  female: "text-pink-600 bg-pink-500/10 ring-pink-500/25 dark:text-pink-400",
};

export const AVATAR_GRADIENTS = [
  "from-fuchsia-500 to-purple-600",
  "from-purple-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-sky-500 to-cyan-600",
];

export function avatarGradient(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 997;
  return AVATAR_GRADIENTS[h % AVATAR_GRADIENTS.length];
}
