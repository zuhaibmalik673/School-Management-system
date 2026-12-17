import { useMemo, useState } from "react";
import {
  Bell,
  CalendarDays,
  ChartNoAxesColumn,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquareText,
  Send,
  UserRound,
  Wallet,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  ATTENDANCE_META,
  EVENT_TYPE_META,
  formatDate,
  formatMoney,
  fullName,
  gradeFromScore,
  todayISO,
  uid,
  type Announcement,
  type AttendanceRecord,
  type FeeRecord,
  type GradeRecord,
  type Message,
  type SchoolClass,
  type SchoolEvent,
  type Session,
  type Student,
  type Teacher,
} from "../types";
import { Avatar, Badge, Field, Modal, StatCard, btnPrimary, cardCls, inputCls } from "../components/ui";

interface StudentPortalProps {
  session: Session;
  students: Student[];
  classes: SchoolClass[];
  teachers: Teacher[];
  attendance: AttendanceRecord[];
  grades: GradeRecord[];
  fees: FeeRecord[];
  events: SchoolEvent[];
  announcements: Announcement[];
  messages: Message[];
  onUpdateStudent: (s: Student) => void;
  onSendMessage: (m: Message) => void;
  onLogout: () => void;
}

type Tab = "overview" | "profile" | "attendance" | "results" | "announcements" | "messages";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "attendance", label: "Attendance", icon: CalendarDays },
  { id: "results", label: "Results", icon: ChartNoAxesColumn },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "messages", label: "Messages", icon: MessageSquareText },
];

export default function StudentPortal({
  session,
  students,
  classes,
  teachers,
  attendance,
  grades,
  fees,
  events,
  announcements,
  messages,
  onUpdateStudent,
  onSendMessage,
  onLogout,
}: StudentPortalProps) {
  const [tab, setTab] = useState<Tab>("overview");
  const [pwOpen, setPwOpen] = useState(false);
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [draft, setDraft] = useState("");

  const me = useMemo(
    () => students.find((s) => s.id === session.studentId),
    [students, session.studentId]
  );

  const myClass = useMemo(
    () => classes.find((c) => c.id === me?.classId),
    [classes, me]
  );

  const classTeacher = useMemo(
    () => teachers.find((t) => t.id === myClass?.classTeacherId),
    [teachers, myClass]
  );

  if (!me) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <p>Student record not found.</p>
      </div>
    );
  }

  const myAttendance = attendance
    .filter((a) => a.studentId === me.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const presentCount = myAttendance.filter((a) => a.status === "present" || a.status === "late").length;
  const attendancePct = myAttendance.length ? Math.round((presentCount / myAttendance.length) * 100) : 0;
  const absents = myAttendance.filter((a) => a.status === "absent").length;

  const myGrades = grades.filter((g) => g.studentId === me.id);
  const avg =
    myGrades.length > 0
      ? Math.round((myGrades.reduce((s, g) => s + (g.score / g.maxScore) * 100, 0) / myGrades.length) * 10) / 10
      : null;

  const myFees = fees.filter((f) => f.studentId === me.id);
  const pendingFee = myFees
    .filter((f) => f.status !== "paid")
    .reduce((s, f) => s + f.amount, 0);

  const myEvents = events
    .filter((e) => e.date >= todayISO())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const myMessages = messages
    .filter(
      (m) =>
        (m.senderId === me.id && m.recipientId === "focal") ||
        (m.senderId === "focal" && m.recipientId === me.id)
    )
    .sort((a, b) => a.createdAt - b.createdAt);

  const handleSend = () => {
    const text = draft.trim();
    if (!text) return;
    onSendMessage({
      id: uid(),
      senderId: me.id,
      senderName: fullName(me.firstName, me.lastName),
      senderRole: "student",
      recipientId: "focal",
      recipientRole: "focal",
      text,
      createdAt: Date.now(),
      read: false,
    });
    setDraft("");
  };

  const changePassword = () => {
    if (curPw !== me.password) {
      setPwMsg("Current password is incorrect.");
      return;
    }
    if (newPw.length < 4) {
      setPwMsg("New password must be at least 4 characters.");
      return;
    }
    onUpdateStudent({ ...me, password: newPw });
    setPwMsg("");
    setCurPw("");
    setNewPw("");
    setPwOpen(false);
  };

  const time = (t: number) =>
    new Date(t).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-600 pb-16 text-white">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/15 blur-2xl animate-blob" />
        <div className="pointer-events-none absolute bottom-0 left-1/4 h-32 w-32 rounded-full bg-white/10 blur-2xl animate-blob" style={{ animationDelay: "-5s" }} />
        <div className="frost-grid pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-lg font-extrabold tracking-tight">EduManage</p>
              <p className="text-[11px] text-white/70">Student Portal</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold backdrop-blur transition-colors hover:bg-white/25"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>

        {/* Profile row */}
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="rounded-2xl ring-4 ring-white/20 animate-pop-in">
              <Avatar name={fullName(me.firstName, me.lastName)} size="lg" className="h-20 w-20 text-2xl" />
            </div>
            <div className="pb-1">
              <h1 className="font-display text-2xl font-extrabold tracking-tight animate-fade-up">
                {fullName(me.firstName, me.lastName)}
              </h1>
              <p className="text-sm text-white/80">
                Roll {me.rollNumber}
                {myClass ? ` · ${myClass.name} — Section ${myClass.section}` : ""}
              </p>
            </div>
            <div className="ml-auto hidden gap-2 sm:flex">
              <div className="rounded-xl bg-white/15 px-4 py-2 text-center backdrop-blur">
                <p className="font-display text-lg font-extrabold leading-none">{attendancePct}%</p>
                <p className="text-[10px] text-white/70">Attendance</p>
              </div>
              <div className="rounded-xl bg-white/15 px-4 py-2 text-center backdrop-blur">
                <p className="font-display text-lg font-extrabold leading-none">
                  {avg !== null ? `${avg}%` : "—"}
                </p>
                <p className="text-[10px] text-white/70">Average</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-0 z-20 -mt-8 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
          {TABS.map((t) => {
            const active = tab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all",
                  active
                    ? "bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 text-white shadow-ice"
                    : "text-slate-500 hover:bg-white/70 dark:text-slate-400 dark:hover:bg-slate-900"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6 animate-fade-up">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard label="Attendance" value={`${attendancePct}%`} icon={CalendarDays} iconCls="text-fuchsia-500 bg-fuchsia-500/10" sub={`${absents} absents this term`} />
              <StatCard label="Average" value={avg !== null ? `${avg}%` : "—"} icon={ChartNoAxesColumn} iconCls="text-violet-500 bg-violet-500/10" sub={`${myGrades.length} subjects`} />
              <StatCard label="Pending Fees" value={formatMoney(pendingFee)} icon={Wallet} iconCls="text-amber-500 bg-amber-500/10" sub={`${myFees.filter((f) => f.status === "paid").length} paid`} />
              <StatCard label="Class Teacher" value={classTeacher ? classTeacher.firstName : "—"} icon={UserRound} iconCls="text-emerald-500 bg-emerald-500/10" sub={classTeacher?.subject || "Not assigned"} />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className={cn(cardCls, "overflow-hidden")}>
                <div className="flex items-center gap-2.5 border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-5 py-3.5 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 text-white">
                    <Bell className="h-4 w-4" />
                  </span>
                  <h3 className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">Recent Announcements</h3>
                </div>
                <div className="space-y-3 p-5">
                  {announcements.slice(0, 3).map((a) => (
                    <div key={a.id} className="rounded-xl border border-white/70 bg-white/50 p-3.5 shadow-soft dark:border-slate-700/60 dark:bg-slate-800/50">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                          {a.pinned && "📌 "}
                          {a.title}
                        </p>
                        <span className="shrink-0 text-[10px] font-medium text-slate-400">{formatDate(a.date)}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{a.body}</p>
                    </div>
                  ))}
                  {announcements.length === 0 && (
                    <p className="text-xs text-slate-400">No announcements yet.</p>
                  )}
                </div>
              </div>

              <div className={cn(cardCls, "overflow-hidden")}>
                <div className="flex items-center gap-2.5 border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-5 py-3.5 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 text-white">
                    <CalendarDays className="h-4 w-4" />
                  </span>
                  <h3 className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">Upcoming Events</h3>
                </div>
                <div className="space-y-3 p-5">
                  {myEvents.map((e) => (
                    <div key={e.id} className="flex items-center gap-3 rounded-xl border border-white/70 bg-white/50 p-3.5 shadow-soft dark:border-slate-700/60 dark:bg-slate-800/50">
                      <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white">
                        <span className="text-sm font-extrabold leading-none">{e.date.slice(8, 10)}</span>
                        <span className="text-[8px] uppercase">{new Date(e.date + "T00:00:00").toLocaleString(undefined, { month: "short" })}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">{e.title}</p>
                        <Badge className={EVENT_TYPE_META[e.type].badge}>{EVENT_TYPE_META[e.type].label}</Badge>
                      </div>
                    </div>
                  ))}
                  {myEvents.length === 0 && (
                    <p className="text-xs text-slate-400">No upcoming events.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PROFILE */}
        {tab === "profile" && (
          <div className="grid gap-6 lg:grid-cols-3 animate-fade-up">
            <div className={cn(cardCls, "p-6 text-center lg:col-span-1")}>
              <Avatar name={fullName(me.firstName, me.lastName)} size="lg" className="mx-auto h-24 w-24 text-3xl" />
              <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
                {fullName(me.firstName, me.lastName)}
              </h2>
              <p className="text-xs text-slate-400">Roll No. {me.rollNumber}</p>
              <div className="mt-3 flex justify-center">
                <Badge
                  className={
                    me.status === "active"
                      ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400"
                      : "bg-slate-500/10 text-slate-500 ring-slate-500/25"
                  }
                >
                  {me.status}
                </Badge>
              </div>
              <button
                onClick={() => setPwOpen(true)}
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:border-fuchsia-300 hover:text-fuchsia-600 dark:border-slate-700 dark:text-slate-300"
              >
                <KeyRound className="h-3.5 w-3.5" /> Change Password
              </button>
            </div>

            <div className={cn(cardCls, "p-6 lg:col-span-2")}>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Personal Information</h3>
              <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                {[
                  ["Roll Number", me.rollNumber],
                  ["Class", myClass ? `${myClass.name} — ${myClass.section}` : "—"],
                  ["Class Teacher", classTeacher ? `${fullName(classTeacher.firstName, classTeacher.lastName)} (${classTeacher.subject})` : "—"],
                  ["Gender", me.gender],
                  ["Date of Birth", formatDate(me.dob)],
                  ["Blood Group", me.bloodGroup],
                  ["Email", me.email],
                  ["Phone", me.phone],
                  ["Guardian", me.guardianName],
                  ["Guardian Phone", me.guardianPhone],
                  ["Address", me.address],
                  ["Enrolled", formatDate(me.enrollmentDate)],
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{value || "—"}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ATTENDANCE */}
        {tab === "attendance" && (
          <div className="space-y-5 animate-fade-up">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(["present", "absent", "late", "leave"] as const).map((st) => {
                const count = myAttendance.filter((a) => a.status === st).length;
                return (
                  <div key={st} className={cn(cardCls, "flex items-center gap-3 p-4")}>
                    <span className={cn("h-3 w-3 rounded-full", ATTENDANCE_META[st].btn.split(" ")[0])} />
                    <div>
                      <p className="text-xl font-bold text-slate-900 dark:text-white">{count}</p>
                      <p className="text-[11px] font-medium text-slate-400">{ATTENDANCE_META[st].label}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={cn(cardCls, "overflow-hidden")}>
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 dark:border-slate-800">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Attendance History</p>
                <p className="text-xs text-slate-400">Last {myAttendance.length} school days</p>
              </div>
              <div className="divide-y divide-slate-50 dark:divide-slate-800/60">
                {myAttendance.map((a) => (
                  <div key={a.id} className="flex items-center justify-between px-5 py-3">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{formatDate(a.date)}</p>
                    <Badge className={ATTENDANCE_META[a.status].badge}>{ATTENDANCE_META[a.status].label}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* RESULTS */}
        {tab === "results" && (
          <div className="space-y-5 animate-fade-up">
            {myGrades.length === 0 ? (
              <div className={cn(cardCls, "py-14 text-center")}>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">No results published yet</p>
                <p className="mt-1 text-xs text-slate-400">Your results will appear here once published.</p>
              </div>
            ) : (
              <>
                <div className={cn(cardCls, "flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-fuchsia-500/5 to-violet-500/5 p-6")}>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Overall Average</p>
                    <p className="font-display text-4xl font-extrabold text-slate-900 dark:text-white">
                      {avg !== null ? `${avg}%` : "—"}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Grade</p>
                    <p className="font-display text-4xl font-extrabold text-fuchsia-600 dark:text-fuchsia-400">
                      {avg !== null ? gradeFromScore(avg, 100) : "—"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {myGrades.map((g) => {
                    const pct = Math.round((g.score / g.maxScore) * 100);
                    return (
                      <div key={g.id} className={cn(cardCls, "p-5")}>
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{g.subject}</p>
                          <Badge
                            className={
                              pct >= 80
                                ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400"
                                : pct >= 60
                                  ? "bg-amber-500/10 text-amber-600 ring-amber-500/25 dark:text-amber-400"
                                  : "bg-rose-500/10 text-rose-600 ring-rose-500/25 dark:text-rose-400"
                            }
                          >
                            {gradeFromScore(g.score, g.maxScore)}
                          </Badge>
                        </div>
                        <div className="mt-3 flex items-end justify-between">
                          <p className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                            {g.score}
                            <span className="text-sm font-semibold text-slate-400">/{g.maxScore}</span>
                          </p>
                          <p className="text-xs font-semibold text-slate-400">{g.term}</p>
                        </div>
                        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-violet-500 transition-all duration-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* ANNOUNCEMENTS */}
        {tab === "announcements" && (
          <div className="space-y-4 animate-fade-up">
            {announcements.map((a) => (
              <div key={a.id} className={cn(cardCls, "p-5 transition-all hover:-translate-y-0.5 hover:shadow-md")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/10">
                      <Megaphone className="h-4.5 w-4.5 text-fuchsia-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {a.pinned && "📌 "}
                        {a.title}
                      </p>
                      <p className="text-[11px] text-slate-400">{formatDate(a.date)}</p>
                    </div>
                  </div>
                  {a.pinned && (
                    <Badge className="bg-rose-500/10 text-rose-600 ring-rose-500/25 dark:text-rose-400">PINNED</Badge>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{a.body}</p>
              </div>
            ))}
            {announcements.length === 0 && (
              <div className={cn(cardCls, "py-14 text-center")}>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">No announcements</p>
              </div>
            )}
          </div>
        )}

        {/* MESSAGES */}
        {tab === "messages" && (
          <div className={cn(cardCls, "flex flex-col overflow-hidden animate-fade-up")}>
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
              <Avatar name="Focal Person" />
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  School Office — Focal Person
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-pulse-ring" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  You can message only the Focal Person — they reply here
                </p>
              </div>
            </div>

            <div className="flex-1 space-y-3 bg-slate-50/60 p-5 dark:bg-slate-950/40" style={{ minHeight: 360 }}>
              {myMessages.length === 0 && (
                <p className="py-10 text-center text-xs text-slate-400">
                  Ask the Focal Person anything about attendance, fees,
                  assignments or school events!
                </p>
              )}
              {myMessages.map((m) => {
                const mine = m.senderRole === "student";
                return (
                  <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm animate-fade-up",
                        mine
                          ? "rounded-br-md bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 text-white shadow-ice"
                          : "rounded-bl-md bg-white text-slate-700 ring-1 ring-slate-200/70 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
                      )}
                    >
                      <p className="leading-relaxed">{m.text}</p>
                      <p className={cn("mt-1 text-[10px]", mine ? "text-white/70" : "text-slate-400")}>
                        {time(m.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Type your message to the school office…"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition-all focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                onClick={handleSend}
                disabled={!draft.trim()}
                className="btn-shine inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 text-white shadow-ice transition-all hover:brightness-110 active:scale-95 disabled:opacity-40"
                aria-label="Send"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Change password modal */}
      <Modal open={pwOpen} title="Change Password" onClose={() => setPwOpen(false)}>
        <div className="space-y-4">
          <Field label="Current password">
            <input
              type="password"
              className={inputCls}
              value={curPw}
              onChange={(e) => setCurPw(e.target.value)}
            />
          </Field>
          <Field label="New password">
            <input
              type="password"
              className={inputCls}
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
            />
          </Field>
          {pwMsg && <p className="text-xs font-medium text-rose-500">{pwMsg}</p>}
          <button onClick={changePassword} className={cn(btnPrimary, "w-full")}>
            Update Password
          </button>
        </div>
      </Modal>
    </div>
  );
}
