import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Moon,
  Receipt,
  Sun,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "../utils/cn";
import type { Page } from "../App";

interface SidebarProps {
  page: Page;
  onPageChange: (page: Page) => void;
  dark: boolean;
  onToggleDark: () => void;
  open: boolean;
  onClose: () => void;
  unreadCount: number;
  onOpenSettings: () => void;
  onLogout: () => void;
}

const NAV: { id: Page; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "students", label: "Students", icon: GraduationCap },
  { id: "teachers", label: "Teachers", icon: Users },
  { id: "classes", label: "Classes", icon: BookOpen },
  { id: "attendance", label: "Attendance", icon: CalendarDays },
  { id: "grades", label: "Grades & Results", icon: Wallet },
  { id: "fees", label: "Fees", icon: Receipt },
  { id: "events", label: "Events", icon: CalendarDays },
  { id: "inbox", label: "Inbox", icon: MessageSquareText },
];

export default function Sidebar({
  page,
  onPageChange,
  dark,
  onToggleDark,
  open,
  onClose,
  unreadCount,
  onOpenSettings,
  onLogout,
}: SidebarProps) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/60 bg-white/70 backdrop-blur-2xl transition-transform duration-300 dark:border-slate-800 dark:bg-slate-950/90",
          "lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-6 pt-6 pb-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-blue-500 shadow-ice animate-float">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              EduManage
            </h1>
            <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              School Management System
            </p>
          </div>
          <button
            onClick={onClose}
            className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 pb-4">
          {NAV.map((item) => {
            const active = page === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onPageChange(item.id);
                  onClose();
                }}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all",
                  active
                    ? "bg-gradient-to-r from-sky-500/15 to-cyan-500/15 text-sky-700 ring-1 ring-inset ring-sky-500/25 dark:text-sky-300 dark:ring-sky-500/20"
                    : "text-slate-500 hover:bg-white/70 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
                )}
              >
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] transition-transform group-hover:scale-110",
                    active
                      ? "text-sky-600 dark:text-sky-400"
                      : "text-slate-400 dark:text-slate-500"
                  )}
                />
                {item.label}
                {item.id === "inbox" && unreadCount > 0 && (
                  <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 px-1.5 text-[10px] font-bold text-white shadow-sm animate-pop-in">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/60 p-4 dark:border-slate-800">
          <div className="mb-3 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500/10 to-cyan-500/10 px-3 py-2.5 ring-1 ring-inset ring-sky-500/20">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-xs font-bold text-white">
              FP
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-200">
                Focal Person
              </p>
              <p className="truncate text-[10px] text-slate-400">Administrator</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onOpenSettings}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/60 px-2 py-2 text-[11px] font-bold text-slate-600 transition-colors hover:border-sky-300 hover:text-sky-600 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 dark:hover:bg-slate-900"
            >
              <KeyRound className="h-3.5 w-3.5" /> Password
            </button>
            <button
              onClick={onLogout}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/60 px-2 py-2 text-[11px] font-bold text-rose-500 transition-colors hover:bg-rose-50 dark:border-rose-500/30 dark:bg-transparent dark:hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>

          <button
            onClick={onToggleDark}
            className="mt-2 flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-white/70 dark:text-slate-400 dark:hover:bg-slate-900"
          >
            <span className="flex items-center gap-3">
              {dark ? (
                <Sun className="h-[18px] w-[18px] text-amber-400" />
              ) : (
                <Moon className="h-[18px] w-[18px] text-sky-500" />
              )}
              {dark ? "Light mode" : "Dark mode"}
            </span>
            <span
              className={cn(
                "relative h-5 w-9 rounded-full transition-colors",
                dark ? "bg-sky-500" : "bg-slate-300"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
                  dark ? "left-[18px]" : "left-0.5"
                )}
              />
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
