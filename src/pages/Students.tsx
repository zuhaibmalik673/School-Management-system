import { useMemo, useState } from "react";
import { GraduationCap, Pencil, Plus, Printer, Trash2, UserX } from "lucide-react";
import { cn } from "../utils/cn";
import { StudentPrintCard, PrintModal } from "../components/PrintViews";
import {
  GENDER_META,
  formatDate,
  fullName,
  todayISO,
  uid,
  type AttendanceRecord,
  type Gender,
  type GradeRecord,
  type SchoolClass,
  type Student,
  type StudentStatus,
} from "../types";
import {
  Avatar,
  Badge,
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  SearchInput,
  THead,
  TRow,
  TableShell,
  btnGhost,
  btnPrimary,
  inputCls,
  selectCls,
  tdCls,
} from "../components/ui";

interface StudentsProps {
  students: Student[];
  classes: SchoolClass[];
  attendance: AttendanceRecord[];
  grades: GradeRecord[];
  onSave: (student: Student) => void;
  onDelete: (id: string) => void;
}

interface StudentForm {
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
  rollNumber: string;
  status: StudentStatus;
}

const EMPTY: StudentForm = {
  firstName: "",
  lastName: "",
  gender: "male",
  dob: "",
  email: "",
  phone: "",
  address: "",
  guardianName: "",
  guardianPhone: "",
  bloodGroup: "O+",
  classId: "",
  rollNumber: "",
  status: "active",
};

export default function Students({
  students,
  classes,
  attendance,
  grades,
  onSave,
  onDelete,
}: StudentsProps) {
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | StudentStatus>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState<StudentForm>(EMPTY);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [printStudent, setPrintStudent] = useState<Student | null>(null);

  const classById = useMemo(
    () => new Map(classes.map((c) => [c.id, c])),
    [classes]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => {
        const name = fullName(s.firstName, s.lastName).toLowerCase();
        const matchesSearch =
          !q ||
          name.includes(q) ||
          s.rollNumber.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.guardianName.toLowerCase().includes(q);
        const matchesClass = !classFilter || s.classId === classFilter;
        const matchesStatus = !statusFilter || s.status === statusFilter;
        return matchesSearch && matchesClass && matchesStatus;
      })
      .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber));
  }, [students, search, classFilter, statusFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY, classId: classes[0]?.id ?? "", rollNumber: `${students.length + 1}` });
    setError("");
    setModalOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setForm({
      firstName: s.firstName,
      lastName: s.lastName,
      gender: s.gender,
      dob: s.dob,
      email: s.email,
      phone: s.phone,
      address: s.address,
      guardianName: s.guardianName,
      guardianPhone: s.guardianPhone,
      bloodGroup: s.bloodGroup,
      classId: s.classId,
      rollNumber: s.rollNumber,
      status: s.status,
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("First and last name are required.");
      return;
    }
    if (!form.classId) {
      setError("Please select a class.");
      return;
    }
    onSave({
      id: editing?.id ?? uid(),
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      enrollmentDate: editing?.enrollmentDate ?? todayISO(),
      password: editing?.password ?? "student123",
    });
    setModalOpen(false);
  };

  const target = deleteId ? students.find((s) => s.id === deleteId) : null;

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Students"
        subtitle={`${students.length} enrolled · ${students.filter((s) => s.status === "active").length} active`}
        action={
          <button onClick={openAdd} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Add Student
          </button>
        }
      />

      {/* Filters */}
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, roll, email…" />
        <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className={selectCls}>
          <option value="">All classes</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} — {c.section}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "" | StudentStatus)}
          className={selectCls}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={UserX}
          title="No students found"
          message="Try adjusting your search or filters, or add a new student."
          action={
            <button onClick={openAdd} className={btnPrimary}>
              <Plus className="h-4 w-4" /> Add Student
            </button>
          }
        />
      ) : (
        <TableShell
          header={
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 text-white">
                <GraduationCap className="h-4 w-4" />
              </span>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Student Directory
              </p>
              <span className="ml-2 rounded-full bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-bold text-sky-600 ring-1 ring-inset ring-sky-500/25">
                {filtered.length}
              </span>
            </div>
          }
        >
          <THead
            cols={[
              "Student",
              "Roll No",
              "Class",
              "Guardian",
              "Enrolled",
              "Status",
              <span key="a" className="block text-right">Actions</span>,
            ]}
          />
          <tbody className="divide-y divide-sky-100/50 dark:divide-slate-800/60">
            {filtered.map((s) => {
              const cls = classById.get(s.classId);
              return (
                <TRow key={s.id}>
                  <td className={tdCls}>
                    <div className="flex items-center gap-3">
                      <Avatar name={fullName(s.firstName, s.lastName)} />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 dark:text-slate-100">
                          {fullName(s.firstName, s.lastName)}
                        </p>
                        <p className="truncate text-xs text-slate-400">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className={cn(tdCls, "font-semibold text-slate-500 dark:text-slate-400")}>
                    {s.rollNumber}
                  </td>
                  <td className={tdCls}>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/10 px-2.5 py-1 text-xs font-bold text-sky-600 dark:text-sky-400">
                      {cls ? `${cls.name} · ${cls.section}` : "—"}
                    </span>
                  </td>
                  <td className={tdCls}>
                    <p className="font-semibold text-slate-600 dark:text-slate-300">
                      {s.guardianName}
                    </p>
                    <p className="text-xs text-slate-400">{s.guardianPhone}</p>
                  </td>
                  <td className={cn(tdCls, "text-slate-500 dark:text-slate-400")}>
                    {formatDate(s.enrollmentDate)}
                  </td>
                  <td className={tdCls}>
                    <div className="flex items-center gap-2">
                      <Badge className={GENDER_META[s.gender]}>{s.gender}</Badge>
                      <Badge
                        className={
                          s.status === "active"
                            ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400"
                            : "bg-slate-500/10 text-slate-500 ring-slate-500/25 dark:text-slate-400"
                        }
                      >
                        {s.status}
                      </Badge>
                    </div>
                  </td>
                  <td className={tdCls}>
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setPrintStudent(s)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-500/10"
                        aria-label="Print record"
                        title="Print student record card"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => openEdit(s)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-500/10"
                        aria-label="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteId(s.id)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </TRow>
              );
            })}
          </tbody>
        </TableShell>
      )}

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Student" : "Add New Student"}
        onClose={() => setModalOpen(false)}
        wide
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name *">
              <input
                className={inputCls}
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                placeholder="e.g. Ahmed"
              />
            </Field>
            <Field label="Last name *">
              <input
                className={inputCls}
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                placeholder="e.g. Khan"
              />
            </Field>
            <Field label="Gender">
              <div className="flex gap-2">
                {(["male", "female"] as Gender[]).map((g) => (
                  <button
                    type="button"
                    key={g}
                    onClick={() => setForm({ ...form, gender: g })}
                    className={cn(
                      "flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold capitalize transition-all",
                      form.gender === g
                        ? "border-transparent bg-sky-500/10 text-sky-600 ring-2 ring-sky-500/40 dark:text-sky-300"
                        : "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400"
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Date of birth">
              <input
                type="date"
                className={cn(inputCls, "dark:[color-scheme:dark]")}
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
              />
            </Field>
            <Field label="Roll number">
              <input
                className={inputCls}
                value={form.rollNumber}
                onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
                placeholder="e.g. 10-01"
              />
            </Field>
            <Field label="Class *">
              <select
                className={selectCls}
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
              >
                <option value="">Select class…</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — Section {c.section}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Email">
              <input
                type="email"
                className={inputCls}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="student@school.edu"
              />
            </Field>
            <Field label="Phone">
              <input
                className={inputCls}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+92 300 0000000"
              />
            </Field>
            <Field label="Blood group">
              <select
                className={selectCls}
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              >
                {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Guardian name">
              <input
                className={inputCls}
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                placeholder="Parent / guardian"
              />
            </Field>
            <Field label="Guardian phone">
              <input
                className={inputCls}
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                placeholder="+92 300 0000000"
              />
            </Field>
          </div>
          <Field label="Address">
            <textarea
              className={cn(inputCls, "resize-none")}
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Home address"
            />
          </Field>
          <Field label="Status">
            <div className="flex gap-2">
              {(["active", "inactive"] as StudentStatus[]).map((st) => (
                <button
                  type="button"
                  key={st}
                  onClick={() => setForm({ ...form, status: st })}
                  className={cn(
                    "flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold capitalize transition-all",
                    form.status === st
                      ? "border-transparent bg-sky-500/10 text-sky-600 ring-2 ring-sky-500/40 dark:text-sky-300"
                      : "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400"
                  )}
                >
                  {st}
                </button>
              ))}
            </div>
          </Field>

          {error && <p className="text-sm font-medium text-rose-500">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={cn(btnGhost, "flex-1")}>
              Cancel
            </button>
            <button type="submit" className={cn(btnPrimary, "flex-1")}>
              {editing ? "Save Changes" : "Add Student"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Print student record card */}
      <PrintModal
        open={!!printStudent}
        title="Print Student Record Card"
        onClose={() => setPrintStudent(null)}
      >
        {printStudent && (
          <StudentPrintCard
            student={printStudent}
            cls={classById.get(printStudent.classId)}
            attendance={attendance}
            grades={grades}
          />
        )}
      </PrintModal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteId}
        title="Delete student"
        message={
          target
            ? `Are you sure you want to remove ${fullName(target.firstName, target.lastName)}? This will also remove their attendance, grades and fees. This cannot be undone.`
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
