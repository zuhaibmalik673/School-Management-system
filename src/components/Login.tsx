import { useState } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Loader2,
  ShieldCheck,
  UserRoundPlus,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  DEFAULT_PASSWORD,
  FOCAL_USERNAME,
  getFocalPassword,
} from "../hooks/useAuth";
import { fullName, type Role, type Session, type Student } from "../types";
import { inputCls } from "./ui";

interface LoginProps {
  role: Role;
  students: Student[];
  onLogin: (session: Session) => void;
  onBack: () => void;
  onSwitchToSignup: () => void;
}

export default function Login({ role, students, onLogin, onBack, onSwitchToSignup }: LoginProps) {
  const [username, setUsername] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isFocal = role === "focal";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    setTimeout(() => {
      if (isFocal) {
        if (username.trim().toLowerCase() !== FOCAL_USERNAME) {
          setError("Unknown username. The focal username is 'focal'.");
          setBusy(false);
          return;
        }
        if (password !== getFocalPassword()) {
          setError("Incorrect password. Please try again.");
          setBusy(false);
          return;
        }
        onLogin({ role: "focal", name: "Focal Person" });
      } else {
        const student = students.find(
          (s) => s.rollNumber.toLowerCase() === rollNumber.trim().toLowerCase()
        );
        if (!student) {
          setError("No student found with this roll number. Create an account first!");
          setBusy(false);
          return;
        }
        if (password !== student.password) {
          setError("Incorrect password. Please try again.");
          setBusy(false);
          return;
        }
        onLogin({
          role: "student",
          name: fullName(student.firstName, student.lastName),
          studentId: student.id,
        });
      }
    }, 600);
  };

  const isDefaultFocalPw = getFocalPassword() === DEFAULT_PASSWORD;

  return (
    <div className="bg-ice relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Frost orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-0 h-96 w-96 rounded-full bg-sky-300/30 blur-3xl animate-blob" />
        <div className="absolute bottom-0 right-0 h-[26rem] w-[26rem] rounded-full bg-cyan-200/40 blur-3xl animate-blob" style={{ animationDelay: "-6s" }} />
        <div className="frost-grid absolute inset-0 opacity-50" />
      </div>

      <div className="relative z-10 w-full max-w-md animate-pop-in">
        <button
          onClick={onBack}
          className="mb-5 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-500 transition-colors hover:bg-white/60 hover:text-sky-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to home
        </button>

        <div className="glass-strong overflow-hidden rounded-3xl shadow-ice">
          {/* Header */}
          <div className="relative overflow-hidden bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 px-8 py-7 text-white">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/15 blur-2xl animate-blob" />
            <div className="relative flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur animate-float">
                {isFocal ? (
                  <ShieldCheck className="h-6 w-6" />
                ) : (
                  <GraduationCap className="h-6 w-6" />
                )}
              </div>
              <div>
                <h1 className="font-display text-xl font-extrabold tracking-tight">
                  {isFocal ? "Focal Person Login" : "Student Login"}
                </h1>
                <p className="text-xs text-white/85">
                  {isFocal
                    ? "Access the full school management dashboard"
                    : "View your attendance, results & announcements"}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 px-8 py-7">
            {isFocal ? (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Username
                </label>
                <input
                  className={inputCls}
                  placeholder="focal"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                />
              </div>
            ) : (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Roll Number
                </label>
                <input
                  className={inputCls}
                  placeholder="e.g. 10-03"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  autoFocus
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  className={cn(inputCls, "pr-11")}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sky-600"
                  aria-label="Toggle password"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-300/60 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-500 animate-fade-in">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn-shine btn-glow flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 px-4 py-3 text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" /> Login
                </>
              )}
            </button>

            {!isFocal && (
              <button
                type="button"
                onClick={onSwitchToSignup}
                className="group flex w-full items-center justify-center gap-2 rounded-2xl border border-sky-300/60 bg-sky-50/70 px-4 py-3 text-sm font-bold text-sky-600 transition-all hover:border-sky-400/70 hover:bg-sky-100/70"
              >
                <UserRoundPlus className="h-4 w-4 transition-transform group-hover:scale-110" />
                New student? Create your account
              </button>
            )}

            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 px-4 py-3 text-center">
              <p className="text-[11px] leading-relaxed text-slate-400">
                {isFocal ? (
                  <>
                    <span className="font-bold text-slate-500">Demo credentials:</span>{" "}
                    username <span className="font-mono font-bold text-sky-600">focal</span> · password{" "}
                    <span className="font-mono font-bold text-sky-600">admin123</span>
                    {isDefaultFocalPw && (
                      <span className="mt-0.5 block text-slate-400">
                        You can change your password after logging in.
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <span className="font-bold text-slate-500">Demo credentials:</span>{" "}
                    any roll number (e.g. <span className="font-mono font-bold text-sky-600">10-03</span>) ·
                    password <span className="font-mono font-bold text-sky-600">student123</span>
                    <span className="mt-0.5 block text-slate-400">
                      Or create your own account with Sign Up!
                    </span>
                  </>
                )}
              </p>
            </div>
          </form>
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-400">
          EduManage · Ice-cool school portal ❄️
        </p>
      </div>
    </div>
  );
}
