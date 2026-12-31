"use client";

import { Sparkles } from "lucide-react";

export function SkillMatchBadge({
  score,
  compact = false,
}: {
  score: number;
  compact?: boolean;
}) {
  const palette =
    score >= 70
      ? {
          pill: "bg-emerald-50 text-emerald-800 border-emerald-200",
          bar: "bg-emerald-500",
          label: "Strong Match",
        }
      : score >= 40
      ? {
          pill: "bg-amber-50 text-amber-800 border-amber-200",
          bar: "bg-amber-500",
          label: "Moderate Match",
        }
      : {
          pill: "bg-rose-50 text-rose-700 border-rose-200",
          bar: "bg-rose-500",
          label: "Low Match",
        };

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${palette.pill}`}
      >
        <Sparkles className="w-3 h-3" />
        {score}% Match
      </span>
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${palette.pill}`}
        >
          <Sparkles className="w-3 h-3" />
          {score}% Skill Match
        </span>
        <span className="text-[11px] font-medium text-slate-500">
          {palette.label}
        </span>
      </div>
      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${palette.bar}`}
          style={{ width: `${Math.max(4, Math.min(100, score))}%` }}
        />
      </div>
    </div>
  );
}
