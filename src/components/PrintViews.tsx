import { GraduationCap, Printer, X } from "lucide-react";
import { cn } from "../utils/cn";
import {
  amountInWords,
  formatDate,
  formatMoney,
  fullName,
  type AttendanceRecord,
  type FeeRecord,
  type GradeRecord,
  type SchoolClass,
  type Student,
} from "../types";

/* ---------- School header used in all print documents ---------- */
function SchoolHeader({ docTitle }: { docTitle: string }) {
  return (
    <div className="border-b-2 border-sky-500 pb-3 text-center">
      <div className="flex items-center justify-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900">
            EduManage School System
          </h1>
          <p className="text-[10px] text-slate-500">
            123 Education Avenue, Model Town · Ph: (042) 111-222-333 · www.edumanage.edu.pk
          </p>
        </div>
      </div>
      <p className="mt-2 inline-block rounded-md bg-sky-500 px-4 py-1 text-xs font-bold uppercase tracking-widest text-white">
        {docTitle}
      </p>
    </div>
  );
}

/* ---------- Print modal shell ---------- */
export function PrintModal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-slate-100 shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-auto bg-slate-200/60 p-4 dark:bg-slate-900">
          <div id="print-root" className="mx-auto w-full max-w-[680px] bg-white p-8 text-slate-900 shadow-md">
            {children}
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3 dark:border-slate-700 dark:bg-slate-800">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Close
          </button>
          <button
            onClick={() => window.print()}
            className="btn-shine inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 px-4 py-2 text-sm font-bold text-white shadow-ice"
          >
            <Printer className="h-4 w-4" /> Print
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Student Record Card (print) ---------- */
export function StudentPrintCard({
  student,
  cls,
  attendance,
  grades,
}: {
  student: Student;
  cls?: SchoolClass;
  attendance: AttendanceRecord[];
  grades: GradeRecord[];
}) {
  const myAttendance = attendance.filter((a) => a.studentId === student.id);
  const present = myAttendance.filter((a) => a.status === "present" || a.status === "late").length;
  const attendancePct = myAttendance.length
    ? Math.round((present / myAttendance.length) * 100)
    : 0;
  const myGrades = grades.filter((g) => g.studentId === student.id);
  const avg = myGrades.length
    ? Math.round(
        (myGrades.reduce((s, g) => s + (g.score / g.maxScore) * 100, 0) / myGrades.length) * 10
      ) / 10
    : null;

  return (
    <div className="text-sm">
      <SchoolHeader docTitle="Student Record Card" />

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-20 w-16 flex-col items-center justify-center rounded-lg border-2 border-slate-300 bg-slate-50 text-slate-400">
            <GraduationCap className="h-8 w-8" />
            <span className="text-[8px] font-semibold">PHOTO</span>
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              {fullName(student.firstName, student.lastName)}
            </h2>
            <p className="text-xs text-slate-500">
              Roll No: <span className="font-bold text-slate-700">{student.rollNumber}</span>
              {" · "}Class:{" "}
              <span className="font-bold text-slate-700">
                {cls ? `${cls.name} — ${cls.section}` : "—"}
              </span>
            </p>
            <p className="text-xs text-slate-500">
              Status:{" "}
              <span
                className={cn(
                  "font-bold",
                  student.status === "active" ? "text-emerald-600" : "text-rose-500"
                )}
              >
                {student.status.toUpperCase()}
              </span>
            </p>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 px-4 py-2 text-center">
          <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
            Attendance
          </p>
          <p className="font-display text-2xl font-extrabold text-fuchsia-600">{attendancePct}%</p>
          <p className="text-[9px] text-slate-400">this term</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 rounded-xl border border-slate-200 p-4">
        {[
          ["Gender", student.gender],
          ["Date of Birth", formatDate(student.dob)],
          ["Blood Group", student.bloodGroup],
          ["Enrollment Date", formatDate(student.enrollmentDate)],
          ["Email", student.email],
          ["Phone", student.phone],
          ["Guardian", student.guardianName],
          ["Guardian Phone", student.guardianPhone],
          ["Address", student.address],
        ].map(([label, value]) => (
          <div key={label as string} className="flex flex-col">
            <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
              {label}
            </span>
            <span className="text-xs font-semibold text-slate-800">{value || "—"}</span>
          </div>
        ))}
      </div>

      {myGrades.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">
            Academic Performance — {myGrades[0].term}
          </p>
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-left">
                <th className="border border-slate-200 px-3 py-1.5 font-bold">Subject</th>
                <th className="border border-slate-200 px-3 py-1.5 text-center font-bold">Score</th>
                <th className="border border-slate-200 px-3 py-1.5 text-center font-bold">%</th>
              </tr>
            </thead>
            <tbody>
              {myGrades.map((g) => (
                <tr key={g.id}>
                  <td className="border border-slate-200 px-3 py-1.5 font-medium">{g.subject}</td>
                  <td className="border border-slate-200 px-3 py-1.5 text-center">
                    {g.score}/{g.maxScore}
                  </td>
                  <td className="border border-slate-200 px-3 py-1.5 text-center font-semibold">
                    {Math.round((g.score / g.maxScore) * 100)}%
                  </td>
                </tr>
              ))}
              <tr className="bg-fuchsia-50 font-bold">
                <td className="border border-slate-200 px-3 py-1.5">Average</td>
                <td className="border border-slate-200 px-3 py-1.5 text-center" colSpan={2}>
                  {avg !== null ? `${avg}%` : "—"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-8 grid grid-cols-3 gap-6 text-center text-[10px] text-slate-500">
        <div>
          <div className="mb-6 border-t border-slate-400 pt-1 font-semibold">Guardian Signature</div>
        </div>
        <div>
          <div className="mb-6 border-t border-slate-400 pt-1 font-semibold">Class Teacher</div>
        </div>
        <div>
          <div className="mb-6 border-t border-slate-400 pt-1 font-semibold">Principal</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Fee Deposit Slip (print) ---------- */
export function FeeDepositSlip({
  fee,
  student,
  cls,
}: {
  fee: FeeRecord;
  student?: Student;
  cls?: SchoolClass;
}) {
  const isPaid = fee.status === "paid";
  return (
    <div className="text-sm">
      <SchoolHeader docTitle="Fee Deposit Slip" />

      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
            Receipt No
          </p>
          <p className="font-mono text-sm font-bold text-slate-800">
            EM-{fee.id.toUpperCase()}-{fee.dueDate.replace(/-/g, "")}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Issue Date</p>
          <p className="text-sm font-bold text-slate-800">{formatDate(new Date().toISOString().slice(0, 10))}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 rounded-xl border border-slate-200 p-4">
        {[
          ["Student Name", student ? fullName(student.firstName, student.lastName) : "—"],
          ["Roll Number", student?.rollNumber || "—"],
          ["Class", cls ? `${cls.name} — ${cls.section}` : "—"],
          ["Guardian", student?.guardianName || "—"],
          ["Guardian Phone", student?.guardianPhone || "—"],
          ["Fee Title", fee.title],
        ].map(([label, value]) => (
          <div key={label as string} className="flex flex-col">
            <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
              {label}
            </span>
            <span className="text-xs font-semibold text-slate-800">{value || "—"}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border-2 border-slate-300 p-4">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
            Total Amount
          </p>
          <p className="font-display text-3xl font-extrabold text-slate-900">
            {formatMoney(fee.amount)}
          </p>
        </div>
        <p className="mt-2 border-t border-dashed border-slate-300 pt-2 text-xs italic text-slate-500">
          {amountInWords(fee.amount)}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-extrabold uppercase tracking-widest",
            isPaid ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
          )}
        >
          <span className={cn("h-2.5 w-2.5 rounded-full", isPaid ? "bg-emerald-500" : "bg-amber-500")} />
          {isPaid ? "Paid" : fee.status}
        </div>
        <div className="text-right text-xs text-slate-500">
          {isPaid ? (
            <>
              <p>
                Paid on: <span className="font-bold text-slate-700">{formatDate(fee.paidDate || "")}</span>
              </p>
              <p>
                Method: <span className="font-bold text-slate-700">{fee.method || "Cash"}</span>
              </p>
            </>
          ) : (
            <>
              <p>
                Due date: <span className="font-bold text-slate-700">{formatDate(fee.dueDate)}</span>
              </p>
              <p className="text-[10px] text-rose-500">Pay before due date to avoid late fee</p>
            </>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-6 text-center text-[10px] text-slate-500">
        <div>
          <div className="mb-6 border-t border-slate-400 pt-1 font-semibold">Student / Guardian</div>
        </div>
        <div>
          <div className="mb-6 border-t border-slate-400 pt-1 font-semibold">Accounts Officer</div>
        </div>
        <div>
          <div className="mb-6 border-t border-slate-400 pt-1 font-semibold">Principal</div>
        </div>
      </div>

      <p className="mt-4 border-t border-dashed border-slate-300 pt-2 text-center text-[9px] text-slate-400">
        This is a computer generated slip. No signature required for online verification.
      </p>
    </div>
  );
}
