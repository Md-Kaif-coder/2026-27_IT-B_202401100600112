"use client";

import React, { useState, KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";

const SUGGESTIONS = [
  "Java",
  "Spring Boot",
  "Python",
  "C++",
  "React",
  "Next.js",
  "Node.js",
  "TypeScript",
  "SQL",
  "DSA",
  "System Design",
  "AWS",
  "Docker",
  "Git",
  "REST APIs",
  "Machine Learning",
];

export function SkillTagInput({
  value,
  onChange,
  placeholder = "Type a skill and press Enter...",
}: {
  value: string;
  onChange: (nextCommaSeparated: string) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const skills = value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const addSkill = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    const exists = skills.some(
      (s) => s.toLowerCase() === cleaned.toLowerCase()
    );
    if (!exists) {
      onChange([...skills, cleaned].join(", "));
    }
    setDraft("");
  };

  const removeSkill = (target: string) => {
    onChange(skills.filter((s) => s !== target).join(", "));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill(draft);
    } else if (e.key === "Backspace" && !draft && skills.length > 0) {
      removeSkill(skills[skills.length - 1]);
    }
  };

  const remainingSuggestions = SUGGESTIONS.filter(
    (sug) => !skills.some((s) => s.toLowerCase() === sug.toLowerCase())
  ).slice(0, 8);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-1.5 min-h-[46px] p-2 rounded-xl border border-slate-300 bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition">
        {skills.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-xs font-medium"
          >
            {skill}
            <button
              type="button"
              onClick={() => removeSkill(skill)}
              className="hover:text-rose-600 transition-colors"
              aria-label={`Remove ${skill}`}
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <div className="flex items-center flex-1 min-w-[160px] gap-1">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={() => {
              if (draft.trim()) addSkill(draft);
            }}
            placeholder={skills.length === 0 ? placeholder : "Add skill..."}
            className="w-full text-sm px-1.5 py-1 outline-none bg-transparent text-slate-800 placeholder:text-slate-400"
          />
          {draft.trim() && (
            <button
              type="button"
              onClick={() => addSkill(draft)}
              className="p-1 rounded-md bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {remainingSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-400 mr-1">
            Quick add:
          </span>
          {remainingSuggestions.map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => addSkill(sug)}
              className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 transition"
            >
              + {sug}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
