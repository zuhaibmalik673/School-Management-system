import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "../utils/cn";
import { avatarGradient, initials } from "../types";

/* ---------- Shared class constants (ice blue) ---------- */
export const inputCls =
  "w-full rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800";

export const selectCls =
  "w-full appearance-none rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-sky-400 focus:ring-4 focus:ring-sky-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white";

export const btnPrimary =
  "btn-shine inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-ice transition-all hover:brightness-110 hover:shadow-ice active:scale-[0.98]";

export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white/60 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-white dark:border-slate-700 dark:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800";

export const btnDanger =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition-all hover:brightness-110 active:scale-[0.98]";

export const cardCls =
  "rounded-2xl border border-white/70 bg-white/70 shadow-soft backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none";

/* ---------- Avatar ---------- */
export function Avatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    sm: "h-8 w-8 text-[11px]",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-lg",
  };
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold text-white shadow-sm",
        avatarGradient(name),
        sizes[size],
        className
      )}
    >
      {initials(name.split(" ")[0] || "?", name.split(" ")[1] || "")}
    </div>
  );
}

/* ---------- Badge ---------- */
export function Badge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
        className
      )}
    >
      {children}
    </span>
  );
}

/* ---------- StatCard (modern glass) ---------- */
export function StatCard({
  label,
  value,
  icon: Icon,
  iconCls,
  sub,
}: {
  label: string;
  value: ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  iconCls: string;
  sub?: ReactNode;
}) {
  return (
    <div className={cn(cardCls, "group relative overflow-hidden p-5 transition-all hover:-translate-y-1")}>
      <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-sky-500/10 blur-2xl transition-all group-hover:bg-sky-500/20" />
      <div className="relative">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            {label}
          </p>
          <div className={cn("inline-flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-110 group-hover:-rotate-6", iconCls)}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {value}
        </p>
        {sub && <div className="mt-1 text-xs text-slate-400 dark:text-slate-500">{sub}</div>}
      </div>
    </div>
  );
}

/* ---------- PageHeader ---------- */
export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 text-sm text-slate-400 dark:text-slate-500">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

/* ---------- Modal ---------- */
export function Modal({
  open,
  title,
  onClose,
  children,
  wide,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-md sm:items-center sm:p-6 animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl animate-scale-in dark:bg-slate-900 dark:ring-1 dark:ring-slate-700/50",
          wide ? "max-w-2xl" : "max-w-lg"
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/90 px-6 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

/* ---------- ConfirmDialog ---------- */
export function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm text-slate-500 dark:text-slate-400">{message}</p>
      <div className="mt-6 flex gap-3">
        <button onClick={onCancel} className={cn(btnGhost, "flex-1")}>
          Cancel
        </button>
        <button onClick={onConfirm} className={cn(btnDanger, "flex-1")}>
          Delete
        </button>
      </div>
    </Modal>
  );
}

/* ---------- EmptyState ---------- */
export function EmptyState({
  icon: Icon,
  title,
  message,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sky-300/50 bg-white/40 py-14 text-center backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/40">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-cyan-500/15">
        <Icon className="h-6 w-6 text-sky-400 dark:text-sky-500" />
      </div>
      <h3 className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">{title}</h3>
      <p className="mt-1 max-w-xs text-xs text-slate-400 dark:text-slate-500">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------- Field ---------- */
export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );
}

/* ---------- SearchInput ---------- */
export function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <svg
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || "Search…"}
        className={cn(inputCls, "pl-10")}
      />
    </div>
  );
}

/* ---------- SectionCard (glass panel with header) ---------- */
export function SectionCard({
  icon: Icon,
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title?: ReactNode;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={cn(cardCls, "overflow-hidden", className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-5 py-4 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
          <div className="flex items-center gap-3">
            {Icon && (
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-ice">
                <Icon className="h-4.5 w-4.5" />
              </span>
            )}
            <div>
              <h3 className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                {title}
              </h3>
              {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </div>
  );
}

/* ---------- Modern glass table helpers ---------- */
export const thCls =
  "px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-sky-600/90 dark:text-sky-400/90 whitespace-nowrap";

export const tdCls = "px-5 py-3.5";

export function TableShell({
  children,
  header,
  action,
}: {
  children: ReactNode;
  header?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={cn(cardCls, "overflow-hidden")}>
      {(header || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100/70 bg-gradient-to-r from-sky-50/60 to-cyan-50/40 px-5 py-4 dark:border-slate-800 dark:from-slate-900/60 dark:to-slate-900/30">
          {header}
          {action}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">{children}</table>
      </div>
    </div>
  );
}

export function THead({ cols }: { cols: (ReactNode | string)[] }) {
  return (
    <thead>
      <tr className="border-b border-sky-100/80 bg-white/40 dark:border-slate-800 dark:bg-slate-900/40">
        {cols.map((c, i) => (
          <th key={i} className={thCls}>
            {c}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export function TRow({
  children,
  onClick,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        "border-b border-sky-100/50 transition-colors last:border-0 hover:bg-sky-50/40 dark:border-slate-800/60 dark:hover:bg-slate-800/40",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </tr>
  );
}
