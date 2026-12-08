"use client";

import React, { useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { EditableFieldKey, SavedSubject, StudentFormData, TemplateId } from "@/types";
import { TemplateSelector } from "./TemplateSelector";
import { RotateCcw, Check, ChevronDown, BookmarkPlus, X } from "lucide-react";

const PILL_TRANSITION = {
  duration: 0.18,
  ease: [0.23, 1, 0.32, 1] as [number, number, number, number],
};

interface StudentFormProps {
  data: StudentFormData;
  onChange: (newData: StudentFormData) => void;
  onSaveToLocalStorage: () => void;
  onReset: () => void;
  isSaved: boolean;
  onFieldFocus?: (field: EditableFieldKey | null) => void;
  savedSubjects?: SavedSubject[];
  onSaveSubject?: () => boolean;
  onDeleteSavedSubject?: (id: string) => void;
}

const COURSES = ["B.TECH", "DIPLOMA", "B.PHARM", "B.ARCH", "MCA"];
const STREAMS = [
  { short: "CSE", full: "COMPUTER SCIENCE & ENGINEERING" },
  { short: "AIML", full: "CSE (AI & MACHINE LEARNING)" },
  { short: "ECE", full: "ELECTRONICS & COMMUNICATION" },
  { short: "ME", full: "MECHANICAL ENGINEERING" },
  { short: "CIVIL", full: "CIVIL ENGINEERING" },
];

const SEMESTERS = [
  { label: "1st", sem: "1ST SEMESTER", year: "1ST YEAR" },
  { label: "2nd", sem: "2ND SEMESTER", year: "1ST YEAR" },
  { label: "3rd", sem: "3RD SEMESTER", year: "2ND YEAR" },
  { label: "4th", sem: "4TH SEMESTER", year: "2ND YEAR" },
  { label: "5th", sem: "5TH SEMESTER", year: "3RD YEAR" },
  { label: "6th", sem: "6TH SEMESTER", year: "3RD YEAR" },
  { label: "7th", sem: "7TH SEMESTER", year: "4TH YEAR" },
  { label: "8th", sem: "8TH SEMESTER", year: "4TH YEAR" },
];

const SUBJECT_PRESETS = [
  { name: "DSA", code: "PCC-CS301", title: "DATA STRUCTURES & ALGORITHMS", sem: "3RD SEMESTER", year: "2ND YEAR" },
  { name: "OS", code: "PCC-CS402", title: "OPERATING SYSTEMS", sem: "4TH SEMESTER", year: "2ND YEAR" },
  { name: "DBMS", code: "PCC-CS501", title: "DATABASE MANAGEMENT SYSTEMS", sem: "5TH SEMESTER", year: "3RD YEAR" },
  { name: "Networks", code: "PCC-CS601", title: "COMPUTER NETWORKS", sem: "6TH SEMESTER", year: "3RD YEAR" },
  { name: "Basic EE", code: "ES-EE101", title: "BASIC ELECTRICAL ENGINEERING", sem: "1ST SEMESTER", year: "1ST YEAR" },
];

export const StudentForm: React.FC<StudentFormProps> = ({
  data,
  onChange,
  onSaveToLocalStorage,
  onReset,
  isSaved,
  onFieldFocus,
  savedSubjects = [],
  onSaveSubject,
  onDeleteSavedSubject,
}) => {
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [subjectJustSaved, setSubjectJustSaved] = useState(false);

  const handleFieldChange = <K extends keyof StudentFormData>(
    field: K,
    value: StudentFormData[K]
  ) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  const handleSemesterSelect = (sem: string, year: string) => {
    onChange({
      ...data,
      semester: sem,
      year: year,
    });
  };

  const applySubjectQuickPreset = (preset: (typeof SUBJECT_PRESETS)[0]) => {
    onChange({
      ...data,
      paperName: preset.title,
      paperCode: preset.code,
      semester: preset.sem,
      year: preset.year,
    });
  };

  const quickAddCustomField = (label: string, defaultValue: string = "") => {
    const existingIndex = data.customFields.findIndex(
      (f) => f.label.toUpperCase() === label.toUpperCase()
    );

    if (existingIndex >= 0) {
      const updated = [...data.customFields];
      updated[existingIndex] = {
        ...updated[existingIndex],
        enabled: true,
        value: updated[existingIndex].value || defaultValue,
      };
      handleFieldChange("customFields", updated);
    } else {
      const newField = {
        id: `cf-${Date.now()}`,
        label: label.toUpperCase(),
        value: defaultValue,
        enabled: true,
      };
      handleFieldChange("customFields", [...data.customFields, newField]);
    }
  };

  const updateCustomField = (id: string, field: "label" | "value", val: string) => {
    const updated = data.customFields.map((f) =>
      f.id === id ? { ...f, [field]: val } : f
    );
    handleFieldChange("customFields", updated);
  };

  const removeCustomField = (id: string) => {
    const updated = data.customFields.filter((f) => f.id !== id);
    handleFieldChange("customFields", updated);
  };

  const currentSemPill = SEMESTERS.find(
    (s) =>
      s.sem.toLowerCase() === (data.semester || "").toLowerCase() ||
      s.label.toLowerCase() === (data.semester || "").toLowerCase()
  );

  return (
    <div className="space-y-4">
      {/* 1. Choose Cover Layout */}
      <section
        id="templates-section"
        className="nb-card p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.5 rounded-md bg-[#FACC15] border border-[#111827] text-[#111827] font-mono text-[10px] font-black">
            01
          </span>
          <h2 className="text-xs font-extrabold text-[#111827]">Choose Layout</h2>
        </div>
        <TemplateSelector
          selectedId={data.templateId || "classic"}
          onSelect={(id: TemplateId) => handleFieldChange("templateId", id)}
        />
      </section>

      {/* 2. Student Details */}
      <section className="nb-card p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded-md bg-[#FACC15] border border-[#111827] text-[#111827] font-mono text-[10px] font-black">
              02
            </span>
            <h2 className="text-xs font-extrabold text-[#111827]">Student Details</h2>
          </div>
          <button
            type="button"
            onClick={onSaveToLocalStorage}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1"
            title="Remember your details on this browser"
          >
            {isSaved ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Saved on device</span>
              </>
            ) : (
              <span>Save my info</span>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-600 mb-1">Full Name</label>
            <input
              id="student-name-input"
              type="text"
              value={data.studentName}
              onChange={(e) => handleFieldChange("studentName", e.target.value)}
              onFocus={() => onFieldFocus?.("studentName")}
              onBlur={() => onFieldFocus?.(null)}
              placeholder="e.g. AARAV SHARMA"
              className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#1e1b4b] focus:outline-none uppercase"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600 mb-1">
              University Roll No.
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={data.universityRollNo}
              onChange={(e) => handleFieldChange("universityRollNo", e.target.value)}
              onFocus={() => onFieldFocus?.("universityRollNo")}
              onBlur={() => onFieldFocus?.(null)}
              placeholder="e.g. 24500124018"
              className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#1e1b4b] focus:outline-none uppercase"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <label className="text-xs text-slate-600">Course</label>
            <LayoutGroup id="course-chips">
              <div className="flex flex-wrap gap-1">
                {COURSES.map((c) => {
                  const active = data.course === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleFieldChange("course", c)}
                      className={`relative text-[11px] px-2 py-0.5 rounded border transition-colors ${
                        active
                          ? "border-[#1e1b4b] text-white"
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="course-active-pill"
                          transition={PILL_TRANSITION}
                          className="absolute inset-0 rounded-[3px] bg-[#1e1b4b]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{c}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
          <input
            type="text"
            value={data.course}
            onChange={(e) => handleFieldChange("course", e.target.value)}
            onFocus={() => onFieldFocus?.("course")}
            onBlur={() => onFieldFocus?.(null)}
            placeholder="e.g. B.TECH"
            className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-[#1e1b4b] focus:outline-none uppercase"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <label className="text-xs text-slate-600">Stream / Department</label>
            <div className="flex flex-wrap gap-1">
              {STREAMS.map((s) => (
                <button
                  key={s.short}
                  type="button"
                  onClick={() => handleFieldChange("stream", s.full)}
                  className={`text-[11px] px-2 py-0.5 rounded border transition-colors ${
                    data.stream === s.full
                      ? "bg-[#1e1b4b] border-[#1e1b4b] text-white"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
                  }`}
                >
                  {s.short}
                </button>
              ))}
            </div>
          </div>
          <input
            type="text"
            value={data.stream}
            onChange={(e) => handleFieldChange("stream", e.target.value)}
            onFocus={() => onFieldFocus?.("stream")}
            onBlur={() => onFieldFocus?.(null)}
            placeholder="e.g. COMPUTER SCIENCE & ENGINEERING"
            className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-[#1e1b4b] focus:outline-none uppercase"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs text-slate-600">Semester &amp; Year</label>
          <LayoutGroup id="semester-chips">
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
              {SEMESTERS.map(({ label, sem, year }) => {
                const isSelected =
                  currentSemPill?.sem === sem ||
                  data.semester === sem ||
                  data.semester === label;
                return (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => handleSemesterSelect(sem, year)}
                    className={`relative min-h-[34px] py-1 rounded-md text-xs font-medium border text-center transition-colors ${
                      isSelected
                        ? "border-[#1e1b4b] text-white"
                        : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="semester-active-pill"
                        transition={PILL_TRANSITION}
                        className="absolute inset-0 rounded-[5px] bg-[#1e1b4b]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div>
              <span className="text-[11px] text-slate-500 block mb-0.5">Semester</span>
              <input
                type="text"
                value={data.semester}
                onChange={(e) => handleFieldChange("semester", e.target.value)}
                onFocus={() => onFieldFocus?.("semester")}
                onBlur={() => onFieldFocus?.(null)}
                placeholder="3RD SEMESTER"
                className="w-full min-h-[36px] rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-900 focus:border-[#1e1b4b] focus:outline-none uppercase"
              />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block mb-0.5">Year</span>
              <input
                type="text"
                value={data.year}
                onChange={(e) => handleFieldChange("year", e.target.value)}
                onFocus={() => onFieldFocus?.("year")}
                onBlur={() => onFieldFocus?.(null)}
                placeholder="2ND YEAR"
                className="w-full min-h-[36px] rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-900 focus:border-[#1e1b4b] focus:outline-none uppercase"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-[11px] text-slate-500 block mb-0.5">Session</span>
              <input
                type="text"
                value={data.session}
                onChange={(e) => handleFieldChange("session", e.target.value)}
                onFocus={() => onFieldFocus?.("session")}
                onBlur={() => onFieldFocus?.(null)}
                placeholder="2025-2026"
                className="w-full min-h-[36px] rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-mono font-medium text-slate-900 focus:border-[#1e1b4b] focus:outline-none uppercase"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Subject & Paper */}
      <section className="nb-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded-md bg-[#FACC15] border border-[#111827] text-[#111827] font-mono text-[10px] font-black">
              03
            </span>
            <h2 className="text-xs font-extrabold text-[#111827]">Subject</h2>
            {onSaveSubject && (
              <button
                type="button"
                onClick={() => {
                  if (onSaveSubject()) {
                    setSubjectJustSaved(true);
                    window.setTimeout(() => setSubjectJustSaved(false), 1800);
                  }
                }}
                disabled={!data.paperName.trim() && !data.paperCode.trim()}
                className="text-[11px] font-medium px-2 py-0.5 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 disabled:opacity-40 flex items-center gap-1 transition-colors"
                title="Save this subject for 1-tap reuse"
              >
                {subjectJustSaved ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700">Saved!</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-3 h-3" />
                    <span>Save Subject</span>
                  </>
                )}
              </button>
            )}
          </div>
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {SUBJECT_PRESETS.map((p) => {
              const active = data.paperCode === p.code;
              return (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => applySubjectQuickPreset(p)}
                  className={`shrink-0 px-2 py-0.5 rounded border text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-[#1e1b4b] border-[#1e1b4b] text-white"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>

        {savedSubjects.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Saved:
            </span>
            {savedSubjects.map((sub) => {
              const active =
                data.paperCode === sub.paperCode &&
                data.paperName === sub.paperName;
              return (
                <div
                  key={sub.id}
                  className={`inline-flex items-center rounded-md border text-[11px] font-medium overflow-hidden transition-colors ${
                    active
                      ? "bg-[#1e1b4b] border-[#1e1b4b] text-white"
                      : "bg-indigo-50/70 border-indigo-200/80 text-indigo-950 hover:bg-indigo-100/80"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        paperName: sub.paperName,
                        paperCode: sub.paperCode,
                        semester: sub.semester || data.semester,
                        year: sub.year || data.year,
                      })
                    }
                    className="px-2 py-0.5 truncate max-w-[170px]"
                    title={`${sub.paperCode ? `${sub.paperCode} · ` : ""}${sub.paperName}`}
                  >
                    {sub.paperCode ? `${sub.paperCode} · ` : ""}
                    {sub.paperName || "Untitled"}
                  </button>
                  {onDeleteSavedSubject && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSavedSubject(sub.id);
                      }}
                      className={`px-1.5 py-0.5 hover:bg-rose-500 hover:text-white transition-colors ${
                        active ? "text-indigo-200" : "text-indigo-400"
                      }`}
                      aria-label={`Delete saved subject ${sub.paperCode || sub.paperName}`}
                      title="Remove saved subject"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs text-slate-600 mb-1">
              Paper / Subject Name
            </label>
            <input
              type="text"
              value={data.paperName}
              onChange={(e) => handleFieldChange("paperName", e.target.value)}
              onFocus={() => onFieldFocus?.("paperName")}
              onBlur={() => onFieldFocus?.(null)}
              placeholder="e.g. DATA STRUCTURES & ALGORITHMS"
              className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#1e1b4b] focus:outline-none uppercase"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600 mb-1">
              Paper Code
            </label>
            <input
              type="text"
              value={data.paperCode}
              onChange={(e) => handleFieldChange("paperCode", e.target.value)}
              onFocus={() => onFieldFocus?.("paperCode")}
              onBlur={() => onFieldFocus?.(null)}
              placeholder="e.g. PCC-CS301"
              className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#1e1b4b] focus:outline-none uppercase"
            />
          </div>
        </div>
      </section>

      {/* 4. Extra Fields & College Header */}
      <section className="nb-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded-md bg-[#FACC15] border border-[#111827] text-[#111827] font-mono text-[10px] font-black">
              04
            </span>
            <h2 className="text-xs font-extrabold text-[#111827]">
              Optional Fields
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => quickAddCustomField("REGISTRATION NO.", "")}
              className="text-[11px] font-medium px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              + Reg No.
            </button>
            <button
              type="button"
              onClick={() => quickAddCustomField("SUBMITTED TO", "")}
              className="text-[11px] font-medium px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              + Submitted To
            </button>
            <button
              type="button"
              onClick={() => quickAddCustomField("ASSIGNMENT TOPIC", "")}
              className="text-[11px] font-medium px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              + Topic
            </button>
            <button
              type="button"
              onClick={() => quickAddCustomField("SUBMISSION DATE", "")}
              className="text-[11px] font-medium px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              + Date
            </button>
          </div>
        </div>

        {data.customFields.filter((f) => f.enabled).length > 0 && (
          <div className="space-y-2">
            {data.customFields
              .filter((f) => f.enabled)
              .map((field) => (
                <div
                  key={field.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-2"
                >
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => updateCustomField(field.id, "label", e.target.value)}
                    onFocus={() => onFieldFocus?.(`customLabel:${field.id}`)}
                    onBlur={() => onFieldFocus?.(null)}
                    placeholder="LABEL"
                    className="w-full sm:w-2/5 min-h-[38px] rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 uppercase focus:border-[#1e1b4b] focus:outline-none"
                  />
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={field.value}
                      onChange={(e) => updateCustomField(field.id, "value", e.target.value)}
                      onFocus={() => onFieldFocus?.(`customValue:${field.id}`)}
                      onBlur={() => onFieldFocus?.(null)}
                      placeholder="VALUE"
                      className="flex-1 min-h-[38px] rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-900 uppercase focus:border-[#1e1b4b] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeCustomField(field.id)}
                      className="min-h-[38px] min-w-[38px] rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 text-xs flex items-center justify-center shrink-0"
                      aria-label="Remove field"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        <details
          open={showMoreOptions}
          onToggle={(e) => setShowMoreOptions(e.currentTarget.open)}
          className="group pt-2"
        >
          <summary className="cursor-pointer list-none min-h-[32px] flex items-center justify-between text-xs font-medium text-slate-600 hover:text-slate-900">
            <span>College Name, Photo &amp; Font Options</span>
            <ChevronDown className="w-4 h-4 text-slate-400 transition group-open:rotate-180" />
          </summary>

          <div className="mt-3 space-y-3 pt-2 border-t border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Font</label>
                <select
                  value={data.fontFamily}
                  onChange={(e) =>
                    handleFieldChange("fontFamily", e.target.value as StudentFormData["fontFamily"])
                  }
                  className="w-full min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-[#1e1b4b] focus:outline-none"
                >
                  <option value="chakra">Chakra Petch</option>
                  <option value="mono">JetBrains Mono</option>
                  <option value="sans">Inter Sans</option>
                  <option value="serif">Libre Baskerville</option>
                  <option value="rajdhani">Rajdhani</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Signatures</label>
                <select
                  value={data.signatures || "show"}
                  onChange={(e) =>
                    handleFieldChange("signatures", e.target.value as StudentFormData["signatures"])
                  }
                  className="w-full min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-[#1e1b4b] focus:outline-none"
                >
                  <option value="show">Student + Faculty</option>
                  <option value="minimal">Hide Signatures</option>
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={data.autoUppercase}
                onChange={(e) => handleFieldChange("autoUppercase", e.target.checked)}
                className="rounded border-slate-300 w-4 h-4 accent-[#1e1b4b]"
              />
              <span className="text-xs text-slate-600">Uppercase text on sheet</span>
            </label>

            <div>
              <span className="text-[11px] text-slate-500 block mb-1">College Name</span>
              <input
                type="text"
                value={data.collegeName || ""}
                onChange={(e) => handleFieldChange("collegeName", e.target.value)}
                onFocus={() => onFieldFocus?.("collegeName")}
                onBlur={() => onFieldFocus?.(null)}
                placeholder="SANAKA EDUCATIONAL TRUST'S GROUP OF INSTITUTIONS"
                className="w-full min-h-[36px] rounded-lg border border-slate-200 px-2.5 py-1 text-xs uppercase focus:border-[#1e1b4b] focus:outline-none"
              />
            </div>

            <div>
              <span className="text-[11px] text-slate-500 block mb-1">Affiliation</span>
              <input
                type="text"
                value={data.affiliation || ""}
                onChange={(e) => handleFieldChange("affiliation", e.target.value)}
                onFocus={() => onFieldFocus?.("affiliation")}
                onBlur={() => onFieldFocus?.(null)}
                placeholder="AFFILIATED TO M.A.K.A.U.T"
                className="w-full min-h-[36px] rounded-lg border border-slate-200 px-2.5 py-1 text-xs uppercase focus:border-[#1e1b4b] focus:outline-none"
              />
            </div>

            {data.templateId === "classic" && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-600">Campus Photo</span>
                <div className="flex items-center gap-2">
                  {data.customCampusImage && (
                    <button
                      type="button"
                      onClick={() => handleFieldChange("customCampusImage", undefined)}
                      className="text-xs text-rose-600 hover:underline font-medium"
                    >
                      Reset
                    </button>
                  )}
                  <label className="text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg cursor-pointer inline-flex items-center">
                    <span>Change Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = () =>
                            handleFieldChange("customCampusImage", reader.result as string);
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        </details>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-600 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Form</span>
          </button>
        </div>
      </section>
    </div>
  );
};
