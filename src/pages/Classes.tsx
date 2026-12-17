import { useState } from "react";
import { BookOpen, DoorOpen, Plus, Pencil, Trash2, Users } from "lucide-react";
import { cn } from "../utils/cn";
import { fullName, uid, type SchoolClass, type Student, type Teacher } from "../types";
import {
  Avatar,
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  btnGhost,
  btnPrimary,
  cardCls,
  inputCls,
  selectCls,
} from "../components/ui";

interface ClassesProps {
  classes: SchoolClass[];
  teachers: Teacher[];
  students: Student[];
  onSave: (cls: SchoolClass) => void;
  onDelete: (id: string) => void;
}

interface ClassForm {
  name: string;
  section: string;
  room: string;
  classTeacherId: string;
  capacity: number;
}

const EMPTY: ClassForm = {
  name: "Grade 10",
  section: "A",
  room: "",
  classTeacherId: "",
  capacity: 30,
};

export default function Classes({ classes, teachers, students, onSave, onDelete }: ClassesProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolClass | null>(null);
  const [form, setForm] = useState<ClassForm>(EMPTY);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const teacherById = new Map(teachers.map((t) => [t.id, t]));

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (c: SchoolClass) => {
    setEditing(c);
    setForm({
      name: c.name,
      section: c.section,
      room: c.room,
      classTeacherId: c.classTeacherId,
      capacity: c.capacity,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      id: editing?.id ?? uid(),
      ...form,
      name: form.name.trim(),
      section: form.section.trim() || "A",
    });
    setModalOpen(false);
  };

  const target = deleteId ? classes.find((c) => c.id === deleteId) : null;

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Classes"
        subtitle={`${classes.length} sections · ${students.length} students assigned`}
        action={
          <button onClick={openAdd} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Add Class
          </button>
        }
      />

      {classes.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No classes yet"
          message="Create your first class to start assigning students and teachers."
          action={
            <button onClick={openAdd} className={btnPrimary}>
              <Plus className="h-4 w-4" /> Add Class
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {classes.map((c) => {
            const teacher = teacherById.get(c.classTeacherId);
            const count = students.filter((s) => s.classId === c.id).length;
            const pct = Math.min(100, Math.round((count / Math.max(c.capacity, 1)) * 100));
            return (
              <div
                key={c.id}
                className={cn(cardCls, "group relative overflow-hidden p-5 transition-all hover:-translate-y-1 hover:shadow-ice")}
              >
                <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-sky-500/10 blur-2xl transition-all group-hover:bg-sky-500/25" />
                <div className="relative">
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-ice">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        onClick={() => openEdit(c)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-500/10"
                        aria-label="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteId(c.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                    {c.name}{" "}
                    <span className="text-sky-500">· {c.section}</span>
                  </h3>
                  <p className="flex items-center gap-1.5 text-sm text-slate-400">
                    <DoorOpen className="h-3.5 w-3.5" /> Room {c.room || "—"}
                  </p>

                  <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-white/50 px-3 py-2.5 ring-1 ring-inset ring-sky-100/60 dark:bg-slate-800/50 dark:ring-slate-700/50">
                    <Avatar
                      name={teacher ? fullName(teacher.firstName, teacher.lastName) : "?"}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Class Teacher
                      </p>
                      <p className="truncate text-xs font-bold text-slate-700 dark:text-slate-200">
                        {teacher ? fullName(teacher.firstName, teacher.lastName) : "Not assigned"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                      <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <Users className="h-3.5 w-3.5" /> Enrolled
                      </span>
                      <span className="text-slate-400">
                        {count}/{c.capacity}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-700",
                          pct >= 90
                            ? "bg-gradient-to-r from-rose-500 to-rose-400"
                            : "bg-gradient-to-r from-sky-500 to-cyan-400"
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Class" : "Add New Class"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Class name">
              <select
                className={selectCls}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              >
                {["Nursery", "KG", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Section">
              <input
                className={inputCls}
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })}
                placeholder="e.g. A"
                maxLength={2}
              />
            </Field>
            <Field label="Room">
              <input
                className={inputCls}
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                placeholder="e.g. R-201"
              />
            </Field>
            <Field label="Capacity">
              <input
                type="number"
                min={1}
                className={inputCls}
                value={form.capacity}
                onChange={(e) =>
                  setForm({ ...form, capacity: Math.max(1, Number(e.target.value)) })
                }
              />
            </Field>
          </div>
          <Field label="Class teacher">
            <select
              className={selectCls}
              value={form.classTeacherId}
              onChange={(e) => setForm({ ...form, classTeacherId: e.target.value })}
            >
              <option value="">Not assigned</option>
              {teachers
                .filter((t) => t.status === "active")
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {fullName(t.firstName, t.lastName)} — {t.subject}
                  </option>
                ))}
            </select>
          </Field>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={cn(btnGhost, "flex-1")}>
              Cancel
            </button>
            <button type="submit" className={cn(btnPrimary, "flex-1")}>
              {editing ? "Save Changes" : "Add Class"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete class"
        message={
          target
            ? `Are you sure you want to delete ${target.name} — Section ${target.section}? Students in this class will need to be reassigned.`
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
