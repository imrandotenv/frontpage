"use client";

import React from "react";
import { TemplateId, TEMPLATES } from "@/types";

interface TemplateSelectorProps {
  selectedId: TemplateId;
  onSelect: (id: TemplateId) => void;
}

const TEMPLATE_ACCENTS: Record<
  TemplateId,
  { stroke: string; muted: string; accent: string; badgeClass: string }
> = {
  classic: {
    stroke: "#38335b",
    muted: "#cbd5e1",
    accent: "#de931f",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200/80",
  },
  modern: {
    stroke: "#312e81",
    muted: "#c7d2fe",
    accent: "#4f46e5",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  },
  lab: {
    stroke: "#0f766e",
    muted: "#99f6e4",
    accent: "#0d9488",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200/80",
  },
  minimal: {
    stroke: "#92400e",
    muted: "#fde68a",
    accent: "#d97706",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200/80",
  },
  technical: {
    stroke: "#0369a1",
    muted: "#bae6fd",
    accent: "#0284c7",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200/80",
  },
  executive: {
    stroke: "#1e1b4b",
    muted: "#e2e8f0",
    accent: "#d97706",
    badgeClass: "bg-indigo-50 text-indigo-900 border-indigo-200/80",
  },
};

function TemplateMiniWireframe({ id, active }: { id: TemplateId; active: boolean }) {
  const colors = TEMPLATE_ACCENTS[id];
  const stroke = active ? colors.stroke : "#475569";
  const muted = active ? colors.muted : "#cbd5e1";
  const accent = colors.accent;

  return (
    <svg
      viewBox="0 0 28 36"
      className={`w-6 h-8 shrink-0 rounded-[5px] border bg-white ${
        active ? "border-indigo-300 shadow-2xs" : "border-slate-200"
      }`}
      aria-hidden="true"
    >
      {id === "classic" && (
        <>
          <rect x="3" y="3" width="22" height="4" rx="0.5" fill={muted} />
          <rect x="3" y="9" width="22" height="8" rx="1" fill={accent} opacity="0.9" />
          <line x1="4" y1="21" x2="20" y2="21" stroke={stroke} strokeWidth="1.5" />
          <line x1="4" y1="25" x2="17" y2="25" stroke={muted} strokeWidth="1.2" />
          <line x1="4" y1="29" x2="22" y2="29" stroke={muted} strokeWidth="1.2" />
        </>
      )}
      {id === "modern" && (
        <>
          <rect x="3" y="3" width="22" height="2" fill={stroke} />
          <rect x="19" y="7" width="6" height="6" rx="1" fill={accent} />
          <line x1="3" y1="9" x2="15" y2="9" stroke={stroke} strokeWidth="1.6" />
          <rect x="3" y="16" width="22" height="5" rx="0.8" fill={muted} />
          <line x1="3" y1="25" x2="25" y2="25" stroke={muted} strokeWidth="1" />
          <line x1="3" y1="29" x2="25" y2="29" stroke={muted} strokeWidth="1" />
        </>
      )}
      {id === "lab" && (
        <>
          <rect x="2.5" y="2.5" width="23" height="31" fill="none" stroke={stroke} strokeWidth="1.2" />
          <line x1="5" y1="8" x2="23" y2="8" stroke={accent} strokeWidth="1.5" />
          <rect x="5" y="12" width="18" height="9" fill="none" stroke={muted} strokeWidth="1.2" />
          <rect x="5" y="24" width="18" height="6" fill="none" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {id === "minimal" && (
        <>
          <rect x="2.5" y="2.5" width="23" height="31" fill="none" stroke={stroke} strokeWidth="1.2" />
          <rect x="4.5" y="4.5" width="19" height="27" fill="none" stroke={muted} strokeWidth="1" />
          <circle cx="14" cy="10" r="2.8" fill={accent} />
          <line x1="7" y1="17" x2="21" y2="17" stroke={stroke} strokeWidth="1.4" />
          <line x1="7" y1="21" x2="21" y2="21" stroke={muted} strokeWidth="1" />
          <line x1="7" y1="25" x2="21" y2="25" stroke={muted} strokeWidth="1" />
        </>
      )}
      {id === "technical" && (
        <>
          <rect x="3" y="3" width="22" height="30" fill="none" stroke={stroke} strokeWidth="1" />
          <rect x="5" y="6" width="18" height="5" fill={muted} />
          <line x1="5" y1="15" x2="23" y2="15" stroke={accent} strokeWidth="1.2" />
          <line x1="5" y1="20" x2="23" y2="20" stroke={stroke} strokeWidth="1" />
          <line x1="5" y1="25" x2="23" y2="25" stroke={stroke} strokeWidth="1" />
          <line x1="12" y1="15" x2="12" y2="29" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {id === "executive" && (
        <>
          <rect x="2" y="2" width="24" height="9" fill={stroke} />
          <circle cx="14" cy="11" r="2.8" fill={accent} />
          <line x1="6" y1="19" x2="22" y2="19" stroke={stroke} strokeWidth="1.6" />
          <rect x="2" y="25" width="24" height="6" fill={muted} />
          <rect x="2" y="31" width="24" height="3" fill={stroke} />
        </>
      )}
    </svg>
  );
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedId,
  onSelect,
}) => {
  return (
    <div className="bento-card p-3.5 sm:p-4">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-indigo-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Templates
          </span>
        </div>
        <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70">
          6 Formats
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {TEMPLATES.map((t) => {
          const isSelected = selectedId === t.id;
          const accent = TEMPLATE_ACCENTS[t.id];
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect(t.id)}
              className={`min-h-[52px] p-2.5 rounded-xl border text-left transition-all active:scale-[0.98] flex items-center gap-2.5 ${
                isSelected
                  ? "bg-indigo-50/90 border-indigo-400 text-[#1e1b4b] shadow-xs ring-1 ring-indigo-500/20"
                  : "bg-slate-50/60 hover:bg-indigo-50/40 hover:border-indigo-200 border-slate-200/80 text-slate-700"
              }`}
            >
              <TemplateMiniWireframe id={t.id} active={isSelected} />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold leading-tight truncate">
                  {t.name}
                </div>
                <span
                  className={`inline-block mt-1 px-1.5 py-0.2 rounded text-[9px] font-mono border ${
                    isSelected
                      ? accent.badgeClass
                      : "bg-white text-slate-500 border-slate-200/80"
                  }`}
                >
                  {t.badge}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
