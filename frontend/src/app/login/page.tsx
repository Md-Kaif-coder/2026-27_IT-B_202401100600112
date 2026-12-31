"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  ShieldCheck,
  Sparkles,
  BarChart3,
  Loader2,
  User,
  Building2,
  Shield,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { AuthResponse } from "@/lib/types";
import { useAuth, roleHomePath } from "@/components/AuthContext";
import { useToast } from "@/components/ToastProvider";

const DEMO_ACCOUNTS = [
  {
    label: "Student",
    name: "Aarav Sharma (CSE • 8.20)",
    email: "student@kiet.edu",
    password: "pass123",
    icon: User,
    style:
      "border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100/80 text-indigo-900",
    badge: "bg-indigo-600 text-white",
  },
  {
    label: "Recruiter",
    name: "Priya Nair (TCS Campus)",
    email: "recruiter@tcs.com",
    password: "pass123",
    icon: Building2,
    style:
      "border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/80 text-emerald-900",
    badge: "bg-emerald-600 text-white",
  },
  {
    label: "Placement Officer",
    name: "Dr. Rajesh Verma (Admin)",
    email: "admin@kiet.edu",
    password: "pass123",
    icon: Shield,
    style:
      "border-amber-200 bg-amber-50/70 hover:bg-amber-100/80 text-amber-900",
    badge: "bg-amber-600 text-white",
  },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { user, loading, login } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace(roleHomePath(user.role));
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiRequest<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      login(res);
      showToast(`Welcome back, ${res.user.name}!`, "success");
      router.push(roleHomePath(res.user.role));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (demoEmail: string, demoPassword: string, label: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
    showToast(`Filled ${label} demo credentials — click Sign In!`, "info");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      {/* Left Hero Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-indigo-300" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight">PlaceTrack</div>
            <div className="text-xs text-indigo-200/80">
              KIET Training & Placement Cell
            </div>
          </div>
        </div>

        <div className="relative space-y-6 max-w-lg">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-indigo-200">
            <Sparkles className="w-3.5 h-3.5" />
            Campus Placement Season 2026
          </span>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            One unified portal for Students, Recruiters & T&amp;P Officers.
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Built with Spring Boot, JWT Security, H2, and Next.js for seamless
            local campus drive management — featuring real-time CGPA eligibility
            checks and smart skill-match scoring.
          </p>

          <div className="grid gap-3 pt-2">
            {[
              {
                icon: ShieldCheck,
                title: "Automatic Eligibility Engine",
                desc: "Instant green/red status comparing student CGPA against drive cutoffs.",
              },
              {
                icon: Sparkles,
                title: "Smart Skill Match Score",
                desc: "Rule-based percentage overlap highlighting matched & missing skills.",
              },
              {
                icon: BarChart3,
                title: "Live Placement Analytics",
                desc: "Branch-wise placement rates, application pipeline, and top recruiters.",
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm"
                >
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-indigo-300" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {feat.title}
                    </div>
                    <div className="text-xs text-slate-300/90 mt-0.5">
                      {feat.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative text-xs text-slate-400">
          Student Placement Management System • Practical Demo Build
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6 animate-fade-in">
          {/* Mobile Brand */}
          <div className="lg:hidden flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900">
                PlaceTrack
              </div>
              <div className="text-xs text-slate-500">
                KIET Placement Portal
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-soft border border-slate-200/80 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                Sign in to your account
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Use your college or recruiter email, or pick a demo role below.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@kiet.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick-fill demo credentials */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Quick-Fill Demo Accounts
                </span>
                <span className="text-[11px] text-slate-400">
                  Click to auto-fill
                </span>
              </div>

              <div className="grid gap-2">
                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;
                  return (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() =>
                        quickFill(acc.email, acc.password, acc.label)
                      }
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition ${acc.style}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${acc.badge}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">
                            {acc.label} — {acc.name}
                          </div>
                          <div className="text-[11px] opacity-80 truncate">
                            {acc.email} / {acc.password}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold shrink-0 underline underline-offset-2">
                        Fill
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-center text-xs text-slate-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
