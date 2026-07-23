import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  PENDING: "bg-amber-50 text-amber-700 ring-amber-600/20",
  PAUSED: "bg-slate-100 text-slate-600 ring-slate-500/20",
  BLOCKED: "bg-red-50 text-red-700 ring-red-600/20",
  REJECTED: "bg-red-50 text-red-700 ring-red-600/20",
  DELETED: "bg-slate-100 text-slate-500 ring-slate-500/20",
};

export function Badge({
  children,
  status,
  className,
}: {
  children: React.ReactNode;
  status?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        status ? styles[status] || "bg-slate-100 text-slate-600 ring-slate-500/20" : "bg-slate-100 text-slate-600 ring-slate-500/20",
        className
      )}
    >
      {children}
    </span>
  );
}
