import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { useToastStore, type ToastItem, type ToastTone } from "../../lib/toast";
import { cn } from "../../lib/cn";

const TONE_META: Record<
  ToastTone,
  { icon: typeof CheckCircle2; tile: string; bar: string }
> = {
  success: {
    icon: CheckCircle2,
    tile: "bg-success/15 text-success",
    bar: "bg-success",
  },
  error: {
    icon: AlertTriangle,
    tile: "bg-danger/15 text-danger",
    bar: "bg-danger",
  },
  warning: {
    icon: TriangleAlert,
    tile: "bg-warning/15 text-warning",
    bar: "bg-warning",
  },
  info: {
    icon: Info,
    tile: "bg-accent/15 text-accent-bright",
    bar: "bg-accent",
  },
};

function ToastCard({ toast }: { toast: ToastItem }) {
  const dismiss = useToastStore((state) => state.dismiss);
  const meta = TONE_META[toast.tone];
  const Icon = meta.icon;

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [dismiss, toast.duration, toast.id]);

  return (
    <div
      role={toast.tone === "error" ? "alert" : "status"}
      className="pointer-events-auto relative w-full overflow-hidden rounded-xl border border-border-strong bg-surface-2 p-3.5 pr-10 shadow-popover animate-toast-in"
    >
      <span
        className={cn("absolute inset-y-0 left-0 w-1", meta.bar)}
        aria-hidden="true"
      />
      <div className="flex items-start gap-3 pl-1">
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
            meta.tile,
          )}
          aria-hidden="true"
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 pt-0.5">
          <p className="text-sm font-medium leading-snug text-foreground">
            {toast.title}
          </p>
          {toast.description && (
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              {toast.description}
            </p>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        aria-label="Dismiss notification"
        className="absolute right-2 top-2 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-muted-dim transition-colors duration-150 hover:bg-surface-3 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export default function Toaster() {
  const toasts = useToastStore((state) => state.toasts);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} />
      ))}
    </div>,
    document.body,
  );
}
