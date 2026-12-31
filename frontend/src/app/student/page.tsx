"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Briefcase,
  FileCheck2,
  UserCircle2,
  Search,
  CheckCircle2,
  XCircle,
  MapPin,
  Calendar,
  IndianRupee,
  Loader2,
  Sparkles,
  Lock,
  Award,
  CalendarClock,
  Save,
  TrendingUp,
  Edit3,
  AlertTriangle,
} from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppShell, NavItem } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { SkillMatchBadge } from "@/components/SkillMatchBadge";
import { SkillTagInput } from "@/components/SkillTagInput";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/components/AuthContext";
import {
  apiRequest,
  companyBadgeStyle,
  companyInitials,
  formatDate,
  formatDateTime,
} from "@/lib/api";
import {
  ApplicationRecord,
  StudentDrive,
  StudentProfile,
} from "@/lib/types";

const BRANCHES = ["CSE", "IT", "AI & DS", "ECE", "EEE", "ME", "Civil"];

const PIPELINE_STEPS = [
  { key: "APPLIED", label: "Applied" },
  { key: "SHORTLISTED", label: "Shortlisted" },
  { key: "INTERVIEW_SCHEDULED", label: "Interview" },
  { key: "OFFERED", label: "Offered" },
];

export default function StudentDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentDashboardContent />
    </ProtectedRoute>
  );
}

function StudentDashboardContent() {
  const [activeTab, setActiveTab] = useState("drives");
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [drives, setDrives] = useState<StudentDrive[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [applyingDriveId, setApplyingDriveId] = useState<number | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [driveFilter, setDriveFilter] = useState<
    "ALL" | "ELIGIBLE" | "HIGH_MATCH" | "APPLIED"
  >("ALL");

  // Profile form state
  const [savingProfile, setSavingProfile] = useState(false);
  const [formName, setFormName] = useState("");
  const [formRoll, setFormRoll] = useState("");
  const [formBranch, setFormBranch] = useState("CSE");
  const [formCgpa, setFormCgpa] = useState("8.0");
  const [formGradYear, setFormGradYear] = useState("2026");
  const [formPhone, setFormPhone] = useState("");
  const [formResume, setFormResume] = useState("");
  const [formSkills, setFormSkills] = useState("");

  const { showToast } = useToast();
  const { refreshUser } = useAuth();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [profRes, drivesRes, appsRes] = await Promise.all([
        apiRequest<StudentProfile>("/student/profile"),
        apiRequest<StudentDrive[]>("/student/drives"),
        apiRequest<ApplicationRecord[]>("/student/applications"),
      ]);
      setProfile(profRes);
      setDrives(drivesRes);
      setApplications(appsRes);

      setFormName(profRes.name);
      setFormRoll(profRes.rollNumber);
      setFormBranch(profRes.branch);
      setFormCgpa(String(profRes.cgpa));
      setFormGradYear(String(profRes.graduationYear));
      setFormPhone(profRes.phone || "");
      setFormResume(profRes.resumeLink || "");
      setFormSkills(profRes.skills || "");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load dashboard data",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleApply = async (drive: StudentDrive) => {
    setApplyingDriveId(drive.id);
    try {
      await apiRequest<ApplicationRecord>("/student/applications", {
        method: "POST",
        body: JSON.stringify({ driveId: drive.id }),
      });
      showToast(`Applied to ${drive.company} — ${drive.title}!`, "success");
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not apply to drive",
        "error"
      );
    } finally {
      setApplyingDriveId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await apiRequest<StudentProfile>("/student/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: formName,
          rollNumber: formRoll,
          branch: formBranch,
          cgpa: Number(formCgpa),
          graduationYear: Number(formGradYear),
          phone: formPhone,
          resumeLink: formResume,
          skills: formSkills,
        }),
      });
      showToast(
        "Profile updated! Eligibility & Skill Match scores refreshed.",
        "success"
      );
      await Promise.all([loadData(), refreshUser()]);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update profile",
        "error"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const filteredDrives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return drives.filter((d) => {
      if (driveFilter === "ELIGIBLE" && !d.eligible) return false;
      if (driveFilter === "HIGH_MATCH" && d.skillMatchScore < 60) return false;
      if (driveFilter === "APPLIED" && !d.alreadyApplied) return false;
      if (!q) return true;
      return (
        d.company.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.requiredSkills.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q)
      );
    });
  }, [drives, searchQuery, driveFilter]);

  const stats = useMemo(() => {
    const eligibleCount = drives.filter((d) => d.eligible).length;
    const activeStages = applications.filter(
      (a) =>
        a.status === "SHORTLISTED" || a.status === "INTERVIEW_SCHEDULED"
    ).length;
    const offersCount = applications.filter(
      (a) => a.status === "OFFERED"
    ).length;
    return {
      eligibleCount,
      totalDrives: drives.length,
      appliedCount: applications.length,
      activeStages,
      offersCount,
    };
  }, [drives, applications]);

  const navItems: NavItem[] = [
    {
      id: "drives",
      label: "Placement Drives",
      icon: Briefcase,
      badge: drives.length,
    },
    {
      id: "applications",
      label: "My Applications",
      icon: FileCheck2,
      badge: applications.length,
    },
    { id: "profile", label: "My Profile", icon: UserCircle2 },
  ];

  const titles: Record<string, { title: string; subtitle: string }> = {
    drives: {
      title: "Placement Drives",
      subtitle:
        "Automatic CGPA eligibility checks and smart skill-match scoring tailored to your profile.",
    },
    applications: {
      title: "My Applications",
      subtitle:
        "Track your progress, interview schedules, and placement offers in real time.",
    },
    profile: {
      title: "My Profile & Skills",
      subtitle:
        "Update your CGPA or skills to instantly recalculate eligibility and match scores.",
    },
  };

  return (
    <AppShell
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      pageTitle={titles[activeTab].title}
      pageSubtitle={titles[activeTab].subtitle}
      headerAction={
        profile && (
          <button
            onClick={() => setActiveTab("profile")}
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 shadow-sm text-xs font-semibold text-slate-700 transition"
          >
            <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold">
              {profile.cgpa.toFixed(2)} CGPA
            </span>
            <span className="hidden sm:inline text-slate-500">
              {profile.branch} • {profile.skillList.length} skills
            </span>
            <Edit3 className="w-3.5 h-3.5 text-slate-400" />
          </button>
        )
      }
    >
      {loading ? (
        <div className="flex items-center justify-center py-24 text-slate-500 gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span className="text-sm font-medium">
            Loading your placement dashboard...
          </span>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="Eligible Drives"
              value={`${stats.eligibleCount} / ${stats.totalDrives}`}
              sub="Based on your CGPA"
              icon={CheckCircle2}
              color="emerald"
            />
            <KpiCard
              label="Applications Sent"
              value={String(stats.appliedCount)}
              sub="Active campus tracks"
              icon={FileCheck2}
              color="indigo"
            />
            <KpiCard
              label="Shortlisted / Interviews"
              value={String(stats.activeStages)}
              sub="Moving forward"
              icon={TrendingUp}
              color="sky"
            />
            <KpiCard
              label="Offers Received"
              value={String(stats.offersCount)}
              sub={stats.offersCount > 0 ? "Congratulations!" : "Keep applying"}
              icon={Award}
              color="amber"
            />
          </div>

          {/* ================= TAB: DRIVES ================= */}
          {activeTab === "drives" && (
            <div className="space-y-5">
              {/* Filter bar */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search company, role, or skill (e.g. Java, AWS)..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: "ALL", label: `All (${drives.length})` },
                    {
                      id: "ELIGIBLE",
                      label: `Eligible (${stats.eligibleCount})`,
                    },
                    {
                      id: "HIGH_MATCH",
                      label: "60%+ Match",
                    },
                    {
                      id: "APPLIED",
                      label: `Applied (${stats.appliedCount})`,
                    },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() =>
                        setDriveFilter(
                          f.id as "ALL" | "ELIGIBLE" | "HIGH_MATCH" | "APPLIED"
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                        driveFilter === f.id
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredDrives.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
                  <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
                  <div className="text-sm font-semibold text-slate-700">
                    No matching placement drives found
                  </div>
                  <p className="text-xs text-slate-500">
                    Try clearing your search or changing the filter above.
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-5">
                  {filteredDrives.map((drive) => (
                    <div
                      key={drive.id}
                      className={`bg-white rounded-2xl border shadow-soft p-5 flex flex-col gap-4 transition hover:shadow-md ${
                        drive.eligible
                          ? "border-slate-200/80"
                          : "border-rose-200/70 bg-rose-50/15"
                      }`}
                    >
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div
                            className={`w-12 h-12 rounded-xl border font-bold text-sm flex items-center justify-center shrink-0 ${companyBadgeStyle(
                              drive.company
                            )}`}
                          >
                            {companyInitials(drive.company)}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-500">
                              {drive.company} • {drive.jobType}
                            </div>
                            <h3 className="text-base font-bold text-slate-900 leading-snug">
                              {drive.title}
                            </h3>
                          </div>
                        </div>

                        {/* Eligibility Badge */}
                        {drive.eligible ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Eligible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                            <XCircle className="w-3.5 h-3.5" />
                            Not Eligible
                          </span>
                        )}
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {drive.description}
                      </p>

                      {/* Metadata Strip */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                          <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                          {drive.packageLpa}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {drive.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Due {formatDate(drive.deadline)}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            drive.eligible
                              ? "text-emerald-700"
                              : "text-rose-600"
                          }`}
                        >
                          Min {drive.minimumCgpa.toFixed(1)} CGPA
                        </span>
                      </div>

                      {/* Smart Skill Match Panel */}
                      <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-2.5">
                        <SkillMatchBadge score={drive.skillMatchScore} />

                        {drive.matchedSkills.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-emerald-700">
                              Matched:
                            </span>
                            {drive.matchedSkills.map((s) => (
                              <span
                                key={s}
                                className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-100/70 text-emerald-800"
                              >
                                ✓ {s}
                              </span>
                            ))}
                          </div>
                        )}

                        {drive.missingSkills.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-rose-700">
                              Missing:
                            </span>
                            {drive.missingSkills.map((s) => (
                              <span
                                key={s}
                                className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-rose-100/70 text-rose-700"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Footer CTA */}
                      <div className="mt-auto pt-1 flex items-center justify-between gap-3">
                        <span className="text-[11px] text-slate-500">
                          {drive.eligible
                            ? `${drive.totalApplicants} student${
                                drive.totalApplicants === 1 ? "" : "s"
                              } applied`
                            : drive.eligibilityReason}
                        </span>

                        {drive.alreadyApplied && drive.applicationStatus ? (
                          <StatusBadge status={drive.applicationStatus} />
                        ) : !drive.eligible ? (
                          <button
                            disabled
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            Not Eligible
                          </button>
                        ) : drive.deadlinePassed ? (
                          <button
                            disabled
                            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-400 cursor-not-allowed"
                          >
                            Deadline Passed
                          </button>
                        ) : (
                          <button
                            onClick={() => handleApply(drive)}
                            disabled={applyingDriveId === drive.id}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white shadow-sm transition"
                          >
                            {applyingDriveId === drive.id ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                Applying...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5" />
                                Apply Now
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: MY APPLICATIONS ================= */}
          {activeTab === "applications" && (
            <div className="space-y-4">
              {applications.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                  <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto" />
                  <div className="text-sm font-semibold text-slate-700">
                    You haven&apos;t applied to any drives yet
                  </div>
                  <button
                    onClick={() => setActiveTab("drives")}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition"
                  >
                    Browse Placement Drives
                  </button>
                </div>
              ) : (
                applications.map((app) => {
                  const stageIdx = PIPELINE_STEPS.findIndex(
                    (s) => s.key === app.status
                  );
                  const rejected = app.status === "REJECTED";

                  return (
                    <div
                      key={app.id}
                      className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <div
                            className={`w-11 h-11 rounded-xl border font-bold text-xs flex items-center justify-center shrink-0 ${companyBadgeStyle(
                              app.company
                            )}`}
                          >
                            {companyInitials(app.company)}
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-slate-500">
                              {app.company} • {app.packageLpa} • {app.location}
                            </div>
                            <h3 className="text-base font-bold text-slate-900">
                              {app.driveTitle}
                            </h3>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              Applied {formatDate(app.appliedAt)}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <SkillMatchBadge
                            score={app.skillMatchScore}
                            compact
                          />
                          <StatusBadge status={app.status} />
                        </div>
                      </div>

                      {/* Visual Status Stepper */}
                      {!rejected ? (
                        <div className="grid grid-cols-4 gap-2 pt-1">
                          {PIPELINE_STEPS.map((step, i) => {
                            const done = i <= stageIdx;
                            return (
                              <div key={step.key} className="space-y-1.5">
                                <div
                                  className={`h-1.5 rounded-full transition-colors ${
                                    done
                                      ? app.status === "OFFERED"
                                        ? "bg-emerald-500"
                                        : "bg-indigo-600"
                                      : "bg-slate-200"
                                  }`}
                                />
                                <div
                                  className={`text-[11px] font-semibold ${
                                    done ? "text-slate-900" : "text-slate-400"
                                  }`}
                                >
                                  {step.label}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>
                            Application was not selected to advance further. Keep
                            building your skills and applying to other drives!
                          </span>
                        </div>
                      )}

                      {/* Interview schedule box */}
                      {app.interviewDate && (
                        <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200/80 flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <CalendarClock className="w-4 h-4 text-sky-600 mt-0.5 shrink-0" />
                            <div>
                              <div className="text-xs font-bold text-sky-900">
                                Interview Schedule:{" "}
                                {formatDateTime(app.interviewDate)}
                              </div>
                              <div className="text-xs text-sky-700 mt-0.5">
                                Mode: {app.interviewMode || "Online"}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {app.recruiterNotes && (
                        <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200/70 rounded-xl px-3.5 py-2.5">
                          <span className="font-semibold text-slate-800">
                            Recruiter Note:{" "}
                          </span>
                          {app.recruiterNotes}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ================= TAB: MY PROFILE ================= */}
          {activeTab === "profile" && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-6 max-w-3xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Academic &amp; Skills Profile
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tip for demo: try changing CGPA above{" "}
                    <span className="font-semibold text-indigo-600">8.5</span>{" "}
                    to unlock the Google drive immediately!
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                  {profile?.email}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    value={formRoll}
                    onChange={(e) => setFormRoll(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Branch *
                  </label>
                  <select
                    value={formBranch}
                    onChange={(e) => setFormBranch(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    CGPA (0.0 – 10.0) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    value={formCgpa}
                    onChange={(e) => setFormCgpa(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-indigo-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Graduation Year *
                  </label>
                  <input
                    type="number"
                    min="2020"
                    max="2035"
                    required
                    value={formGradYear}
                    onChange={(e) => setFormGradYear(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+91-98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Resume / Portfolio Link
                  </label>
                  <input
                    type="url"
                    value={formResume}
                    onChange={(e) => setFormResume(e.target.value)}
                    placeholder="https://github.com/your-profile"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Technical Skills * (Used by Smart Skill Match Engine)
                </label>
                <SkillTagInput value={formSkills} onChange={setFormSkills} />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("drives")}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
                >
                  Back to Drives
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold shadow-sm transition"
                >
                  {savingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save &amp; Recalculate Matches
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </AppShell>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  icon: typeof CheckCircle2;
  color: "emerald" | "indigo" | "sky" | "amber";
}) {
  const styles = {
    emerald: "bg-emerald-50 text-emerald-600",
    indigo: "bg-indigo-50 text-indigo-600",
    sky: "bg-sky-50 text-sky-600",
    amber: "bg-amber-50 text-amber-600",
  }[color];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex items-start justify-between gap-3">
      <div>
        <div className="text-xs font-medium text-slate-500">{label}</div>
        <div className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">
          {value}
        </div>
        <div className="text-[11px] text-slate-400 mt-1">{sub}</div>
      </div>
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${styles}`}
      >
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}
