import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CalendarDays } from "lucide-react";
import { Button, Skeleton } from "../ui";
import { cn } from "../../lib/cn";
import type { HeatmapDay } from "../../features/analytics/store";

interface ContributionHeatmapProps {
  data: HeatmapDay[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

interface HeatmapCell {
  key: string;
  date: Date;
  count: number;
  level: HeatmapLevel;
  isFuture: boolean;
}

interface HeatmapWeek {
  key: string;
  days: HeatmapCell[];
  monthLabel: string | null;
}

interface HoveredCell {
  key: string;
  date: Date;
  count: number;
  x: number;
  y: number;
}

const LEVEL_CLASSES: Record<HeatmapLevel, string> = {
  0: "bg-surface-2 ring-1 ring-inset ring-border/50",
  1: "bg-accent/25",
  2: "bg-accent/45",
  3: "bg-accent/70",
  4: "bg-accent",
};

const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];
const WEEK_COLUMNS = "repeat(53, minmax(0, 1fr))";
const ROW_TRACKS = "repeat(7, minmax(0, 1fr))";

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthShort(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short" });
}

function formatDayLabel(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getLevel(count: number, maxCount: number): HeatmapLevel {
  if (count <= 0) return 0;
  if (maxCount <= 4) return Math.min(4, count) as HeatmapLevel;
  const step = maxCount / 4;
  return Math.min(4, Math.max(1, Math.ceil(count / step))) as HeatmapLevel;
}

export default function ContributionHeatmap({
  data,
  loading = false,
  error,
  onRetry,
  className,
}: ContributionHeatmapProps) {
  const [hovered, setHovered] = useState<HoveredCell | null>(null);

  useEffect(() => {
    if (!hovered) return;
    const clear = () => setHovered(null);
    window.addEventListener("scroll", clear, true);
    window.addEventListener("resize", clear);
    return () => {
      window.removeEventListener("scroll", clear, true);
      window.removeEventListener("resize", clear);
    };
  }, [hovered]);

  const model = useMemo(() => {
    const today = startOfDay(new Date());
    // 53 Sunday-to-Saturday columns ending with the current week.
    const rangeStart = addDays(today, -(364 + today.getDay()));
    const rangeEnd = addDays(today, 6 - today.getDay());

    const countByDay = new Map<string, number>();
    for (const entry of data) {
      const key = String(entry._id).slice(0, 10);
      const count = Number(entry.count);
      if (!key || Number.isNaN(count) || count <= 0) continue;
      countByDay.set(key, (countByDay.get(key) ?? 0) + count);
    }

    const cells: HeatmapCell[] = [];
    let maxCount = 0;
    for (let cursor = rangeStart; cursor <= rangeEnd; cursor = addDays(cursor, 1)) {
      const key = dateKey(cursor);
      const isFuture = cursor > today;
      const count = isFuture ? 0 : countByDay.get(key) ?? 0;
      if (!isFuture) maxCount = Math.max(maxCount, count);
      cells.push({ key, date: cursor, count, level: 0, isFuture });
    }

    for (const cell of cells) {
      cell.level = cell.isFuture ? 0 : getLevel(cell.count, maxCount);
    }

    const weeks: HeatmapWeek[] = [];
    for (let index = 0; index < cells.length; index += 7) {
      const days = cells.slice(index, index + 7);
      const first = days[0]!;
      const firstOfMonth = days.find(
        (cell) => !cell.isFuture && cell.date.getDate() === 1,
      );
      weeks.push({
        key: first.key,
        days,
        monthLabel: firstOfMonth ? monthShort(firstOfMonth.date) : null,
      });
    }

    const activeDays = cells.filter((cell) => !cell.isFuture && cell.count > 0).length;
    const totalActivities = cells.reduce(
      (total, cell) => total + (cell.isFuture ? 0 : cell.count),
      0,
    );

    return { weeks, activeDays, totalActivities };
  }, [data]);

  const showSkeleton = loading && data.length === 0;
  const showError = Boolean(error) && data.length === 0;
  const totalLabel = `${model.totalActivities} total ${
    model.totalActivities === 1 ? "activity" : "activities"
  } in the last year`;

  return (
    <section
      aria-label="Activity heatmap"
      className={cn(
        "sf-card flex flex-col rounded-xl border border-border bg-surface p-5 shadow-card",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-bright"
            aria-hidden="true"
          >
            <CalendarDays className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-base font-semibold leading-tight text-foreground">
              Activity heatmap
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              Logins, habits, and tasks over the last year
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl font-semibold leading-none tabular-nums text-foreground">
            {showSkeleton ? "—" : model.activeDays}
          </p>
          <p className="mt-1 text-2xs text-muted-dim">
            {model.activeDays === 1 ? "active day" : "active days"}
          </p>
        </div>
      </div>

      {showSkeleton ? (
        <div className="mt-5 space-y-2.5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-[150px] w-full rounded-lg" />
        </div>
      ) : showError ? (
        <div
          role="alert"
          className="mt-5 flex items-start justify-between gap-3 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <span className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </span>
          {onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Try again
            </Button>
          )}
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto pb-1" onScroll={() => setHovered(null)}>
          <div className="min-w-[760px]">
            <div
              className="grid gap-x-2"
              style={{ gridTemplateColumns: "1.75rem minmax(0, 1fr)" }}
            >
              <div aria-hidden="true" />

              {/* Month labels */}
              <div
                aria-hidden="true"
                className="mb-1.5 grid gap-[3px]"
                style={{ gridTemplateColumns: WEEK_COLUMNS }}
              >
                {model.weeks.map((week) => (
                  <div key={week.key} className="relative h-3.5 min-w-0">
                    {week.monthLabel && (
                      <span className="absolute left-0 top-0 whitespace-nowrap text-2xs leading-none text-muted-dim">
                        {week.monthLabel}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Weekday gutter */}
              <div
                aria-hidden="true"
                className="grid gap-[3px]"
                style={{ gridTemplateRows: ROW_TRACKS }}
              >
                {WEEKDAY_LABELS.map((label, index) => (
                  <div
                    key={index}
                    className="flex items-center text-2xs leading-none text-muted-dim"
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* Contribution grid — 53 equal columns stretch to the card width */}
              <div
                role="img"
                aria-label={`Activity heatmap showing ${model.activeDays} active days and ${model.totalActivities} total activities over the last year`}
                className="grid gap-[3px]"
                style={{ gridTemplateColumns: WEEK_COLUMNS }}
                onMouseLeave={() => setHovered(null)}
              >
                {model.weeks.map((week) => (
                  <div key={week.key} className="flex min-w-0 flex-col gap-[3px]">
                    {week.days.map((cell) =>
                      cell.isFuture ? null : (
                        <span
                          key={cell.key}
                          aria-hidden="true"
                          onMouseEnter={(event) => {
                            const rect = event.currentTarget.getBoundingClientRect();
                            setHovered({
                              key: cell.key,
                              date: cell.date,
                              count: cell.count,
                              x: rect.left + rect.width / 2,
                              y: rect.top,
                            });
                          }}
                          className={cn(
                            "aspect-square w-full rounded-[3px] transition-colors duration-100 hover:ring-1 hover:ring-inset hover:ring-accent-bright/70",
                            LEVEL_CLASSES[cell.level],
                          )}
                        />
                      ),
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {!showSkeleton && !showError && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-4 text-2xs text-muted-dim">
          <p>
            {model.totalActivities > 0
              ? totalLabel
              : "No activity recorded in the last year yet."}
          </p>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="mr-0.5">Less</span>
            {([0, 1, 2, 3, 4] as HeatmapLevel[]).map((level) => (
              <span
                key={level}
                className={cn("h-2.5 w-2.5 rounded-[2px]", LEVEL_CLASSES[level])}
              />
            ))}
            <span className="ml-0.5">More</span>
          </div>
        </div>
      )}

      {hovered &&
        createPortal(
          <div
            role="tooltip"
            style={{ left: hovered.x, top: hovered.y }}
            className="pointer-events-none fixed z-[70] -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-nowrap rounded-lg border border-border-strong bg-surface-2 px-2.5 py-1.5 text-xs shadow-popover"
          >
            <p className="font-medium text-foreground">{formatDayLabel(hovered.date)}</p>
            <p className="mt-0.5 text-muted">
              {hovered.count === 0
                ? "No activity"
                : `${hovered.count} ${hovered.count === 1 ? "activity" : "activities"}`}
            </p>
          </div>,
          document.body,
        )}
    </section>
  );
}
