"use client";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";

type Row = { status: string; label: string; count: number };

function StatusTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  const row = payload?.[0]?.payload as Row | undefined;
  if (!active || !row) return null;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <strong className="tabular-nums">{row.count}</strong> <span className="text-muted-foreground">{row.label.toLowerCase()} orders</span>
    </div>
  );
}

/** One series (orders per status): a single hue, categories named on the axis, counts labelled. */
export default function StatusChart({ data }: { data: Row[] }) {
  return (
    <div className="h-64 w-full sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 4, left: -16, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} interval={0} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
          <Tooltip content={(props) => <StatusTooltip {...props} />} cursor={{ fill: "var(--muted)", opacity: 0.6 }} />
          <Bar dataKey="count" fill="var(--viz-bar)" radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false}>
            <LabelList dataKey="count" position="top" className="fill-foreground text-[11px] font-medium tabular-nums" />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
