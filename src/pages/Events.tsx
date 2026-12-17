import { useState } from "react";
import { CalendarPlus, CalendarX2, Trash2 } from "lucide-react";
import { cn } from "../utils/cn";
import {
  EVENT_TYPE_META,
  formatDate,
  todayISO,
  uid,
  type EventType,
  type SchoolEvent,
} from "../types";
import {
  Badge,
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

interface EventsProps {
  events: SchoolEvent[];
  onSave: (event: SchoolEvent) => void;
  onDelete: (id: string) => void;
}

const EVENT_TYPES: EventType[] = ["exam", "event", "meeting", "holiday", "result"];

export default function Events({ events, onSave, onDelete }: EventsProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayISO());
  const [type, setType] = useState<EventType>("event");
  const [description, setDescription] = useState("");
  const [showPast, setShowPast] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const today = todayISO();
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = sorted.filter((e) => e.date >= today);
  const past = sorted.filter((e) => e.date < today);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: uid(),
      title: title.trim(),
      date,
      type,
      description: description.trim(),
    });
    setModalOpen(false);
    setTitle("");
    setDescription("");
  };

  const renderList = (list: SchoolEvent[]) => (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {list.map((ev) => {
        const meta = EVENT_TYPE_META[ev.type];
        return (
          <div
            key={ev.id}
            className={cn(cardCls, "group relative overflow-hidden p-5 transition-all hover:-translate-y-1 hover:shadow-ice")}
          >
            <div className="absolute right-0 top-0 h-20 w-20 -translate-y-8 translate-x-8 rounded-full bg-sky-500/10 blur-2xl transition-all group-hover:bg-sky-500/20" />
            <div className="relative flex items-start justify-between">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg transition-transform group-hover:scale-110 group-hover:-rotate-6",
                  ev.type === "exam" && "bg-gradient-to-br from-rose-500 to-pink-600",
                  ev.type === "holiday" && "bg-gradient-to-br from-emerald-500 to-teal-600",
                  ev.type === "event" && "bg-gradient-to-br from-sky-500 to-cyan-500",
                  ev.type === "meeting" && "bg-gradient-to-br from-amber-500 to-orange-600",
                  ev.type === "result" && "bg-gradient-to-br from-blue-500 to-sky-500"
                )}
              >
                <CalendarPlus className="h-6 w-6" />
              </div>
              <div className="flex items-center gap-2">
                <Badge className={meta.badge}>{meta.label}</Badge>
                <button
                  onClick={() => setDeleteId(ev.id)}
                  className="rounded-lg p-1.5 text-slate-300 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100 dark:text-slate-600 dark:hover:bg-rose-500/10"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-4 font-display text-sm font-bold text-slate-800 dark:text-slate-100">{ev.title}</p>
            <p className="mt-1 text-xs font-bold text-sky-500 dark:text-sky-400">
              {formatDate(ev.date)}
            </p>
            {ev.description && (
              <p className="mt-2 text-xs leading-relaxed text-slate-400 dark:text-slate-500">
                {ev.description}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );

  const target = deleteId ? events.find((e) => e.id === deleteId) : null;

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Events & Calendar"
        subtitle="Exams, holidays, meetings and school events"
        action={
          <button
            onClick={() => {
              setModalOpen(true);
            }}
            className={btnPrimary}
          >
            <CalendarPlus className="h-4 w-4" /> Add Event
          </button>
        }
      />

      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Upcoming ({upcoming.length})
        </h3>
        <button
          onClick={() => setShowPast(!showPast)}
          className="text-xs font-semibold text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          {showPast ? "Hide past events" : `Show past events (${past.length})`}
        </button>
      </div>

      {upcoming.length === 0 && !showPast ? (
        <EmptyState
          icon={CalendarX2}
          title="No upcoming events"
          message="Plan something! Add exams, holidays or meetings."
        />
      ) : (
        <>
          {renderList(upcoming)}
          {showPast && past.length > 0 && (
            <>
              <h3 className="mb-3 mt-8 text-sm font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Past ({past.length})
              </h3>
              {renderList(past)}
            </>
          )}
        </>
      )}

      {/* Modal */}
      <Modal open={modalOpen} title="Add Event" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Title *">
            <input
              className={inputCls}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Annual Sports Day"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Date">
              <input
                type="date"
                className={cn(inputCls, "dark:[color-scheme:dark]")}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Field>
            <Field label="Type">
              <select
                className={selectCls}
                value={type}
                onChange={(e) => setType(e.target.value as EventType)}
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {EVENT_TYPE_META[t].label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Description">
            <textarea
              className={cn(inputCls, "resize-none")}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details about this event…"
            />
          </Field>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={cn(btnGhost, "flex-1")}>
              Cancel
            </button>
            <button type="submit" className={cn(btnPrimary, "flex-1")}>
              Add Event
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete event"
        message={
          target ? `Are you sure you want to delete "${target.title}"?` : "Are you sure?"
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
