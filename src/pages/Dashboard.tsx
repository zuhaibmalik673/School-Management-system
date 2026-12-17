import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  GraduationCap,
  Megaphone,
  Pin,
  Receipt,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  EVENT_TYPE_META,
  formatDate,
  formatMoney,
  todayISO,
  uid,
  type Announcement,
  type AttendanceRecord,
  type FeeRecord,
  type SchoolClass,
  type SchoolEvent,
  type Student,
  type Teacher,
} from "../types";
import { Avatar, Badge, StatCard, btnPrimary, cardCls, inputCls } from "../components/ui";
import type { Page } from "../App";

interface DashboardProps {
  students: Student[];
  teachers: Teacher[];
  classes: SchoolClass[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
  events: SchoolEvent[];
  announcements: Announcement[];
  onAddAnnouncement: (a: Announcement) => void;
  onDeleteAnnouncement: (id: string) => void;
  onNavigate: (page: Page) => void;
}

export default function Dashboard({
  students,
  teachers,
  classes,
  attendance,
  fees,
  events,
  announcements,
  onAddAnnouncement,
  onDeleteAnnouncement,
  onNavigate,
}: DashboardProps) {
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const activeStudents = students.filter((s) => s.status === "active").length;
  const today = todayISO();

  // Latest attendance day
  const latestDate = attendance.reduce((acc, r) => (r.date > acc ? r.date : acc), "");
  const dayRecords = attendance.filter((r) => r.date === (latestDate || today));
  const presentCount = dayRecords.filter((r) => r.status === "present").length;
  const lateCount = dayRecords.filter((r) => r.status === "late").length;
  const absentCount = dayRecords.filter((r) => r.status === "absent").length;
  const attendancePct =
    dayRecords.length > 0
      ? Math.round(((presentCount + lateCount) / dayRecords.length) * 100)
      : 0;

  // Fees summary
  const totalFees = fees.reduce((s, f) => s + f.amount, 0);
  const collected = fees.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);
  const pending = fees
    .filter((f) => f.status === "pending" || f.status === "overdue")
    .reduce((s, f) => s + f.amount, 0);
  const collectionPct = totalFees > 0 ? Math.round((collected / totalFees) * 100) : 0;

  // Students per class
  const classData = classes.map((c) => ({
    cls: c,
    count: students.filter((s) => s.classId === c.id).length,
  }));
  const maxClassCount = Math.max(...classData.map((d) => d.count), 1);

  // Gender split
  const males = students.filter((s) => s.gender === "male").length;
  const females = students.filter((s) => s.gender === "female").length;

  const upcomingEvents = [...events]
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const recentFees = [...fees]
    .filter((f) => f.status !== "paid")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-500 via-cyan-500 to-blue-600 p-6 text-white shadow-ice sm:p-8">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/15 blur-2xl animate-blob" />
        <div className="absolute -bottom-16 right-24 h-48 w-48 rounded-full bg-white/10 blur-3xl animate-blob" style={{ animationDelay: "-5s" }} />
        <div className="frost-grid absolute inset-0 opacity-20" />
        <div className="relative">
          <p className="text-sm font-semibold text-white/80">
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            Welcome back, Admin! 👋
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-white/85">
            Here's what's happening at your school today — {activeStudents} active
            students across {classes.length} classes.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate("attendance")}
              className="btn-shine inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-sky-600 shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              <CalendarDays className="h-4 w-4" /> Mark Attendance
            </button>
            <button
              onClick={() => onNavigate("students")}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/20 px-5 py-2.5 text-sm font-bold text-white backdrop-blur transition-colors hover:bg-white/30"
            >
              <GraduationCap className="h-4 w-4" /> View Students
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Students"
          value={students.length}
          icon={GraduationCap}
          iconCls="text-indigo-500 bg-indigo-500/10"
          sub={`${activeStudents} active`}
        />
        <StatCard
          label="Teachers"
          value={teachers.length}
          icon={Users}
          iconCls="text-sky-500 bg-sky-500/10"
          sub={`${teachers.filter((t) => t.status === "active").length} on staff`}
        />
        <StatCard
          label="Classes"
          value={classes.length}
          icon={TrendingUp}
          iconCls="text-emerald-500 bg-emerald-500/10"
          sub={`${students.length ? Math.round(students.length / classes.length) : 0} avg per class`}
        />
        <StatCard
          label="Attendance"
          value={`${attendancePct}%`}
          icon={CalendarDays}
          iconCls="text-amber-500 bg-amber-500/10"
          sub={`${presentCount} present · ${absentCount} absent`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Class distribution */}
        <div className={cn(cardCls, "overflow-hidden lg:col-span-2")}>
          <div className="flex items-center justify-between border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-5 py-4 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-ice">
                <TrendingUp className="h-4.5 w-4.5" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                Students per Class
              </h3>
            </div>
            <button
              onClick={() => onNavigate("classes")}
              className="flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-500"
            >
              Manage <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-4 p-5">
            {classData.map(({ cls, count }) => (
              <div key={cls.id}>
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-600 dark:text-slate-300">
                    {cls.name} — Section {cls.section}
                  </span>
                  <span className="text-slate-400">
                    {count}/{cls.capacity}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-700"
                    style={{ width: `${(count / maxClassCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Gender split */}
          <div className="mx-5 mb-5 flex items-center gap-4 rounded-xl bg-white/50 p-4 ring-1 ring-inset ring-sky-100/60 dark:bg-slate-800/50 dark:ring-slate-700/50">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-center text-[10px] font-bold leading-tight text-white shadow-inner"
              style={{
                background: `conic-gradient(#0ea5e9 0% ${(males / Math.max(students.length, 1)) * 360}deg, #22d3ee ${(males / Math.max(students.length, 1)) * 360}deg 360deg)`,
              }}
            >
              <span className="rounded-full bg-white/90 px-2 py-1 text-slate-800 dark:bg-slate-900 dark:text-white">
                {students.length} total
              </span>
            </div>
            <div className="space-y-1.5 text-sm">
              <p className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> Male — {males}
              </p>
              <p className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> Female — {females}
              </p>
            </div>
          </div>
        </div>

        {/* Fee collection */}
        <div className={cn(cardCls, "overflow-hidden")}>
          <div className="flex items-center justify-between border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-5 py-4 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-ice">
                <Receipt className="h-4.5 w-4.5" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                Fee Collection
              </h3>
            </div>
            <button
              onClick={() => onNavigate("fees")}
              className="flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-500"
            >
              Details <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-4 flex items-end justify-between px-5">
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {formatMoney(collected)}
              </p>
              <p className="text-xs text-slate-400">collected</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-rose-500">{formatMoney(pending)}</p>
              <p className="text-xs text-slate-400">outstanding</p>
            </div>
          </div>
          <div className="mx-5 mt-3 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
              style={{ width: `${collectionPct}%` }}
            />
          </div>
          <p className="mt-1.5 px-5 text-xs text-slate-400">{collectionPct}% collection rate</p>

          <div className="mt-5 space-y-2 border-t border-sky-100/70 p-5 pt-4 dark:border-slate-800">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              Due soon
            </p>
            {recentFees.length === 0 ? (
              <p className="text-xs text-slate-400">All caught up! 🎉</p>
            ) : (
              recentFees.map((f) => {
                const student = students.find((s) => s.id === f.studentId);
                return (
                  <div
                    key={f.id}
                    className="flex items-center gap-2.5 rounded-xl bg-white/50 px-3 py-2 ring-1 ring-inset ring-sky-100/60 dark:bg-slate-800/50 dark:ring-slate-700/50"
                  >
                    <Avatar
                      name={student ? `${student.firstName} ${student.lastName}` : "?"}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {student
                          ? `${student.firstName} ${student.lastName}`
                          : "Unknown"}
                      </p>
                      <p className="text-[10px] text-slate-400">{f.title}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {formatMoney(f.amount)}
                      </p>
                      <p
                        className={cn(
                          "text-[10px] font-medium",
                          f.status === "overdue" ? "text-rose-500" : "text-amber-500"
                        )}
                      >
                        {formatDate(f.dueDate)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Upcoming events */}
      <div className={cn(cardCls, "overflow-hidden")}>
        <div className="flex items-center justify-between border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-5 py-4 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-ice">
              <CalendarDays className="h-4.5 w-4.5" />
            </span>
            <h3 className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
              Upcoming Events
            </h3>
          </div>
          <button
            onClick={() => onNavigate("events")}
            className="flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-500"
          >
            View all <ArrowRight className="h-3 w-3" />
          </button>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-slate-400">No upcoming events.</p>
          ) : (
            upcomingEvents.map((e) => {
              const meta = EVENT_TYPE_META[e.type];
              return (
                <div
                  key={e.id}
                  className="group rounded-xl border border-white/70 bg-white/50 p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-ice dark:border-slate-700/60 dark:bg-slate-800/50 dark:hover:border-sky-500/40"
                >
                  <div className="flex items-center justify-between">
                    <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                    <Badge className={meta.badge}>{meta.label}</Badge>
                  </div>
                  <p className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-100">
                    {e.title}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-400">
                    {formatDate(e.date)}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Announcements */}
      <div className={cn(cardCls, "overflow-hidden")}>
        <div className="flex items-center justify-between border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-5 py-4 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-ice">
              <Megaphone className="h-4.5 w-4.5" />
            </span>
            <h3 className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
              Announcements
            </h3>
          </div>
          <Badge className="bg-sky-500/10 text-sky-600 ring-sky-500/25 dark:text-sky-400">
            {announcements.length} published
          </Badge>
        </div>

        <div className="p-5">
        {/* Add form */}
        <div className="rounded-2xl border border-dashed border-sky-300/60 bg-sky-50/40 p-4 dark:border-sky-500/30 dark:bg-sky-500/5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title…"
              className={cn(inputCls, "sm:max-w-xs")}
            />
            <input
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Write the announcement…"
              className={cn(inputCls, "flex-1")}
            />
            <button
              onClick={() => {
                if (!annTitle.trim() || !annBody.trim()) return;
                onAddAnnouncement({
                  id: uid(),
                  title: annTitle.trim(),
                  body: annBody.trim(),
                  date: todayISO(),
                  pinned: false,
                });
                setAnnTitle("");
                setAnnBody("");
              }}
              className={cn(btnPrimary, "shrink-0")}
            >
              <Megaphone className="h-4 w-4" /> Publish
            </button>
          </div>
        </div>

        {/* List */}
        <div className="mt-4 space-y-2.5">
          {announcements.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              No announcements yet — publish the first one above!
            </p>
          ) : (
            [...announcements]
              .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.date.localeCompare(a.date))
              .map((a) => (
                <div
                  key={a.id}
                  className="group flex items-start gap-3 rounded-xl border border-white/70 bg-white/50 px-4 py-3 shadow-soft dark:border-slate-700/60 dark:bg-slate-800/50"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/10">
                    {a.pinned ? (
                      <Pin className="h-4 w-4 text-rose-500" />
                    ) : (
                      <Megaphone className="h-4 w-4 text-sky-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                        {a.title}
                      </p>
                      {a.pinned && (
                        <Badge className="bg-rose-500/10 text-rose-600 ring-rose-500/25 dark:text-rose-400">
                          PINNED
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{a.body}</p>
                    <p className="mt-1 text-[10px] font-medium text-slate-400">{formatDate(a.date)}</p>
                  </div>
                  <button
                    onClick={() => onDeleteAnnouncement(a.id)}
                    className="rounded-lg p-1.5 text-slate-300 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100 dark:text-slate-600 dark:hover:bg-rose-500/10"
                    aria-label="Delete announcement"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
          )}
        </div>
        </div>
      </div>

      {/* Wallet icon accent row */}
      <div className="flex items-center gap-3 rounded-2xl border border-dashed border-sky-300/60 bg-sky-50/50 px-5 py-4 text-sm text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300">
        <Wallet className="h-5 w-5 shrink-0" />
        <p>
          <strong>Tip:</strong> Keep attendance and fee records up to date — the
          dashboard updates automatically.
        </p>
      </div>
    </div>
  );
}
