import { useState } from "react";
import { Mail, Phone, Plus, Pencil, Trash2, UserX, Briefcase } from "lucide-react";
import { cn } from "../utils/cn";
import {
  SUBJECTS,
  formatDate,
  fullName,
  todayISO,
  uid,
  type StudentStatus,
  type Teacher,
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
  btnGhost,
  btnPrimary,
  cardCls,
  inputCls,
  selectCls,
} from "../components/ui";

interface TeachersProps {
  teachers: Teacher[];
  onSave: (teacher: Teacher) => void;
  onDelete: (id: string) => void;
}

interface TeacherForm {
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

const EMPTY: TeacherForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  subject: SUBJECTS[0],
  qualification: "",
  experience: 0,
  joinDate: todayISO(),
  salary: 50000,
  status: "active",
};

export default function Teachers({ teachers, onSave, onDelete }: TeachersProps) {
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [form, setForm] = useState<TeacherForm>(EMPTY);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = teachers.filter((t) => {
    const q = search.trim().toLowerCase();
    const name = fullName(t.firstName, t.lastName).toLowerCase();
    const matchesSearch =
      !q ||
      name.includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q);
    const matchesSubject = !subjectFilter || t.subject === subjectFilter;
    return matchesSearch && matchesSubject;
  });

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (t: Teacher) => {
    setEditing(t);
    setForm({
      firstName: t.firstName,
      lastName: t.lastName,
      email: t.email,
      phone: t.phone,
      subject: t.subject,
      qualification: t.qualification,
      experience: t.experience,
      joinDate: t.joinDate,
      salary: t.salary,
      status: t.status,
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
    onSave({
      id: editing?.id ?? uid(),
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      joinDate: editing?.joinDate ?? todayISO(),
    });
    setModalOpen(false);
  };

  const target = deleteId ? teachers.find((t) => t.id === deleteId) : null;

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Teachers"
        subtitle={`${teachers.length} faculty members · ${teachers.filter((t) => t.status === "active").length} active`}
        action={
          <button onClick={openAdd} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Add Teacher
          </button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, subject, email…" />
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className={selectCls}
        >
          <option value="">All subjects</option>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={UserX}
          title="No teachers found"
          message="Try adjusting your search or add a new teacher."
          action={
            <button onClick={openAdd} className={btnPrimary}>
              <Plus className="h-4 w-4" /> Add Teacher
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((t) => (
            <div
              key={t.id}
              className={cn(cardCls, "group relative overflow-hidden p-5 transition-all hover:-translate-y-1 hover:shadow-ice")}
            >
              <div className="absolute right-0 top-0 h-20 w-20 -translate-y-8 translate-x-8 rounded-full bg-sky-500/10 blur-2xl transition-all group-hover:bg-sky-500/20" />
              <div className="relative flex items-start gap-3">
                <div className="rounded-2xl bg-gradient-to-br from-sky-500/15 to-cyan-500/15 p-1">
                  <Avatar name={fullName(t.firstName, t.lastName)} size="lg" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-base font-bold text-slate-800 dark:text-slate-100">
                    {fullName(t.firstName, t.lastName)}
                  </p>
                  <Badge className="mt-1 bg-sky-500/10 text-sky-600 ring-sky-500/25 dark:text-sky-400">
                    {t.subject}
                  </Badge>
                </div>
                <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => openEdit(t)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-500/10"
                    aria-label="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleteId(t.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative mt-4 space-y-1.5 text-sm text-slate-500 dark:text-slate-400">
                <p className="flex items-center gap-2">
                  <Briefcase className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  {t.qualification || "Qualification N/A"}
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span className="truncate">{t.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  {t.phone}
                </p>
              </div>

              <div className="relative mt-4 flex items-center justify-between border-t border-sky-100/60 pt-3 text-xs dark:border-slate-800">
                <div>
                  <p className="font-bold text-slate-700 dark:text-slate-200">
                    {t.experience} yrs experience
                  </p>
                  <p className="text-slate-400">Joined {formatDate(t.joinDate)}</p>
                </div>
                <Badge
                  className={
                    t.status === "active"
                      ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400"
                      : "bg-slate-500/10 text-slate-500 ring-slate-500/25 dark:text-slate-400"
                  }
                >
                  {t.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Teacher" : "Add New Teacher"}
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
                placeholder="e.g. Muhammad"
              />
            </Field>
            <Field label="Last name *">
              <input
                className={inputCls}
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                placeholder="e.g. Ibrahim"
              />
            </Field>
            <Field label="Subject">
              <select
                className={selectCls}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Qualification">
              <input
                className={inputCls}
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="e.g. M.Sc. Mathematics"
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className={inputCls}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="teacher@school.edu"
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
            <Field label="Experience (years)">
              <input
                type="number"
                min={0}
                className={inputCls}
                value={form.experience}
                onChange={(e) =>
                  setForm({ ...form, experience: Math.max(0, Number(e.target.value)) })
                }
              />
            </Field>
            <Field label="Monthly salary (PKR)">
              <input
                type="number"
                min={0}
                className={inputCls}
                value={form.salary}
                onChange={(e) =>
                  setForm({ ...form, salary: Math.max(0, Number(e.target.value)) })
                }
              />
            </Field>
            <Field label="Join date">
              <input
                type="date"
                className={cn(inputCls, "dark:[color-scheme:dark]")}
                value={form.joinDate}
                onChange={(e) => setForm({ ...form, joinDate: e.target.value })}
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
                        ? "border-transparent bg-indigo-500/10 text-indigo-600 ring-2 ring-indigo-500/40 dark:text-indigo-300"
                        : "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400"
                    )}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </Field>
          </div>

          {error && <p className="text-sm font-medium text-rose-500">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={cn(btnGhost, "flex-1")}>
              Cancel
            </button>
            <button type="submit" className={cn(btnPrimary, "flex-1")}>
              {editing ? "Save Changes" : "Add Teacher"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete teacher"
        message={
          target
            ? `Are you sure you want to remove ${fullName(target.firstName, target.lastName)} from the faculty?`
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
