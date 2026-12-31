"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  LayoutDashboard,
  GraduationCap,
  Building2,
  Briefcase,
  FileText,
  Award,
  TrendingUp,
  Search,
  Loader2,
  Power,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppShell, NavItem } from "@/components/AppShell";
import { StatusBadge, statusLabel } from "@/components/StatusBadge";
import { SkillMatchBadge } from "@/components/SkillMatchBadge";
import { useToast } from "@/components/ToastProvider";
import {
  apiRequest,
  companyBadgeStyle,
  companyInitials,
  formatDate,
} from "@/lib/api";
import {
  AdminOverview,
  AdminRecruiterRow,
  AdminStudentRow,
  ApplicationRecord,
  RecruiterDrive,
} from "@/lib/types";

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}

const STATUS_BAR_COLOR: Record<string, string> = {
  APPLIED: "bg-slate-400",
  SHORTLISTED: "bg-amber-500",
  INTERVIEW_SCHEDULED: "bg-sky-500",
  OFFERED: "bg-emerald-500",
  REJECTED: "bg-rose-500",
};

function AdminDashboardContent() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [students, setStudents] = useState<AdminStudentRow[]>([]);
  const [recruiters, setRecruiters] = useState<AdminRecruiterRow[]>([]);
  const [drives, setDrives] = useState<RecruiterDrive[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);

  // Filters
  const [studentSearch, setStudentSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [placedFilter, setPlacedFilter] = useState("ALL");
  const [appStatusFilter, setAppStatusFilter] = useState("ALL");

  const { showToast } = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, st, rc, dr, ap] = await Promise.all([
        apiRequest<AdminOverview>("/admin/overview"),
        apiRequest<AdminStudentRow[]>("/admin/students"),
        apiRequest<AdminRecruiterRow[]>("/admin/recruiters"),
        apiRequest<RecruiterDrive[]>("/admin/drives"),
        apiRequest<ApplicationRecord[]>("/admin/applications"),
      ]);
      setOverview(ov);
      setStudents(st);
      setRecruiters(rc);
      setDrives(dr);
      setApplications(ap);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load admin analytics",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleDrive = async (drive: RecruiterDrive) => {
    try {
      await apiRequest<RecruiterDrive>(`/admin/drives/${drive.id}/toggle`, {
        method: "PATCH",
      });
      showToast(
        `${drive.company} — ${drive.title} marked ${drive.active ? "Closed" : "Active"}.`,
        "info"
      );
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to toggle drive",
        "error"
      );
    }
  };

  const handleDeleteDrive = async (drive: RecruiterDrive) => {
    if (!confirm(`Delete "${drive.company} — ${drive.title}" permanently?`))
      return;
    try {
      await apiRequest<void>(`/admin/drives/${drive.id}`, {
        method: "DELETE",
      });
      showToast("Placement drive removed.", "success");
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete drive",
        "error"
      );
    }
  };

  const branches = useMemo(
    () => Array.from(new Set(students.map((s) => s.branch))).sort(),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (branchFilter !== "ALL" && s.branch !== branchFilter) return false;
      if (placedFilter === "PLACED" && !s.placed) return false;
      if (placedFilter === "UNPLACED" && s.placed) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.skills.toLowerCase().includes(q)
      );
    });
  }, [students, studentSearch, branchFilter, placedFilter]);

  const filteredApplications = useMemo(
    () =>
      applications.filter(
        (a) => appStatusFilter === "ALL" || a.status === appStatusFilter
      ),
    [applications, appStatusFilter]
  );

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "students",
      label: "Students",
      icon: GraduationCap,
      badge: students.length,
    },
    {
      id: "recruiters",
      label: "Recruiters",
      icon: Building2,
      badge: recruiters.length,
    },
    {
      id: "drives",
      label: "Placement Drives",
      icon: Briefcase,
      badge: drives.length,
    },
    {
      id: "applications",
      label: "Applications",
      icon: FileText,
      badge: applications.length,
    },
  ];

  const titles: Record<string, { title: string; subtitle: string }> = {
    overview: {
      title: "Placement Overview & Analytics",
      subtitle:
        "Real-time campus placement KPIs, branch-wise performance, and hiring pipeline summary.",
    },
    students: {
      title: "Students Directory",
      subtitle: "Track CGPA, skills, applications, and offer status across all branches.",
    },
    recruiters: {
      title: "Partner Recruiters",
      subtitle: "View registered recruiting partners and their campus hiring outcomes.",
    },
    drives: {
      title: "All Placement Drives",
      subtitle: "Monitor, toggle, or remove drives published across the portal.",
    },
    applications: {
      title: "Applications Log",
      subtitle: "Complete campus-wide audit view of student applications and statuses.",
    },
  };

  const maxStatusCount = Math.max(
    1,
    ...(overview?.statusStats.map((s) => s.count) || [1])
  );

  return (
    <AppShell
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      pageTitle={titles[activeTab].title}
      pageSubtitle={titles[activeTab].subtitle}
      headerAction={
        overview && (
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 shadow-sm text-xs">
            <span className="text-slate-500">Highest Package:</span>
            <span className="font-bold text-emerald-700">
              {overview.highestPackageLpa}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">Avg Offered:</span>
            <span className="font-bold text-indigo-700">
              {overview.averageOfferedPackageLpa}
            </span>
          </div>
        )
      }
    >
      {loading || !overview ? (
        <div className="flex items-center justify-center py-24 text-slate-500 gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span className="text-sm font-medium">
            Loading placement analytics...
          </span>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* KPI Cards (Always visible on Overview, compact across tabs) */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <AdminKpi
              label="Total Students"
              value={String(overview.totalStudents)}
              sub={`${overview.placedStudents} placed`}
              icon={GraduationCap}
              color="indigo"
            />
            <AdminKpi
              label="Total Drives"
              value={String(overview.totalDrives)}
              sub={`${overview.activeDrives} active`}
              icon={Briefcase}
              color="violet"
            />
            <AdminKpi
              label="Applications"
              value={String(overview.totalApplications)}
              sub={`${overview.totalRecruiters} recruiters`}
              icon={FileText}
              color="sky"
            />
            <AdminKpi
              label="Offers Made"
              value={String(overview.offersMade)}
              sub={`Highest: ${overview.highestPackageLpa}`}
              icon={Award}
              color="emerald"
            />
            <AdminKpi
              label="Placement %"
              value={`${overview.placementPercentage}%`}
              sub={`Avg: ${overview.averageOfferedPackageLpa}`}
              icon={TrendingUp}
              color="amber"
            />
          </div>

          {/* ================= TAB: OVERVIEW ================= */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Branch-wise placement chart */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Branch-wise Placement Stats
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Percentage of students with at least one offer
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {overview.branchStats.map((b) => (
                      <div key={b.branch} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 w-16">
                              {b.branch}
                            </span>
                            <span className="text-slate-500">
                              {b.placedStudents} / {b.totalStudents} placed •
                              Avg CGPA {b.averageCgpa.toFixed(2)}
                            </span>
                          </div>
                          <span className="font-bold text-indigo-700">
                            {b.placementRate}%
                          </span>
                        </div>
                        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-700"
                            style={{
                              width: `${Math.max(
                                b.placedStudents > 0 ? 6 : 0,
                                Math.min(100, b.placementRate)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status-wise pipeline chart */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 space-y-5">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Application Status Pipeline
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Distribution of all {overview.totalApplications}{" "}
                      applications by stage
                    </p>
                  </div>
                  <div className="space-y-4">
                    {overview.statusStats.map((s) => {
                      const widthPct = (s.count / maxStatusCount) * 100;
                      const barColor =
                        STATUS_BAR_COLOR[s.status] || "bg-indigo-500";
                      return (
                        <div key={s.status} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-700">
                              {statusLabel(s.status)}
                            </span>
                            <span className="font-bold text-slate-900">
                              {s.count}
                            </span>
                          </div>
                          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                              style={{
                                width: `${
                                  s.count > 0 ? Math.max(6, widthPct) : 0
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Top Drives Table */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Top Placement Drives
                    </h2>
                    <p className="text-xs text-slate-500">
                      Sorted by student applicant volume
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("drives")}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Manage all →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-3 text-left">Company / Role</th>
                        <th className="px-6 py-3 text-left">Package</th>
                        <th className="px-6 py-3 text-right">Applicants</th>
                        <th className="px-6 py-3 text-right">Offers</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {overview.topDrives.map((d) => (
                        <tr key={d.driveId} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-9 h-9 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${companyBadgeStyle(
                                  d.company
                                )}`}
                              >
                                {companyInitials(d.company)}
                              </span>
                              <div>
                                <div className="font-semibold text-slate-900">
                                  {d.title}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {d.company}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-3.5 font-semibold text-emerald-700">
                            {d.packageLpa}
                          </td>
                          <td className="px-6 py-3.5 text-right font-semibold text-slate-800">
                            {d.applicants}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                              {d.offers}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: STUDENTS ================= */}
          {activeTab === "students" && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search name, roll no, email, or skill..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={branchFilter}
                    onChange={(e) => setBranchFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                  >
                    <option value="ALL">All Branches</option>
                    {branches.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <select
                    value={placedFilter}
                    onChange={(e) => setPlacedFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                  >
                    <option value="ALL">All Status</option>
                    <option value="PLACED">Placed Only</option>
                    <option value="UNPLACED">Not Placed</option>
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3 text-left">Student</th>
                      <th className="px-5 py-3 text-left">Branch</th>
                      <th className="px-5 py-3 text-center">CGPA</th>
                      <th className="px-5 py-3 text-left">Key Skills</th>
                      <th className="px-5 py-3 text-center">Apps</th>
                      <th className="px-5 py-3 text-left">Placement Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-900">
                            {s.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {s.email} • {s.rollNumber}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                            {s.branch}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center font-bold text-indigo-700">
                          {s.cgpa.toFixed(2)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {s.skillList.slice(0, 4).map((sk) => (
                              <span
                                key={sk}
                                className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]"
                              >
                                {sk}
                              </span>
                            ))}
                            {s.skillList.length > 4 && (
                              <span className="text-[11px] text-slate-400">
                                +{s.skillList.length - 4}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center font-semibold text-slate-700">
                          {s.applicationsCount}
                        </td>
                        <td className="px-5 py-3.5">
                          {s.placed ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {s.placedCompany} ({s.placedPackage})
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                              Seeking Offer
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB: RECRUITERS ================= */}
          {activeTab === "recruiters" && (
            <div className="grid md:grid-cols-2 gap-5">
              {recruiters.map((r) => (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-12 h-12 rounded-xl border font-bold text-sm flex items-center justify-center shrink-0 ${companyBadgeStyle(
                          r.companyName
                        )}`}
                      >
                        {companyInitials(r.companyName)}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {r.companyName}
                        </h3>
                        <div className="text-xs font-medium text-slate-700">
                          {r.name} • {r.designation}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {r.email}
                          {r.phone ? ` • ${r.phone}` : ""}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                    <div>
                      <div className="text-lg font-bold text-slate-900">
                        {r.drivesPosted}
                      </div>
                      <div className="text-[11px] text-slate-500">Drives</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-indigo-600">
                        {r.totalApplicants}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Applicants
                      </div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-emerald-600">
                        {r.offersMade}
                      </div>
                      <div className="text-[11px] text-slate-500">Offers</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ================= TAB: DRIVES ================= */}
          {activeTab === "drives" && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3 text-left">Company / Drive</th>
                      <th className="px-5 py-3 text-left">Package</th>
                      <th className="px-5 py-3 text-center">Min CGPA</th>
                      <th className="px-5 py-3 text-left">Deadline</th>
                      <th className="px-5 py-3 text-center">Apps / Offers</th>
                      <th className="px-5 py-3 text-center">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {drives.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-9 h-9 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${companyBadgeStyle(
                                d.company
                              )}`}
                            >
                              {companyInitials(d.company)}
                            </span>
                            <div>
                              <div className="font-semibold text-slate-900">
                                {d.title}
                              </div>
                              <div className="text-xs text-slate-500">
                                {d.company} • {d.location}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-emerald-700">
                          {d.packageLpa}
                        </td>
                        <td className="px-5 py-3.5 text-center font-semibold text-slate-800">
                          {d.minimumCgpa.toFixed(1)}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {formatDate(d.deadline)}
                        </td>
                        <td className="px-5 py-3.5 text-center text-xs font-semibold">
                          {d.totalApplicants} /{" "}
                          <span className="text-emerald-600">
                            {d.offeredCount}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                              d.active
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {d.active ? "Active" : "Closed"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleToggleDrive(d)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                            >
                              <Power className="w-3.5 h-3.5" />
                              {d.active ? "Close" : "Open"}
                            </button>
                            <button
                              onClick={() => handleDeleteDrive(d)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                              aria-label="Delete drive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB: APPLICATIONS ================= */}
          {activeTab === "applications" && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-semibold text-slate-500">
                  Showing {filteredApplications.length} of {applications.length}{" "}
                  applications
                </div>
                <select
                  value={appStatusFilter}
                  onChange={(e) => setAppStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="APPLIED">Applied</option>
                  <option value="SHORTLISTED">Shortlisted</option>
                  <option value="INTERVIEW_SCHEDULED">
                    Interview Scheduled
                  </option>
                  <option value="OFFERED">Offered</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3 text-left">Student</th>
                      <th className="px-5 py-3 text-left">Company / Drive</th>
                      <th className="px-5 py-3 text-center">Skill Match</th>
                      <th className="px-5 py-3 text-left">Status</th>
                      <th className="px-5 py-3 text-left">Applied On</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredApplications.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-900">
                            {a.studentName}
                          </div>
                          <div className="text-xs text-slate-500">
                            {a.studentBranch} • {a.studentCgpa.toFixed(2)} CGPA
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-slate-900">
                            {a.driveTitle}
                          </div>
                          <div className="text-xs text-slate-500">
                            {a.company} • {a.packageLpa}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <SkillMatchBadge score={a.skillMatchScore} compact />
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={a.status} />
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">
                          {formatDate(a.appliedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}

function AdminKpi({
  label,
  value,
  sub,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  icon: typeof Award;
  color: "indigo" | "violet" | "sky" | "emerald" | "amber";
}) {
  const styles = {
    indigo: "bg-indigo-50 text-indigo-600",
    violet: "bg-violet-50 text-violet-600",
    sky: "bg-sky-50 text-sky-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  }[color];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-4 sm:p-5 flex items-start justify-between gap-2">
      <div>
        <div className="text-xs font-medium text-slate-500">{label}</div>
        <div className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">
          {value}
        </div>
        <div className="text-[11px] text-slate-400 mt-1">{sub}</div>
      </div>
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${styles}`}
      >
        <Icon className="w-4 h-4" />
      </div>
    </div>
  );
}
