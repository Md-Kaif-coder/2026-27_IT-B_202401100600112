"use client";

import { ApplicationStatus } from "@/lib/types";
import {
  Send,
  Star,
  CalendarClock,
  Award,
  XCircle,
} from "lucide-react";

const STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; classes: string; dot: string; icon: typeof Send }
> = {
  APPLIED: {
    label: "Applied",
    classes: "bg-slate-100 text-slate-700 border-slate-200",
    dot: "bg-slate-500",
    icon: Send,
  },
  SHORTLISTED: {
    label: "Shortlisted",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
    icon: Star,
  },
  INTERVIEW_SCHEDULED: {
    label: "Interview Scheduled",
    classes: "bg-sky-50 text-sky-800 border-sky-200",
    dot: "bg-sky-500",
    icon: CalendarClock,
  },
  OFFERED: {
    label: "Offered",
    classes: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
    icon: Award,
  },
  REJECTED: {
    label: "Rejected",
    classes: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
    icon: XCircle,
  },
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.APPLIED;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {cfg.label}
    </span>
  );
}

export function statusLabel(status: string): string {
  return STATUS_CONFIG[status as ApplicationStatus]?.label || status;
}
