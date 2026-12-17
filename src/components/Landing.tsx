import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  MessageCircle,
  Receipt,
  ShieldCheck,
  Sparkles,
  UserRoundPlus,
  Users,
  Wallet,
  TrendingUp,
} from "lucide-react";
import type { Role } from "../types";

interface LandingProps {
  onSelectRole: (role: Role) => void;
  onOpenSignup: () => void;
}

const FEATURES = [
  { icon: ClipboardCheck, text: "Daily attendance tracking" },
  { icon: BookOpen, text: "Grades & result cards" },
  { icon: Receipt, text: "Fees & deposit slips" },
  { icon: MessageCircle, text: "Message the Focal Person" },
];

export default function Landing({ onSelectRole, onOpenSignup }: LandingProps) {
  return (
    <div className="bg-ice relative min-h-screen overflow-hidden text-slate-800">
      {/* Floating frost orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-24 h-96 w-96 rounded-full bg-sky-300/30 blur-3xl animate-blob" />
        <div className="absolute right-0 top-1/4 h-[26rem] w-[26rem] rounded-full bg-cyan-200/40 blur-3xl animate-blob" style={{ animationDelay: "-5s" }} />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl animate-blob" style={{ animationDelay: "-9s" }} />
        <div className="frost-grid absolute inset-0 opacity-60" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8">
        {/* Nav */}
        <header className="glass flex items-center justify-between rounded-2xl px-5 py-3 animate-fade-up">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-cyan-500 to-blue-500 shadow-ice animate-float">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                EduManage
              </p>
              <p className="text-[10px] font-medium text-slate-400">School Management System</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <button
              onClick={() => onSelectRole("focal")}
              className="rounded-xl px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-sky-500/10 hover:text-sky-600"
            >
              Focal Login
            </button>
            <button
              onClick={() => onSelectRole("student")}
              className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 px-4 py-2 text-xs font-bold text-white shadow-ice transition-all hover:brightness-110 active:scale-95"
            >
              Student Portal <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* Hero split */}
        <main className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-2">
          {/* Left — copy */}
          <div className="animate-fade-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/50 bg-white/70 px-4 py-1.5 text-xs font-bold text-sky-600 shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 animate-wiggle" />
              Spring Semester · Session 2025
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-6xl">
              School management,
              <br />
              <span className="text-gradient animate-gradient-x">refreshingly modern</span>
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-slate-500">
              Everything your school needs in one clean, ice-cool portal —
              students, attendance, results, fees and communication with the
              Focal Person.
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => onSelectRole("student")}
                className="btn-shine btn-glow inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 px-6 py-3.5 text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <GraduationCap className="h-4.5 w-4.5" /> Open Student Portal
              </button>
              <button
                onClick={onOpenSignup}
                className="inline-flex items-center gap-2 rounded-2xl border border-sky-300/60 bg-white/70 px-6 py-3.5 text-sm font-bold text-sky-600 shadow-soft backdrop-blur transition-all hover:bg-white active:scale-[0.98]"
              >
                <UserRoundPlus className="h-4.5 w-4.5" /> Create Account
              </button>
              <button
                onClick={() => onSelectRole("focal")}
                className="inline-flex items-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold text-slate-500 transition-colors hover:text-sky-600"
              >
                <ShieldCheck className="h-4.5 w-4.5" /> Focal Login
              </button>
            </div>

            {/* Feature checks */}
            <div className="mt-8 grid max-w-md grid-cols-2 gap-x-4 gap-y-2.5">
              {FEATURES.map((f) => (
                <div key={f.text} className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500/15 to-cyan-500/15">
                    <f.icon className="h-3.5 w-3.5 text-sky-500" />
                  </span>
                  {f.text}
                </div>
              ))}
            </div>
          </div>

          {/* Right — floating glass mockup */}
          <div className="relative mx-auto hidden h-[480px] w-full max-w-md sm:block animate-fade-right">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="absolute h-72 w-72 rounded-full bg-gradient-to-br from-sky-400/30 to-cyan-300/30 blur-2xl animate-blob" />
            </div>

            {/* Main attendance card */}
            <div className="glass-strong absolute left-1/2 top-1/2 w-72 -translate-x-1/2 -translate-y-1/2 rounded-3xl p-5 shadow-ice animate-float">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  This Week
                </p>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 ring-1 ring-inset ring-emerald-500/25">
                  ● 94%
                </span>
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-slate-900">Attendance</p>
              <div className="mt-4 flex items-end justify-between gap-1.5">
                {[78, 92, 85, 100, 96, 88, 94].map((h, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <div
                      className="w-full rounded-md bg-gradient-to-t from-sky-500 to-cyan-400 transition-all"
                      style={{ height: `${h * 0.5}px`, opacity: 0.55 + i * 0.06 }}
                    />
                    <span className="text-[8px] font-semibold text-slate-400">
                      {["M", "T", "W", "T", "F", "S", "S"][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Fee card */}
            <div className="glass absolute -left-2 top-10 w-44 rounded-2xl p-4 shadow-ice animate-float-slow">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 text-white">
                  <Wallet className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400">Fee Status</p>
                  <p className="text-xs font-extrabold text-slate-800">Tuition — Q3</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-sm font-extrabold text-slate-900">Rs 15,000</p>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold text-emerald-600 ring-1 ring-inset ring-emerald-500/25">
                  PAID
                </span>
              </div>
            </div>

            {/* Result card */}
            <div className="glass absolute -right-2 bottom-24 w-44 rounded-2xl p-4 shadow-ice animate-float" style={{ animationDelay: "-2.5s" }}>
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold text-slate-400">Mathematics</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 text-xs font-extrabold text-white">
                  A+
                </span>
              </div>
              <p className="mt-2 font-display text-xl font-extrabold text-slate-900">92<span className="text-xs font-semibold text-slate-400">/100</span></p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-sky-500 to-cyan-400" />
              </div>
            </div>

            {/* Message bubble */}
            <div className="glass absolute bottom-4 left-6 max-w-[200px] rounded-2xl rounded-bl-md p-3.5 shadow-ice animate-float-slow" style={{ animationDelay: "-4s" }}>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-sky-500 text-white">
                  <MessageCircle className="h-3.5 w-3.5" />
                </span>
                <p className="text-[10px] font-bold text-slate-700">Focal Person</p>
                <span className="relative ml-auto flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-pulse-ring" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                Your fee deposit slip is ready to print! ✅
              </p>
            </div>

            {/* Floating icons */}
            <span className="absolute right-10 top-6 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/70 text-sky-500 shadow-soft backdrop-blur animate-float" style={{ animationDelay: "-1s" }}>
              <CalendarDays className="h-5 w-5" />
            </span>
            <span className="absolute left-8 bottom-32 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/70 text-cyan-500 shadow-soft backdrop-blur animate-float-slow" style={{ animationDelay: "-3s" }}>
              <TrendingUp className="h-5 w-5" />
            </span>
          </div>
        </main>

        {/* Stats bar */}
        <footer className="glass grid grid-cols-3 gap-4 rounded-2xl px-6 py-5 animate-fade-up" style={{ animationDelay: "0.4s" }}>
          {[
            { icon: Users, value: "42+", label: "Students" },
            { icon: GraduationCap, value: "6", label: "Teachers" },
            { icon: BookOpen, value: "4", label: "Classes" },
          ].map((s) => (
            <div key={s.label} className="flex items-center justify-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/15 to-cyan-500/15">
                <s.icon className="h-5 w-5 text-sky-500" />
              </span>
              <div className="text-left">
                <p className="font-display text-xl font-extrabold leading-none text-slate-900">{s.value}</p>
                <p className="text-[11px] font-medium text-slate-400">{s.label}</p>
              </div>
            </div>
          ))}
          <div className="col-span-3 flex items-center justify-center gap-1.5 border-t border-sky-100 pt-3 text-[11px] text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            Focal login: <span className="font-mono font-bold text-slate-600">focal / admin123</span>
            {" · "}Students sign up free or use{" "}
            <span className="font-mono font-bold text-slate-600">student123</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
