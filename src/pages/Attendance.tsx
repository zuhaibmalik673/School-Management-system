import { useMemo, useState } from "react";
import { CalendarCheck2, CheckCheck } from "lucide-react";
import { cn } from "../utils/cn";
import {
  ATTENDANCE_META,
  formatDate,
  fullName,
  todayISO,
  uid,
  type AttendanceRecord,
  type AttendanceStatus,
  type SchoolClass,
  type Student,
} from "../types";
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  btnPrimary,
  cardCls,
  inputCls,
  selectCls,
} from "../components/ui";

interface AttendanceProps {
  students: Student[];
  classes: SchoolClass[];
  attendance: AttendanceRecord[];
  onSave: (records: AttendanceRecord[]) => void;
}

const STATUSES: AttendanceStatus[] = ["present", "absent", "late", "leave"];

export default function Attendance({ students, classes, attendance, onSave }: AttendanceProps) {
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [date, setDate] = useState(todayISO());

  const classStudents = useMemo(
    () =>
      students
        .filter((s) => s.classId === classId && s.status === "active")
        .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber)),
    [students, classId]
  );

  // Current status map for this class + date
  const statusMap = useMemo(() => {
    const map = new Map<string, AttendanceStatus>();
    for (const r of attendance) {
      if (r.date === date) map.set(r.studentId, r.status);
    }
    return map;
  }, [attendance, date]);

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    const updated = [...attendance];
    const existing = updated.find((r) => r.studentId === studentId && r.date === date);
    if (existing) {
      existing.status = status;
    } else {
      updated.push({ id: uid(), studentId, date, status });
    }
    onSave(updated);
  };

  const markAll = (status: AttendanceStatus) => {
    const updated = [...attendance];
    for (const s of classStudents) {
      const existing = updated.find((r) => r.studentId === s.id && r.date === date);
      if (existing) existing.status = status;
      else updated.push({ id: uid(), studentId: s.id, date, status });
    }
    onSave(updated);
  };

  const counts = STATUSES.map((st) => ({
    status: st,
    count: classStudents.filter((s) => (statusMap.get(s.id) ?? "") === st).length,
  }));
  const marked = classStudents.filter((s) => statusMap.has(s.id)).length;
  const pct = classStudents.length > 0 ? Math.round((marked / classStudents.length) * 100) : 0;

  const today = todayISO();

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Attendance"
        subtitle="Mark daily attendance for any class and date"
      />

      {/* Controls */}
      <div className={cn(cardCls, "mb-4 overflow-hidden")}>
        <div className="flex flex-wrap items-end gap-3 border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 p-4 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-ice">
              <CalendarCheck2 className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                Attendance Register
              </p>
              <p className="text-[11px] text-slate-400">Pick a class & date to start marking</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="min-w-[160px]">
              <select value={classId} onChange={(e) => setClassId(e.target.value)} className={selectCls}>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — Section {c.section}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-[160px]">
              <input
                type="date"
                value={date}
                max={today}
                onChange={(e) => setDate(e.target.value)}
                className={cn(inputCls, "dark:[color-scheme:dark]")}
              />
            </div>
            <button
              onClick={() => markAll("present")}
              className={cn(btnPrimary, "shrink-0")}
            >
              <CheckCheck className="h-4 w-4" /> Mark all present
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
          {counts.map(({ status, count }) => {
            const meta = ATTENDANCE_META[status];
            return (
            <div key={status} className="flex items-center gap-3 rounded-xl bg-white/50 px-4 py-3 ring-1 ring-inset ring-sky-100/60 dark:bg-slate-800/50 dark:ring-slate-700/50">
              <span className={cn("h-3 w-3 rounded-full", meta.btn.split(" ")[0])} />
              <div>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{count}</p>
                <p className="text-[11px] font-medium text-slate-400">{meta.label}</p>
              </div>
            </div>
            );
          })}
        </div>
      </div>

      {classStudents.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title="No students in this class"
          message="Add students to this class first, or pick a different class."
        />
      ) : (
        <div className={cn(cardCls, "overflow-hidden")}>
          <div className="flex items-center justify-between border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-5 py-3.5 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {formatDate(date)}
            </p>
            <p className="text-xs font-medium text-slate-400">
              {marked}/{classStudents.length} marked ({pct}%)
            </p>
          </div>

          <div className="divide-y divide-sky-100/50 dark:divide-slate-800/60">
            {classStudents.map((s) => {
              const current = statusMap.get(s.id) ?? "present";
              return (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center gap-3 px-5 py-3 transition-colors hover:bg-sky-50/40 dark:hover:bg-slate-800/40"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar name={fullName(s.firstName, s.lastName)} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {fullName(s.firstName, s.lastName)}
                      </p>
                      <p className="text-[11px] text-slate-400">Roll {s.rollNumber}</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    {STATUSES.map((st) => {
                      const meta = ATTENDANCE_META[st];
                      const active = current === st;
                      return (
                        <button
                          key={st}
                          onClick={() => setStatus(s.id, st)}
                          className={cn(
                            "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all",
                            active
                              ? meta.btn
                              : "border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-600 dark:border-slate-700 dark:text-slate-500 dark:hover:text-slate-300"
                          )}
                        >
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                  <Badge className={ATTENDANCE_META[current].badge}>
                    {ATTENDANCE_META[current].label}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
