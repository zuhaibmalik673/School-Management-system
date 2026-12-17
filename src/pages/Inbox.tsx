import { useMemo, useState } from "react";
import { MessageSquareText, Send, UserX } from "lucide-react";
import { cn } from "../utils/cn";
import { fullName, uid, type Message, type Student } from "../types";
import { Avatar, EmptyState, PageHeader, cardCls } from "../components/ui";

interface InboxProps {
  messages: Message[];
  students: Student[];
  onSend: (m: Message) => void;
  onMarkRead: (ids: string[]) => void;
}

interface Thread {
  id: string;
  name: string;
  unread: number;
  last?: Message;
}

export default function Inbox({ messages, students, onSend, onMarkRead }: InboxProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const threads = useMemo<Thread[]>(() => {
    const ids = new Set<string>();
    messages.forEach((m) => {
      const sid = m.senderRole === "student" ? m.senderId : m.recipientId;
      if (sid && sid !== "focal") ids.add(sid);
    });
    return Array.from(ids)
      .map((id) => {
        const student = students.find((s) => s.id === id);
        const threadMsgs = messages
          .filter(
            (m) =>
              (m.senderId === id && m.recipientId === "focal") ||
              (m.senderId === "focal" && m.recipientId === id)
          )
          .sort((a, b) => a.createdAt - b.createdAt);
        return {
          id,
          name: student ? fullName(student.firstName, student.lastName) : "Student",
          unread: threadMsgs.filter((m) => m.senderRole === "student" && !m.read).length,
          last: threadMsgs[threadMsgs.length - 1],
        };
      })
      .sort((a, b) => (b.last?.createdAt || 0) - (a.last?.createdAt || 0));
  }, [messages, students]);

  const activeMsgs = useMemo(
    () =>
      messages
        .filter(
          (m) =>
            (m.senderId === activeId && m.recipientId === "focal") ||
            (m.senderId === "focal" && m.recipientId === activeId)
        )
        .sort((a, b) => a.createdAt - b.createdAt),
    [messages, activeId]
  );

  const activeThread = threads.find((t) => t.id === activeId);

  const selectThread = (id: string) => {
    setActiveId(id);
    const unreadIds = messages
      .filter((m) => m.senderId === id && m.recipientId === "focal" && !m.read)
      .map((m) => m.id);
    if (unreadIds.length) onMarkRead(unreadIds);
  };

  const handleSend = () => {
    const text = draft.trim();
    if (!text || !activeId) return;
    onSend({
      id: uid(),
      senderId: "focal",
      senderName: "Focal Person",
      senderRole: "focal",
      recipientId: activeId,
      recipientRole: "student",
      text,
      createdAt: Date.now(),
      read: true,
    });
    setDraft("");
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Inbox"
        subtitle="Messages from students"
        action={
          threads.some((t) => t.unread > 0) ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-500 ring-1 ring-inset ring-rose-500/25">
              {threads.reduce((s, t) => s + t.unread, 0)} unread
            </span>
          ) : undefined
        }
      />

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        {/* Threads */}
        <div className={cn(cardCls, "overflow-hidden")}>
          <div className="border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-4 py-3 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
            <p className="text-xs font-bold uppercase tracking-wide text-sky-600">
              Conversations
            </p>
          </div>
          {threads.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={UserX}
                title="No messages yet"
                message="When students message you, conversations will appear here."
              />
            </div>
          ) : (
            <div className="max-h-[560px] overflow-y-auto">
              {threads.map((t) => (
                <button
                  key={t.id}
                  onClick={() => selectThread(t.id)}
                  className={cn(
                    "flex w-full items-center gap-3 border-b border-sky-100/50 px-4 py-3 text-left transition-colors dark:border-slate-800/60",
                    activeId === t.id
                      ? "bg-gradient-to-r from-sky-500/15 to-cyan-500/10 ring-1 ring-inset ring-sky-500/25"
                      : "hover:bg-white/60 dark:hover:bg-slate-800/40"
                  )}
                >
                  <div className="relative">
                    <Avatar name={t.name} size="sm" />
                    {t.unread > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {t.name}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {t.last ? t.last.text : "Start a conversation"}
                    </p>
                  </div>
                  {t.unread > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
                      {t.unread}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Conversation */}
        <div className={cn(cardCls, "flex flex-col overflow-hidden")}>
          {!activeThread ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-cyan-500/15">
                <MessageSquareText className="h-7 w-7 text-sky-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  Select a conversation
                </p>
                <p className="text-xs text-slate-400">
                  Choose a student on the left to view their messages.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-5 py-3.5 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
                <Avatar name={activeThread.name} />
                <div>
                  <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                    {activeThread.name}
                  </p>
                  <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-pulse-ring" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                    Student · replies from Focal Person
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-sky-50/30 p-5 dark:bg-slate-950/40" style={{ minHeight: 360 }}>
                {activeMsgs.length === 0 && (
                  <p className="py-10 text-center text-xs text-slate-400">
                    No messages yet — say hello!
                  </p>
                )}
                {activeMsgs.map((m) => {
                  const mine = m.senderRole === "focal";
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
                        <p
                          className={cn(
                            "mt-1 text-[10px]",
                            mine ? "text-white/70" : "text-slate-400"
                          )}
                        >
                          {new Date(m.createdAt).toLocaleTimeString(undefined, {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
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
                  placeholder={`Reply to ${activeThread.name.split(" ")[0]}…`}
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
