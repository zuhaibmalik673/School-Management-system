import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Pencil,
  Plus,
  Printer,
  Receipt,
  RotateCcw,
  Trash2,
  Wallet,
} from "lucide-react";
import { FeeDepositSlip, PrintModal } from "../components/PrintViews";
import { cn } from "../utils/cn";
import {
  formatDate,
  formatMoney,
  fullName,
  todayISO,
  uid,
  type FeeRecord,
  type FeeStatus,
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
  StatCard,
  THead,
  TRow,
  TableShell,
  btnGhost,
  btnPrimary,
  cardCls,
  inputCls,
  selectCls,
  tdCls,
} from "../components/ui";

interface FeesProps {
  students: Student[];
  classes: SchoolClass[];
  fees: FeeRecord[];
  onSave: (fee: FeeRecord) => void;
  onDelete: (id: string) => void;
}

const STATUS_META: Record<FeeStatus, string> = {
  paid: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400",
  pending: "bg-amber-500/10 text-amber-600 ring-amber-500/25 dark:text-amber-400",
  overdue: "bg-rose-500/10 text-rose-600 ring-rose-500/25 dark:text-rose-400",
};

export default function Fees({ students, classes, fees, onSave, onDelete }: FeesProps) {
  const [statusFilter, setStatusFilter] = useState<"" | FeeStatus>("");
  const [classFilter, setClassFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FeeRecord | null>(null);
  const [studentId, setStudentId] = useState("");
  const [title, setTitle] = useState("Tuition Fee");
  const [amount, setAmount] = useState(15000);
  const [dueDate, setDueDate] = useState(todayISO());
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [printFee, setPrintFee] = useState<FeeRecord | null>(null);
  const [justPaid, setJustPaid] = useState<string | null>(null);

  const studentById = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);

  const filtered = useMemo(
    () =>
      fees
        .filter((f) => {
          const matchesStatus = !statusFilter || f.status === statusFilter;
          const student = studentById.get(f.studentId);
          const matchesClass = !classFilter || student?.classId === classFilter;
          return matchesStatus && matchesClass;
        })
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [fees, statusFilter, classFilter, studentById]
  );

  const totals = useMemo(() => {
    const paid = fees.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);
    const pending = fees.filter((f) => f.status === "pending").reduce((s, f) => s + f.amount, 0);
    const overdue = fees.filter((f) => f.status === "overdue").reduce((s, f) => s + f.amount, 0);
    return { paid, pending, overdue, total: paid + pending + overdue };
  }, [fees]);

  const openAdd = () => {
    setEditing(null);
    setStudentId(students[0]?.id ?? "");
    setTitle("Tuition Fee");
    setAmount(15000);
    setDueDate(todayISO());
    setModalOpen(true);
  };

  const openEdit = (f: FeeRecord) => {
    setEditing(f);
    setStudentId(f.studentId);
    setTitle(f.title);
    setAmount(f.amount);
    setDueDate(f.dueDate);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;
    onSave({
      id: editing?.id ?? uid(),
      studentId,
      title,
      amount: Math.max(0, amount),
      dueDate,
      status: editing?.status ?? "pending",
      paidDate: editing?.paidDate,
      method: editing?.method,
    });
    setModalOpen(false);
  };

  const markPaid = (fee: FeeRecord) => {
    onSave({ ...fee, status: "paid", paidDate: todayISO(), method: "Cash" });
    setJustPaid(fee.id);
    setTimeout(() => setJustPaid(null), 1600);
  };

  const markUnpaid = (fee: FeeRecord) => {
    onSave({ ...fee, status: "pending", paidDate: undefined, method: undefined });
  };

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Fees"
        subtitle="Track tuition and fee payments"
        action={
          <button onClick={openAdd} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Add Fee
          </button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Collected"
          value={formatMoney(totals.paid)}
          icon={CheckCircle2}
          iconCls="text-emerald-500 bg-emerald-500/10"
        />
        <StatCard
          label="Pending"
          value={formatMoney(totals.pending)}
          icon={Wallet}
          iconCls="text-amber-500 bg-amber-500/10"
        />
        <StatCard
          label="Overdue"
          value={formatMoney(totals.overdue)}
          icon={Receipt}
          iconCls="text-rose-500 bg-rose-500/10"
        />
      </div>

      <div className={cn(cardCls, "mb-4 overflow-hidden")}>
        <div className="flex flex-wrap items-center gap-3 border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 p-4 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-ice">
              <Wallet className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                Fee Ledger
              </p>
              <p className="text-[11px] text-slate-400">Filter by status or class</p>
            </div>
          </div>
          <div className="ml-auto grid flex-1 gap-3 sm:max-w-md sm:grid-cols-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "" | FeeStatus)}
              className={selectCls}
            >
              <option value="">All statuses</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
            <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className={selectCls}>
              <option value="">All classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.section}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No fee records"
          message="Add a fee record to start tracking payments."
          action={
            <button onClick={openAdd} className={btnPrimary}>
              <Plus className="h-4 w-4" /> Add Fee
            </button>
          }
        />
      ) : (
        <TableShell
          header={
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 text-white">
                <Receipt className="h-4 w-4" />
              </span>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Fee Records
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
              "Fee Title",
              "Amount",
              "Due Date",
              "Status",
              "Paid Date",
              <span key="a" className="block text-right">Actions</span>,
            ]}
          />
          <tbody className="divide-y divide-sky-100/50 dark:divide-slate-800/60">
              {filtered.map((f) => {
                const student = studentById.get(f.studentId);
                return (
                  <TRow key={f.id}>
                    <td className={tdCls}>
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={student ? fullName(student.firstName, student.lastName) : "?"}
                          size="sm"
                        />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-100">
                            {student ? fullName(student.firstName, student.lastName) : "Unknown"}
                          </p>
                          <p className="text-[11px] text-slate-400">{student?.rollNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-600 dark:text-slate-300">
                      {f.title}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-800 dark:text-slate-100">
                      {formatMoney(f.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                      {formatDate(f.dueDate)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge className={STATUS_META[f.status]}>{f.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400">
                      {f.paidDate ? formatDate(f.paidDate) : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        {f.status !== "paid" && (
                          <button
                            onClick={() => markPaid(f)}
                            className="rounded-lg p-2 text-emerald-500 transition-colors hover:bg-emerald-50 dark:hover:bg-emerald-500/10"
                            aria-label="Mark paid"
                            title="Mark as paid"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        {f.status === "paid" && (
                          <button
                            onClick={() => markUnpaid(f)}
                            className="rounded-lg p-2 text-amber-500 transition-colors hover:bg-amber-50 dark:hover:bg-amber-500/10"
                            aria-label="Mark unpaid"
                            title="Mark as unpaid"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => setPrintFee(f)}
                          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-violet-500/10"
                          aria-label="Print slip"
                          title="Print deposit slip"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEdit(f)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-fuchsia-50 hover:text-fuchsia-600 dark:hover:bg-fuchsia-500/10"
                          aria-label="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeleteId(f.id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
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

      {/* Modal */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Fee" : "Add Fee"}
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
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {fullName(s.firstName, s.lastName)} — {s.rollNumber}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Fee title">
            <input
              className={inputCls}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Tuition Fee — Q3"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Amount (PKR)">
              <input
                type="number"
                min={0}
                className={inputCls}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
              />
            </Field>
            <Field label="Due date">
              <input
                type="date"
                className={cn(inputCls, "dark:[color-scheme:dark]")}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </Field>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={cn(btnGhost, "flex-1")}>
              Cancel
            </button>
            <button type="submit" className={cn(btnPrimary, "flex-1")}>
              {editing ? "Save Changes" : "Add Fee"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete fee record"
        message="Are you sure you want to remove this fee record? This cannot be undone."
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) onDelete(deleteId);
          setDeleteId(null);
        }}
      />

      {/* Print slip modal */}
      <PrintModal
        open={!!printFee}
        title="Print Fee Deposit Slip"
        onClose={() => setPrintFee(null)}
      >
        {printFee && (
          <FeeDepositSlip
            fee={printFee}
            student={studentById.get(printFee.studentId)}
            cls={classes.find((c) => c.id === studentById.get(printFee.studentId)?.classId)}
          />
        )}
      </PrintModal>

      {/* Success toast */}
      {justPaid && (
        <div className="no-print fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 animate-pop-in">
          <div className="flex items-center gap-2.5 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-2xl shadow-emerald-500/40">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 animate-pop-check">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            Payment marked as paid!
          </div>
        </div>
      )}
    </div>
  );
}
