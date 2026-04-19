"use client";

import { Clock, CalendarClock, LayoutGrid } from "lucide-react";
import { ReleaseWindow } from "@/types";

interface Props {
  value: ReleaseWindow;
  onChange: (v: ReleaseWindow) => void;
  counts: { recent: number; upcoming: number; all: number };
}

const OPTIONS = [
  { label: "All",      value: "all"      as ReleaseWindow, Icon: LayoutGrid,   activeColor: "#818cf8" },
  { label: "Released", value: "recent"   as ReleaseWindow, Icon: Clock,        activeColor: "#34d399" },
  { label: "Upcoming", value: "upcoming" as ReleaseWindow, Icon: CalendarClock, activeColor: "#22d3ee" },
];

export default function ReleaseFilter({ value, onChange, counts }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map(({ label, value: v, Icon, activeColor }) => {
        const active = value === v;
        return (
          <button key={v} onClick={() => onChange(v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={active
              ? { background: `${activeColor}20`, border: `1px solid ${activeColor}60`, color: activeColor }
              : { background: "var(--surface)", border: "1px solid var(--border)", color: "var(--muted)" }}>
            <Icon size={14} />
            {label}
            <span className="px-1.5 py-0.5 rounded-full text-xs font-bold"
              style={{ background: active ? `${activeColor}25` : "rgba(255,255,255,0.06)", color: active ? activeColor : "var(--dim)" }}>
              {counts[v]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
