import { useMemo, useState } from "react";
import { Award, Plus, Trash2 } from "lucide-react";
import { cn } from "../utils/cn";
import {
  SUBJECTS,
  TERMS,
  fullName,
  gradeFromScore,
  uid,
  type GradeRecord,
  type SchoolClass,
  type Student,
} from "../types";
import {
  Avatar,
  Badge,
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  TRow,
  TableShell,
  btnGhost,
  btnPrimary,
  cardCls,
  inputCls,
  selectCls,
  tdCls,
} from "../components/ui";

interface GradesProps {
  students: Student[];
  classes: SchoolClass[];
  grades: GradeRecord[];
  onSave: (grade: GradeRecord) => void;
  onDelete: (id: string) => void;
}

export default function Grades({ students, classes, grades, onSave, onDelete }: GradesProps) {
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [term, setTerm] = useState<string>(TERMS[0]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GradeRecord | null>(null);
  const [studentId, setStudentId] = useState("");
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [score, setScore] = useState(0);
  const [maxScore, setMaxScore] = useState(100);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const classStudents = useMemo(
    () => students.filter((s) => s.classId === classId).sort((a, b) => a.rollNumber.localeCompare(b.rollNumber)),
    [students, classId]
  );

  const records = useMemo(
    () => grades.filter((g) => g.term === term && classStudents.some((s) => s.id === g.studentId)),
    [grades, term, classStudents]
  );

  const subjectsInUse = useMemo(
    () => Array.from(new Set(records.map((r) => r.subject))).sort(),
    [records]
  );

  const rows = useMemo(
    () =>
      classStudents.map((s) => {
        const studentRecords = records.filter((r) => r.studentId === s.id);
        const subjectMap = new Map<string, GradeRecord>();
        studentRecords.forEach((r) => subjectMap.set(r.subject, r));
        const avg =
          studentRecords.length > 0
            ? studentRecords.reduce((acc, r) => acc + (r.score / r.maxScore) * 100, 0) /
              studentRecords.length
            : null;
        return { student: s, subjectMap, avg, count: studentRecords.length };
      }),
    [classStudents, records]
  );

  const openAdd = (studentIdToUse?: string) => {
    setEditing(null);
    setStudentId(studentIdToUse ?? classStudents[0]?.id ?? "");
    setSubject(SUBJECTS[0]);
    setScore(0);
    setMaxScore(100);
    setModalOpen(true);
  };

  const openEdit = (r: GradeRecord) => {
    setEditing(r);
    setStudentId(r.studentId);
    setSubject(r.subject);
    setScore(r.score);
    setMaxScore(r.maxScore);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;
    onSave({
      id: editing?.id ?? uid(),
      studentId,
      subject,
      score: Math.max(0, Math.min(maxScore, score)),
      maxScore,
      term,
      year: "2025",
    });
    setModalOpen(false);
  };

  const deleteTarget = deleteId ? grades.find((g) => g.id === deleteId) : null;

  const studentName = (id: string) => {
    const s = students.find((x) => x.id === id);
    return s ? fullName(s.firstName, s.lastName) : "Unknown";
  };

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Grades & Results"
        subtitle="Record scores, compute averages and grade letters"
        action={
          <button onClick={() => openAdd()} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Add Grade
          </button>
        }
      />

      <div className={cn(cardCls, "mb-4 overflow-hidden")}>
        <div className="flex flex-wrap items-end gap-3 border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 p-4 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-ice">
              <Award className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                Results Manager
              </p>
              <p className="text-[11px] text-slate-400">Select a class and term</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="min-w-[180px]">
              <select value={classId} onChange={(e) => setClassId(e.target.value)} className={selectCls}>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — Section {c.section}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-[180px]">
              <select value={term} onChange={(e) => setTerm(e.target.value)} className={selectCls}>
                {TERMS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No students in this class"
          message="Add students to this class to start recording grades."
        />
      ) : (
        <TableShell
          header={
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 text-white">
                <Award className="h-4 w-4" />
              </span>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Results — {term}
              </p>
              <span className="ml-2 rounded-full bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-bold text-sky-600 ring-1 ring-inset ring-sky-500/25">
                {rows.length} students
              </span>
            </div>
          }
        >
          <thead>
            <tr className="border-b border-sky-100/80 bg-white/40 dark:border-slate-800 dark:bg-slate-900/40">
              <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-sky-600/90 dark:text-sky-400/90">Student</th>
              {subjectsInUse.length > 0 ? (
                subjectsInUse.map((s) => (
                  <th key={s} className="px-3 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider text-sky-600/90 dark:text-sky-400/90">
                    {s}
                  </th>
                ))
              ) : (
                <th className="px-3 py-3.5 font-semibold">Scores</th>
              )}
              <th className="px-3 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider text-sky-600/90 dark:text-sky-400/90">Average</th>
              <th className="px-3 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider text-sky-600/90 dark:text-sky-400/90">Grade</th>
              <th className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-sky-600/90 dark:text-sky-400/90">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-100/50 dark:divide-slate-800/60">
              {rows.map(({ student, subjectMap, avg, count }) => (
                <TRow key={student.id}>
                  <td className={tdCls}>
                    <div className="flex items-center gap-3">
                      <Avatar name={fullName(student.firstName, student.lastName)} size="sm" />
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {fullName(student.firstName, student.lastName)}
                        </p>
                        <p className="text-[11px] text-slate-400">Roll {student.rollNumber}</p>
                      </div>
                    </div>
                  </td>
                  {subjectsInUse.length > 0
                    ? subjectsInUse.map((sub) => {
                        const r = subjectMap.get(sub);
                        return (
                          <td key={sub} className="px-3 py-3.5 text-center">
                            {r ? (
                              <button
                                onClick={() => openEdit(r)}
                                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                              >
                                {r.score}
                                <span className="text-xs text-slate-400">/{r.maxScore}</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditing(null);
                                  setStudentId(student.id);
                                  setSubject(sub);
                                  setScore(0);
                                  setMaxScore(100);
                                  setModalOpen(true);
                                }}
                                className="text-slate-300 hover:text-indigo-500 dark:text-slate-600 dark:hover:text-indigo-400"
                                aria-label="Add score"
                              >
                                <Plus className="mx-auto h-4 w-4" />
                              </button>
                            )}
                          </td>
                        );
                      })
                    : null}
                  <td className="px-3 py-3.5 text-center">
                    {count > 0 ? (
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {avg !== null ? Math.round(avg) : "—"}%
                      </span>
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3.5 text-center">
                    {avg !== null ? (
                      <Badge
                        className={
                          avg >= 80
                            ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400"
                            : avg >= 60
                              ? "bg-amber-500/10 text-amber-600 ring-amber-500/25 dark:text-amber-400"
                              : "bg-rose-500/10 text-rose-600 ring-rose-500/25 dark:text-rose-400"
                        }
                      >
                        {gradeFromScore(avg, 100)}
                      </Badge>
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => openAdd(student.id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/10"
                        aria-label="Add grade"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      {count > 0 && (
                        <button
                          onClick={() => {
                            const first = records.find((r) => r.studentId === student.id);
                            if (first) setDeleteId(first.id);
                          }}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                          aria-label="Delete grade"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </TRow>
              ))}
            </tbody>
        </TableShell>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Grade" : "Add Grade"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Student">
            <select
              className={selectCls}
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              disabled={!!editing}
            >
              {classStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {fullName(s.firstName, s.lastName)} — {s.rollNumber}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Subject">
            <select
              className={selectCls}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Score">
              <input
                type="number"
                min={0}
                max={maxScore}
                className={inputCls}
                value={score}
                onChange={(e) => setScore(Math.max(0, Number(e.target.value)))}
              />
            </Field>
            <Field label="Max score">
              <input
                type="number"
                min={1}
                className={inputCls}
                value={maxScore}
                onChange={(e) => setMaxScore(Math.max(1, Number(e.target.value)))}
              />
            </Field>
          </div>
          <Field label="Term">
            <select className={selectCls} value={term} onChange={(e) => setTerm(e.target.value)}>
              {TERMS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={cn(btnGhost, "flex-1")}>
              Cancel
            </button>
            <button type="submit" className={cn(btnPrimary, "flex-1")}>
              {editing ? "Save Changes" : "Add Grade"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete grade"
        message={
          deleteTarget
            ? `Delete the ${deleteTarget.subject} score for ${studentName(deleteTarget.studentId)}?`
            : "Are you sure?"
        }
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) onDelete(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
}
