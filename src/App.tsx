import { useEffect, useState } from "react";
import { CheckCircle2, KeyRound, Menu } from "lucide-react";
import { cn } from "./utils/cn";
import { useLocalStorage } from "./hooks/useLocalStorage";
import {
  getFocalPassword,
  isFocalPasswordDefault,
  setFocalPassword,
  useAuth,
} from "./hooks/useAuth";
import {
  SEED_ANNOUNCEMENTS,
  SEED_ATTENDANCE,
  SEED_CLASSES,
  SEED_EVENTS,
  SEED_FEES,
  SEED_GRADES,
  SEED_MESSAGES,
  SEED_STUDENTS,
  SEED_TEACHERS,
} from "./data/seed";
import type {
  Announcement,
  AttendanceRecord,
  FeeRecord,
  GradeRecord,
  Message,
  Role,
  SchoolClass,
  SchoolEvent,
  Student,
  Teacher,
} from "./types";
import Sidebar from "./components/Sidebar";
import Landing from "./components/Landing";
import Login from "./components/Login";
import Signup from "./components/Signup";
import { Field, Modal, btnGhost, btnPrimary, inputCls } from "./components/ui";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Teachers from "./pages/Teachers";
import Classes from "./pages/Classes";
import Attendance from "./pages/Attendance";
import Grades from "./pages/Grades";
import Fees from "./pages/Fees";
import Events from "./pages/Events";
import Inbox from "./pages/Inbox";
import StudentPortal from "./pages/StudentPortal";

export type Page =
  | "dashboard"
  | "students"
  | "teachers"
  | "classes"
  | "attendance"
  | "grades"
  | "fees"
  | "events"
  | "inbox";

const PAGE_TITLES: Record<Page, string> = {
  dashboard: "Dashboard",
  students: "Students",
  teachers: "Teachers",
  classes: "Classes",
  attendance: "Attendance",
  grades: "Grades & Results",
  fees: "Fees",
  events: "Events & Calendar",
  inbox: "Inbox",
};

/* ---------- Change password modal ---------- */
function SettingsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);

  const reset = () => {
    setCur("");
    setNext("");
    setConfirm("");
    setMsg("");
    setSuccess(false);
  };

  const handleSave = () => {
    if (cur !== getFocalPassword()) {
      setMsg("Current password is incorrect.");
      return;
    }
    if (next.length < 4) {
      setMsg("New password must be at least 4 characters.");
      return;
    }
    if (next !== confirm) {
      setMsg("New password and confirmation do not match.");
      return;
    }
    setFocalPassword(next);
    setSuccess(true);
    setTimeout(() => {
      reset();
      onClose();
    }, 1400);
  };

  return (
    <Modal open={open} title="Change Focal Password" onClose={() => { reset(); onClose(); }}>
      {success ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center animate-pop-in">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 animate-pop-check">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <p className="text-sm font-bold text-slate-800 dark:text-white">Password updated!</p>
          <p className="text-xs text-slate-400">Use your new password next time you log in.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {isFocalPasswordDefault() && (
            <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-600 ring-1 ring-inset ring-amber-500/25 dark:text-amber-400">
              You are using the default password. It's recommended to change it now.
            </p>
          )}
          <Field label="Current password">
            <input type="password" className={inputCls} value={cur} onChange={(e) => setCur(e.target.value)} />
          </Field>
          <Field label="New password">
            <input type="password" className={inputCls} value={next} onChange={(e) => setNext(e.target.value)} />
          </Field>
          <Field label="Confirm new password">
            <input type="password" className={inputCls} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          {msg && <p className="text-xs font-medium text-rose-500">{msg}</p>}
          <div className="flex gap-3 pt-1">
            <button onClick={() => { reset(); onClose(); }} className={cn(btnGhost, "flex-1")}>
              Cancel
            </button>
            <button onClick={handleSave} className={cn(btnPrimary, "flex-1")}>
              <KeyRound className="h-4 w-4" /> Update Password
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* ---------- Main App ---------- */
export default function App() {
  const { session, login, logout } = useAuth();
  const [authScreen, setAuthScreen] = useState<"landing" | "login" | "signup">("landing");
  const [loginRole, setLoginRole] = useState<Role>("focal");

  const [students, setStudents] = useLocalStorage<Student[]>("edu:students", SEED_STUDENTS);
  const [teachers, setTeachers] = useLocalStorage<Teacher[]>("edu:teachers", SEED_TEACHERS);
  const [classes, setClasses] = useLocalStorage<SchoolClass[]>("edu:classes", SEED_CLASSES);
  const [attendance, setAttendance] = useLocalStorage<AttendanceRecord[]>("edu:attendance", SEED_ATTENDANCE);
  const [grades, setGrades] = useLocalStorage<GradeRecord[]>("edu:grades", SEED_GRADES);
  const [fees, setFees] = useLocalStorage<FeeRecord[]>("edu:fees", SEED_FEES);
  const [events, setEvents] = useLocalStorage<SchoolEvent[]>("edu:events", SEED_EVENTS);
  const [announcements, setAnnouncements] = useLocalStorage<Announcement[]>("edu:announcements", SEED_ANNOUNCEMENTS);
  const [messages, setMessages] = useLocalStorage<Message[]>("edu:messages", SEED_MESSAGES);

  const [page, setPage] = useState<Page>("dashboard");
  const [dark, setDark] = useLocalStorage<boolean>("edu:dark", false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const sendMessage = (m: Message) => setMessages((prev) => [...prev, m]);

  const markRead = (ids: string[]) =>
    setMessages((prev) => prev.map((m) => (ids.includes(m.id) ? { ...m, read: true } : m)));

  const unreadCount = messages.filter((m) => m.recipientRole === "focal" && !m.read).length;

  /* ---------- Not logged in ---------- */
  if (!session) {
    if (authScreen === "signup") {
      return (
        <Signup
          students={students}
          classes={classes}
          onSignup={(s) => setStudents((prev) => [...prev, s])}
          onBack={() => setAuthScreen("landing")}
          onSwitchToLogin={() => {
            setLoginRole("student");
            setAuthScreen("login");
          }}
        />
      );
    }
    return authScreen === "landing" ? (
      <Landing
        onSelectRole={(role) => {
          setLoginRole(role);
          setAuthScreen("login");
        }}
        onOpenSignup={() => {
          setLoginRole("student");
          setAuthScreen("signup");
        }}
      />
    ) : (
      <Login
        role={loginRole}
        students={students}
        onLogin={login}
        onBack={() => setAuthScreen("landing")}
        onSwitchToSignup={() => {
          setLoginRole("student");
          setAuthScreen("signup");
        }}
      />
    );
  }

  /* ---------- Student portal ---------- */
  if (session.role === "student") {
    return (
      <StudentPortal
        session={session}
        students={students}
        classes={classes}
        teachers={teachers}
        attendance={attendance}
        grades={grades}
        fees={fees}
        events={events}
        announcements={announcements}
        messages={messages}
        onUpdateStudent={(s) => setStudents((prev) => prev.map((x) => (x.id === s.id ? s : x)))}
        onSendMessage={sendMessage}
        onLogout={logout}
      />
    );
  }

  /* ---------- Focal portal ---------- */
  const upsert = <T extends { id: string }>(list: T[], item: T): T[] =>
    list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];

  return (
    <div className="bg-ice min-h-screen text-slate-900 transition-colors dark:bg-slate-950 dark:text-white">
      <Sidebar
        page={page}
        onPageChange={setPage}
        dark={dark}
        onToggleDark={() => setDark(!dark)}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        unreadCount={unreadCount}
        onOpenSettings={() => setSettingsOpen(true)}
        onLogout={logout}
      />

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-white/60 bg-white/60 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex items-center gap-3 px-4 py-3.5 sm:px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {PAGE_TITLES[page]}
              </h1>
              <p className="hidden text-[11px] font-medium text-slate-400 sm:block">
                Spring Semester · 2025
              </p>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6">
          {page === "dashboard" && (
            <Dashboard
              students={students}
              teachers={teachers}
              classes={classes}
              attendance={attendance}
              fees={fees}
              events={events}
              announcements={announcements}
              onAddAnnouncement={(a) => setAnnouncements((prev) => [...prev, a])}
              onDeleteAnnouncement={(id) =>
                setAnnouncements((prev) => prev.filter((x) => x.id !== id))
              }
              onNavigate={setPage}
            />
          )}
          {page === "students" && (
            <Students
              students={students}
              classes={classes}
              attendance={attendance}
              grades={grades}
              onSave={(s) => setStudents((prev) => upsert(prev, s))}
              onDelete={(id) => setStudents((prev) => prev.filter((x) => x.id !== id))}
            />
          )}
          {page === "teachers" && (
            <Teachers
              teachers={teachers}
              onSave={(t) => setTeachers((prev) => upsert(prev, t))}
              onDelete={(id) => setTeachers((prev) => prev.filter((x) => x.id !== id))}
            />
          )}
          {page === "classes" && (
            <Classes
              classes={classes}
              teachers={teachers}
              students={students}
              onSave={(c) => setClasses((prev) => upsert(prev, c))}
              onDelete={(id) => setClasses((prev) => prev.filter((x) => x.id !== id))}
            />
          )}
          {page === "attendance" && (
            <Attendance
              students={students}
              classes={classes}
              attendance={attendance}
              onSave={setAttendance}
            />
          )}
          {page === "grades" && (
            <Grades
              students={students}
              classes={classes}
              grades={grades}
              onSave={(g) => setGrades((prev) => upsert(prev, g))}
              onDelete={(id) => setGrades((prev) => prev.filter((x) => x.id !== id))}
            />
          )}
          {page === "fees" && (
            <Fees
              students={students}
              classes={classes}
              fees={fees}
              onSave={(f) => setFees((prev) => upsert(prev, f))}
              onDelete={(id) => setFees((prev) => prev.filter((x) => x.id !== id))}
            />
          )}
          {page === "events" && (
            <Events
              events={events}
              onSave={(e) => setEvents((prev) => [...prev, e])}
              onDelete={(id) => setEvents((prev) => prev.filter((x) => x.id !== id))}
            />
          )}
          {page === "inbox" && (
            <Inbox
              messages={messages}
              students={students}
              onSend={sendMessage}
              onMarkRead={markRead}
            />
          )}
        </main>
      </div>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
