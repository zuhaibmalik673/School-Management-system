import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Sparkles,
  UserRoundPlus,
} from "lucide-react";
import { cn } from "../utils/cn";
import { todayISO, uid, type Gender, type SchoolClass, type Student } from "../types";
import { Field, inputCls, selectCls } from "./ui";

interface SignupProps {
  students: Student[];
  classes: SchoolClass[];
  onSignup: (student: Student) => void;
  onBack: () => void;
  onSwitchToLogin: () => void;
}

export default function Signup({
  students,
  classes,
  onSignup,
  onBack,
  onSwitchToLogin,
}: SignupProps) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    gender: "male" as Gender,
    dob: "",
    classId: classes[0]?.id ?? "",
    guardianName: "",
    guardianPhone: "",
    rollNumber: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Student | null>(null);

  const suggestRoll = (classId: string): string => {
    const cls = classes.find((c) => c.id === classId);
    const grade = cls?.name.replace(/\D/g, "") || "10";
    const count = students.filter((s) => s.classId === classId).length;
    return `${grade}-${String(count + 1).padStart(2, "0")}`;
  };

  const handleClassChange = (classId: string) => {
    setForm((f) => ({ ...f, classId, rollNumber: suggestRoll(classId) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("Please enter your first and last name.");
      return;
    }
    if (!form.classId) {
      setError("Please select your class.");
      return;
    }
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }

    const roll = form.rollNumber.trim() || suggestRoll(form.classId);
    if (students.some((s) => s.rollNumber.toLowerCase() === roll.toLowerCase())) {
      setError("That roll number is already taken. Please pick another.");
      return;
    }
    if (
      form.email.trim() &&
      students.some((s) => s.email.toLowerCase() === form.email.trim().toLowerCase())
    ) {
      setError("An account with this email already exists.");
      return;
    }

    setBusy(true);
    setTimeout(() => {
      const student: Student = {
        id: uid(),
        rollNumber: roll,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        gender: form.gender,
        dob: form.dob,
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: "",
        guardianName: form.guardianName.trim(),
        guardianPhone: form.guardianPhone.trim(),
        bloodGroup: "O+",
        classId: form.classId,
        enrollmentDate: todayISO(),
        status: "active",
        password: form.password,
      };
      onSignup(student);
      setDone(student);
      setBusy(false);
    }, 800);
  };

  const field = (label: string, node: React.ReactNode, key?: string) => (
    <Field key={key} label={label}>
      {node}
    </Field>
  );

  return (
    <div className="bg-ice relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Frost orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-0 h-96 w-96 rounded-full bg-sky-300/30 blur-3xl animate-blob" />
        <div className="absolute bottom-0 right-0 h-[26rem] w-[26rem] rounded-full bg-cyan-200/40 blur-3xl animate-blob" style={{ animationDelay: "-6s" }} />
        <div className="frost-grid absolute inset-0 opacity-50" />
      </div>

      <div className="relative z-10 w-full max-w-2xl animate-pop-in">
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
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-display text-xl font-extrabold tracking-tight">
                  Student Sign Up
                </h1>
                <p className="text-xs text-white/85">
                  Create your account to view attendance, results & announcements
                </p>
              </div>
            </div>
          </div>

          {done ? (
            /* Success screen */
            <div className="flex flex-col items-center px-8 py-12 text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-ice animate-pop-check">
                <CheckCircle2 className="h-10 w-10" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-extrabold text-slate-900 animate-fade-up">
                Account created! 🎉
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Welcome to EduManage,{" "}
                <span className="font-bold text-slate-800">
                  {done.firstName} {done.lastName}
                </span>
                .
              </p>

              <div className="mt-6 w-full max-w-sm rounded-2xl border border-sky-300/60 bg-sky-50/80 px-6 py-4 shadow-soft">
                <p className="text-[11px] font-bold uppercase tracking-widest text-sky-600">
                  Your login credentials
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Roll number:{" "}
                  <span className="font-mono text-lg font-extrabold text-sky-600">
                    {done.rollNumber}
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Use this roll number and the password you chose to log in.
                </p>
              </div>

              <button
                onClick={onSwitchToLogin}
                className="btn-shine btn-glow mt-8 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 px-8 py-3 text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4" /> Go to Login
              </button>
            </div>
          ) : (
            /* Sign up form */
            <form onSubmit={handleSubmit} className="space-y-4 px-8 py-7">
              <div className="grid gap-4 sm:grid-cols-2">
                {field("First name *", (
                  <input
                    className={inputCls}
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    placeholder="e.g. Ahmed"
                  />
                ))}
                {field("Last name *", (
                  <input
                    className={inputCls}
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    placeholder="e.g. Khan"
                  />
                ))}

                {field("Gender", (
                  <div className="flex gap-2">
                    {(["male", "female"] as Gender[]).map((g) => (
                      <button
                        type="button"
                        key={g}
                        onClick={() => setForm({ ...form, gender: g })}
                        className={cn(
                          "flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold capitalize transition-all",
                          form.gender === g
                            ? "border-transparent bg-sky-500/10 text-sky-600 ring-2 ring-sky-500/40"
                            : "border-slate-200/80 bg-white/50 text-slate-500 hover:border-sky-300 hover:text-sky-600"
                        )}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                ))}
                {field("Class *", (
                  <select
                    className={selectCls}
                    value={form.classId}
                    onChange={(e) => handleClassChange(e.target.value)}
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — Section {c.section}
                      </option>
                    ))}
                  </select>
                ))}

                {field("Roll number (auto-suggested)", (
                  <input
                    className={inputCls}
                    value={form.rollNumber}
                    onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
                    placeholder={suggestRoll(form.classId)}
                  />
                ))}
                {field("Date of birth", (
                  <input
                    type="date"
                    className={cn(inputCls, "dark:[color-scheme:dark]")}
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  />
                ))}

                {field("Email", (
                  <input
                    type="email"
                    className={inputCls}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                ))}
                {field("Phone", (
                  <input
                    className={inputCls}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+92 300 0000000"
                  />
                ))}

                {field("Guardian name", (
                  <input
                    className={inputCls}
                    value={form.guardianName}
                    onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                    placeholder="Parent / guardian"
                  />
                ))}
                {field("Guardian phone", (
                  <input
                    className={inputCls}
                    value={form.guardianPhone}
                    onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                    placeholder="+92 300 0000000"
                  />
                ))}

                {field("Password *", (
                  <input
                    type="password"
                    className={inputCls}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Min 4 characters"
                  />
                ))}
                {field("Confirm password *", (
                  <input
                    type="password"
                    className={inputCls}
                    value={form.confirm}
                    onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                    placeholder="Repeat password"
                  />
                ))}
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
                    <Loader2 className="h-4 w-4 animate-spin" /> Creating your account…
                  </>
                ) : (
                  <>
                    <UserRoundPlus className="h-4 w-4" /> Create Account
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-slate-400">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="font-bold text-sky-600 hover:text-sky-500 hover:underline"
                >
                  Login here
                </button>
              </p>
            </form>
          )}
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-400">
          EduManage · Ice-cool school portal ❄️
        </p>
      </div>
    </div>
  );
}
