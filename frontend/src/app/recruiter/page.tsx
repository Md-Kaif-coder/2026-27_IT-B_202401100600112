"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Users,
  Briefcase,
  PlusCircle,
  Search,
  Loader2,
  CalendarClock,
  Award,
  Star,
  XCircle,
  Trash2,
  Power,
  IndianRupee,
  MapPin,
  Calendar,
  Send,
} from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppShell, NavItem } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { SkillMatchBadge } from "@/components/SkillMatchBadge";
import { SkillTagInput } from "@/components/SkillTagInput";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/ToastProvider";
import {
  apiRequest,
  companyBadgeStyle,
  companyInitials,
  formatDate,
  formatDateTime,
} from "@/lib/api";
import {
  ApplicationRecord,
  ApplicationStatus,
  RecruiterDrive,
} from "@/lib/types";

export default function RecruiterDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["RECRUITER"]}>
      <RecruiterDashboardContent />
    </ProtectedRoute>
  );
}

function RecruiterDashboardContent() {
  const [activeTab, setActiveTab] = useState("applicants");
  const [loading, setLoading] = useState(true);
  const [companyName, setCompanyName] = useState("");
  const [drives, setDrives] = useState<RecruiterDrive[]>([]);
  const [applicants, setApplicants] = useState<ApplicationRecord[]>([]);

  // Applicant filters
  const [driveFilter, setDriveFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Interview modal state
  const [interviewApp, setInterviewApp] = useState<ApplicationRecord | null>(
    null
  );
  const [interviewDate, setInterviewDate] = useState("");
  const [interviewMode, setInterviewMode] = useState("Online (Google Meet)");
  const [interviewNotes, setInterviewNotes] = useState("");

  // Create Drive form
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [packageLpa, setPackageLpa] = useState("");
  const [location, setLocation] = useState("Bangalore / Hybrid");
  const [jobType, setJobType] = useState("Full-Time");
  const [minimumCgpa, setMinimumCgpa] = useState("7.0");
  const [requiredSkills, setRequiredSkills] = useState("Java, Spring Boot, SQL");
  const [deadline, setDeadline] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 21);
    return d.toISOString().split("T")[0];
  });
  const [description, setDescription] = useState("");

  const { showToast } = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [profileRes, drivesRes, appsRes] = await Promise.all([
        apiRequest<{ email: string; companyName: string }>("/recruiter/profile"),
        apiRequest<RecruiterDrive[]>("/recruiter/drives"),
        apiRequest<ApplicationRecord[]>("/recruiter/applicants"),
      ]);
      setCompanyName(profileRes.companyName);
      setCompany((prev) => prev || profileRes.companyName);
      setDrives(drivesRes);
      setApplicants(appsRes);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load recruiter data",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusUpdate = async (
    appId: number,
    status: ApplicationStatus,
    extra?: {
      interviewDate?: string;
      interviewMode?: string;
      recruiterNotes?: string;
    }
  ) => {
    setUpdatingId(appId);
    try {
      await apiRequest<ApplicationRecord>(
        `/recruiter/applications/${appId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status,
            interviewDate: extra?.interviewDate || null,
            interviewMode: extra?.interviewMode || null,
            recruiterNotes: extra?.recruiterNotes || null,
          }),
        }
      );
      showToast(`Application updated to ${status.replace("_", " ")}!`, "success");
      setInterviewApp(null);
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update status",
        "error"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const openInterviewModal = (app: ApplicationRecord) => {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 2);
    defaultDate.setHours(11, 0, 0, 0);
    const pad = (n: number) => String(n).padStart(2, "0");
    const formatted = `${defaultDate.getFullYear()}-${pad(
      defaultDate.getMonth() + 1
    )}-${pad(defaultDate.getDate())}T${pad(defaultDate.getHours())}:${pad(
      defaultDate.getMinutes()
    )}`;

    setInterviewApp(app);
    setInterviewDate(
      app.interviewDate ? app.interviewDate.slice(0, 16) : formatted
    );
    setInterviewMode(app.interviewMode || "Online (Google Meet)");
    setInterviewNotes(app.recruiterNotes || "");
  };

  const submitInterviewSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewApp) return;
    await handleStatusUpdate(interviewApp.id, "INTERVIEW_SCHEDULED", {
      interviewDate:
        interviewDate.length === 16 ? `${interviewDate}:00` : interviewDate,
      interviewMode,
      recruiterNotes: interviewNotes,
    });
  };

  const handleCreateDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await apiRequest<RecruiterDrive>("/recruiter/drives", {
        method: "POST",
        body: JSON.stringify({
          title,
          company: company || companyName,
          packageLpa,
          location,
          jobType,
          minimumCgpa: Number(minimumCgpa),
          requiredSkills,
          deadline,
          description,
        }),
      });
      showToast("Placement drive published successfully!", "success");
      setTitle("");
      setPackageLpa("");
      setDescription("");
      setActiveTab("drives");
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to create drive",
        "error"
      );
    } finally {
      setCreating(false);
    }
  };

  const handleToggleDrive = async (drive: RecruiterDrive) => {
    try {
      await apiRequest<RecruiterDrive>(`/recruiter/drives/${drive.id}/toggle`, {
        method: "PATCH",
      });
      showToast(
        `Drive "${drive.title}" marked as ${drive.active ? "Closed" : "Active"}.`,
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
    if (
      !confirm(
        `Delete "${drive.title}" and all its ${drive.totalApplicants} applications?`
      )
    )
      return;
    try {
      await apiRequest<void>(`/recruiter/drives/${drive.id}`, {
        method: "DELETE",
      });
      showToast("Placement drive deleted.", "success");
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete drive",
        "error"
      );
    }
  };

  const filteredApplicants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applicants.filter((a) => {
      if (driveFilter !== "ALL" && String(a.driveId) !== driveFilter)
        return false;
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.studentName.toLowerCase().includes(q) ||
        a.studentBranch.toLowerCase().includes(q) ||
        a.studentSkills.toLowerCase().includes(q) ||
        a.driveTitle.toLowerCase().includes(q) ||
        a.studentRollNumber.toLowerCase().includes(q)
      );
    });
  }, [applicants, driveFilter, statusFilter, searchQuery]);

  const kpis = useMemo(() => {
    const activeDrives = drives.filter((d) => d.active).length;
    const shortlisted = applicants.filter(
      (a) =>
        a.status === "SHORTLISTED" || a.status === "INTERVIEW_SCHEDULED"
    ).length;
    const offers = applicants.filter((a) => a.status === "OFFERED").length;
    return { activeDrives, totalDrives: drives.length, shortlisted, offers };
  }, [drives, applicants]);

  const navItems: NavItem[] = [
    {
      id: "applicants",
      label: "Applicants",
      icon: Users,
      badge: applicants.length,
    },
    {
      id: "drives",
      label: "My Drives",
      icon: Briefcase,
      badge: drives.length,
    },
    { id: "create", label: "Post New Drive", icon: PlusCircle },
  ];

  const titles: Record<string, { title: string; subtitle: string }> = {
    applicants: {
      title: "Applicants Pipeline",
      subtitle: `Review candidates for ${companyName || "your company"}, filter by status, schedule interviews, and issue offers.`,
    },
    drives: {
      title: "My Placement Drives",
      subtitle: "Manage active drives, monitor applicant counts, or close completed hiring tracks.",
    },
    create: {
      title: "Post New Placement Drive",
      subtitle: "Publish a new campus role with CGPA eligibility cutoff and required skills.",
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
        activeTab !== "create" && (
          <button
            onClick={() => setActiveTab("create")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            Post New Drive
          </button>
        )
      }
    >
      {loading ? (
        <div className="flex items-center justify-center py-24 text-slate-500 gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span className="text-sm font-medium">
            Loading recruiter dashboard...
          </span>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Active Drives"
              value={`${kpis.activeDrives} / ${kpis.totalDrives}`}
              icon={Briefcase}
              color="indigo"
            />
            <StatCard
              label="Total Applicants"
              value={String(applicants.length)}
              icon={Users}
              color="sky"
            />
            <StatCard
              label="Shortlisted / Interviews"
              value={String(kpis.shortlisted)}
              icon={CalendarClock}
              color="amber"
            />
            <StatCard
              label="Offers Extended"
              value={String(kpis.offers)}
              icon={Award}
              color="emerald"
            />
          </div>

          {/* ================= TAB: APPLICANTS ================= */}
          {activeTab === "applicants" && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-4 flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search student name, branch, roll no, or skill..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={driveFilter}
                    onChange={(e) => setDriveFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white text-slate-700 outline-none focus:border-indigo-500"
                  >
                    <option value="ALL">All Drives ({drives.length})</option>
                    {drives.map((d) => (
                      <option key={d.id} value={String(d.id)}>
                        {d.title} ({d.totalApplicants})
                      </option>
                    ))}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white text-slate-700 outline-none focus:border-indigo-500"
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
              </div>

              {filteredApplicants.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
                  <Users className="w-8 h-8 text-slate-300 mx-auto" />
                  <div className="text-sm font-semibold text-slate-700">
                    No applicants match your current filter
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredApplicants.map((app) => (
                    <div
                      key={app.id}
                      className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-11 h-11 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                            {app.studentName
                              .split(" ")
                              .map((p) => p[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold text-slate-900">
                                {app.studentName}
                              </h3>
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                                {app.studentBranch} • {app.graduationYear}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                                {app.studentCgpa.toFixed(2)} CGPA
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {app.studentEmail} • Roll: {app.studentRollNumber}
                            </div>
                            <div className="text-xs font-medium text-indigo-700 mt-1">
                              Applied for: {app.driveTitle} ({app.packageLpa})
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <SkillMatchBadge
                            score={app.skillMatchScore}
                            compact
                          />
                          <StatusBadge status={app.status} />
                        </div>
                      </div>

                      {/* Skills comparison */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {app.studentSkillList.map((skill) => {
                          const isMatch = app.matchedSkills.some(
                            (m) => m.toLowerCase() === skill.toLowerCase()
                          );
                          return (
                            <span
                              key={skill}
                              className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                                isMatch
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-slate-50 text-slate-600 border-slate-200"
                              }`}
                            >
                              {isMatch ? "✓ " : ""}
                              {skill}
                            </span>
                          );
                        })}
                        {app.missingSkills.length > 0 && (
                          <span className="text-[11px] text-rose-600 font-medium ml-1">
                            Missing: {app.missingSkills.join(", ")}
                          </span>
                        )}
                      </div>

                      {app.interviewDate && (
                        <div className="px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200/70 text-xs text-sky-800 flex flex-wrap items-center gap-2">
                          <CalendarClock className="w-3.5 h-3.5 text-sky-600" />
                          <span className="font-semibold">
                            Interview: {formatDateTime(app.interviewDate)}
                          </span>
                          <span>• {app.interviewMode}</span>
                          {app.recruiterNotes && (
                            <span className="text-sky-700">
                              • &ldquo;{app.recruiterNotes}&rdquo;
                            </span>
                          )}
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-[11px] text-slate-400">
                          Applied on {formatDate(app.appliedAt)}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            disabled={
                              updatingId === app.id ||
                              app.status === "SHORTLISTED"
                            }
                            onClick={() =>
                              handleStatusUpdate(app.id, "SHORTLISTED")
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 disabled:opacity-45 transition"
                          >
                            <Star className="w-3.5 h-3.5" />
                            Shortlist
                          </button>

                          <button
                            disabled={updatingId === app.id}
                            onClick={() => openInterviewModal(app)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 disabled:opacity-45 transition"
                          >
                            <CalendarClock className="w-3.5 h-3.5" />
                            Schedule Interview
                          </button>

                          <button
                            disabled={
                              updatingId === app.id || app.status === "OFFERED"
                            }
                            onClick={() =>
                              handleStatusUpdate(app.id, "OFFERED")
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-45 transition"
                          >
                            <Award className="w-3.5 h-3.5" />
                            Send Offer
                          </button>

                          <button
                            disabled={
                              updatingId === app.id || app.status === "REJECTED"
                            }
                            onClick={() =>
                              handleStatusUpdate(app.id, "REJECTED")
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 disabled:opacity-45 transition"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: MY DRIVES ================= */}
          {activeTab === "drives" && (
            <div className="grid md:grid-cols-2 gap-5">
              {drives.map((drive) => (
                <div
                  key={drive.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl border font-bold text-xs flex items-center justify-center shrink-0 ${companyBadgeStyle(
                          drive.company
                        )}`}
                      >
                        {companyInitials(drive.company)}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-500">
                          {drive.company} • {drive.jobType}
                        </div>
                        <h3 className="text-base font-bold text-slate-900">
                          {drive.title}
                        </h3>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        drive.active
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {drive.active ? "Active" : "Closed"}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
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
                    <span className="font-semibold text-indigo-700">
                      Min {drive.minimumCgpa.toFixed(1)} CGPA
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {drive.requiredSkillList.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                    <div>
                      <div className="text-lg font-bold text-slate-900">
                        {drive.totalApplicants}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Applicants
                      </div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-amber-600">
                        {drive.shortlistedCount}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        In Pipeline
                      </div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-emerald-600">
                        {drive.offeredCount}
                      </div>
                      <div className="text-[11px] text-slate-500">Offered</div>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      onClick={() => {
                        setDriveFilter(String(drive.id));
                        setActiveTab("applicants");
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition"
                    >
                      View Applicants →
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleDrive(drive)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                      >
                        <Power className="w-3.5 h-3.5" />
                        {drive.active ? "Close" : "Reopen"}
                      </button>
                      <button
                        onClick={() => handleDeleteDrive(drive)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                        aria-label="Delete drive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ================= TAB: CREATE DRIVE ================= */}
          {activeTab === "create" && (
            <form
              onSubmit={handleCreateDrive}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-5 max-w-3xl"
            >
              <h2 className="text-lg font-bold text-slate-900">
                Drive Details
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Associate Software Engineer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. TCS"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Package *
                  </label>
                  <input
                    type="text"
                    required
                    value={packageLpa}
                    onChange={(e) => setPackageLpa(e.target.value)}
                    placeholder="e.g. 12 LPA"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Minimum CGPA *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    required
                    value={minimumCgpa}
                    onChange={(e) => setMinimumCgpa(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Deadline *
                  </label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Bangalore / Hybrid"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Job Type
                  </label>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Internship">Internship</option>
                    <option value="Intern + PPO">Intern + PPO</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Required Skills * (Students are scored against these)
                </label>
                <SkillTagInput
                  value={requiredSkills}
                  onChange={setRequiredSkills}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Role Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe responsibilities, tech stack, and selection rounds..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("drives")}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold shadow-sm transition"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Publish Placement Drive
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Schedule Interview Modal */}
      <Modal
        open={!!interviewApp}
        onClose={() => setInterviewApp(null)}
        title="Schedule Interview"
        subtitle={
          interviewApp
            ? `${interviewApp.studentName} • ${interviewApp.driveTitle}`
            : ""
        }
      >
        <form onSubmit={submitInterviewSchedule} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Interview Date &amp; Time *
            </label>
            <input
              type="datetime-local"
              required
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Interview Mode *
            </label>
            <select
              value={interviewMode}
              onChange={(e) => setInterviewMode(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="Online (Google Meet)">Online (Google Meet)</option>
              <option value="Online (MS Teams)">Online (MS Teams)</option>
              <option value="On-Campus (T&P Cell)">
                On-Campus (T&amp;P Cell)
              </option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Notes / Meeting Instructions
            </label>
            <textarea
              rows={3}
              value={interviewNotes}
              onChange={(e) => setInterviewNotes(e.target.value)}
              placeholder="e.g. Technical Round 1 — prepare DSA and project deep-dive."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-none"
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInterviewApp(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updatingId !== null}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition"
            >
              {updatingId !== null ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CalendarClock className="w-3.5 h-3.5" />
              )}
              Confirm Interview
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  icon: typeof Users;
  color: "indigo" | "sky" | "amber" | "emerald";
}) {
  const styles = {
    indigo: "bg-indigo-50 text-indigo-600",
    sky: "bg-sky-50 text-sky-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  }[color];
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex items-center justify-between gap-3">
      <div>
        <div className="text-xs font-medium text-slate-500">{label}</div>
        <div className="text-2xl font-bold text-slate-900 mt-1">{value}</div>
      </div>
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center ${styles}`}
      >
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}
