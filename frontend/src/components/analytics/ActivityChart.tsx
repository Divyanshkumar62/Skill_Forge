import { Activity } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cn } from '../../lib/cn';

interface ActivityChartProps {
  data: Record<string, number>;
  className?: string;
}

// Uses the live CSS tokens so equipped themes recolor the chart.
const CHART = {
  accent: 'rgb(var(--accent))',
  accentBright: 'rgb(var(--accent-bright))',
  surface2: 'rgb(var(--surface-2))',
  surface: 'rgb(var(--surface))',
  border: 'rgb(var(--border))',
  borderStrong: 'rgb(var(--border-strong))',
  muted: 'rgb(var(--muted))',
  mutedDim: 'rgb(var(--muted-dim))',
  foreground: 'rgb(var(--foreground))',
};

export default function ActivityChart({ data, className }: ActivityChartProps) {
  const chartData = Object.entries(data).map(([date, count]) => {
    const parsed = new Date(`${date}T00:00:00`);
    return {
      date,
      count,
      day: Number.isNaN(parsed.getTime())
        ? date
        : parsed.toLocaleDateString('en-US', { weekday: 'short' }),
    };
  });

  const total = chartData.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <section
      aria-label="Weekly activity"
      className={cn(
        'sf-card flex h-full w-full min-w-0 flex-col rounded-xl border border-border bg-surface p-5 shadow-card',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-bright"
            aria-hidden="true"
          >
            <Activity className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-base font-semibold leading-tight text-foreground">
              Weekly activity
            </h3>
            <p className="mt-0.5 text-xs text-muted">Habits and tasks, last 7 days</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl font-semibold leading-none tabular-nums text-foreground">
            {total}
          </p>
          <p className="mt-1 text-2xs text-muted-dim">completions</p>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="mt-5 flex flex-1 items-center justify-center rounded-lg border border-dashed border-border-strong py-10 text-center">
          <div>
            <Activity className="mx-auto h-5 w-5 text-muted-dim" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-foreground-secondary">
              No activity yet this week
            </p>
            <p className="mt-1 text-xs text-muted">
              Complete a habit or task to start your graph.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 min-h-[220px] w-full min-w-0 flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid
                stroke={CHART.border}
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fill: CHART.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickMargin={8}
              />
              <YAxis
                allowDecimals={false}
                width={44}
                tick={{ fill: CHART.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ stroke: CHART.borderStrong, strokeDasharray: '3 3' }}
                contentStyle={{
                  backgroundColor: CHART.surface2,
                  border: `1px solid ${CHART.borderStrong}`,
                  borderRadius: 10,
                  boxShadow: '0 12px 32px -8px rgb(0 0 0 / 0.6)',
                  fontSize: 12,
                }}
                labelStyle={{ color: CHART.muted, fontSize: 11, marginBottom: 2 }}
                itemStyle={{ color: CHART.foreground, fontSize: 12 }}
                formatter={(value) => [`${value} activities`, 'Completed']}
                labelFormatter={(label) => `Day: ${label}`}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke={CHART.accentBright}
                strokeWidth={2.5}
                fill={CHART.accent}
                fillOpacity={0.14}
                isAnimationActive={false}
                dot={{ r: 3, fill: CHART.surface, stroke: CHART.accentBright, strokeWidth: 2 }}
                activeDot={{ r: 5, fill: CHART.accentBright, stroke: CHART.surface, strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
