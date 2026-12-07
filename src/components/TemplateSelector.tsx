"use client";

import React from "react";
import { TemplateId, TEMPLATES } from "@/types";

interface TemplateSelectorProps {
  selectedId: TemplateId;
  onSelect: (id: TemplateId) => void;
}

function TemplateMiniWireframe({ id, active }: { id: TemplateId; active: boolean }) {
  const stroke = active ? "rgba(255,255,255,0.85)" : "#475569";
  const muted = active ? "rgba(255,255,255,0.35)" : "#cbd5e1";
  const accent = active ? "#fbbf24" : "#1e293b";

  return (
    <svg
      viewBox="0 0 28 36"
      className="w-6 h-8 shrink-0 rounded-[4px] border border-black/10 bg-white/10"
      aria-hidden="true"
    >
      {id === "classic" && (
        <>
          <rect x="3" y="3" width="22" height="4" rx="0.5" fill={muted} />
          <rect x="3" y="9" width="22" height="8" rx="1" fill={accent} />
          <line x1="4" y1="21" x2="20" y2="21" stroke={stroke} strokeWidth="1.5" />
          <line x1="4" y1="25" x2="17" y2="25" stroke={muted} strokeWidth="1.2" />
          <line x1="4" y1="29" x2="22" y2="29" stroke={muted} strokeWidth="1.2" />
        </>
      )}
      {id === "modern" && (
        <>
          <rect x="3" y="3" width="22" height="2" fill={accent} />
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
          <line x1="5" y1="8" x2="23" y2="8" stroke={stroke} strokeWidth="1.4" />
          <rect x="5" y="12" width="18" height="9" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="5" y="24" width="18" height="6" fill="none" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {id === "minimal" && (
        <>
          <rect x="2.5" y="2.5" width="23" height="31" fill="none" stroke={stroke} strokeWidth="1.2" />
          <rect x="4.5" y="4.5" width="19" height="27" fill="none" stroke={muted} strokeWidth="0.8" />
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
          <line x1="5" y1="15" x2="23" y2="15" stroke={stroke} strokeWidth="1" />
          <line x1="5" y1="20" x2="23" y2="20" stroke={stroke} strokeWidth="1" />
          <line x1="5" y1="25" x2="23" y2="25" stroke={stroke} strokeWidth="1" />
          <line x1="12" y1="15" x2="12" y2="29" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {id === "executive" && (
        <>
          <rect x="2" y="2" width="24" height="9" fill={accent} />
          <circle cx="14" cy="11" r="2.8" fill={stroke} />
          <line x1="6" y1="19" x2="22" y2="19" stroke={stroke} strokeWidth="1.6" />
          <rect x="2" y="25" width="24" height="6" fill={muted} />
          <rect x="2" y="31" width="24" height="3" fill={accent} />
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
        <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Templates
        </span>
        <span className="text-[11px] font-mono text-slate-400">
          6 A4 Formats
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {TEMPLATES.map((t) => {
          const isSelected = selectedId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect(t.id)}
              className={`min-h-[48px] p-2.5 rounded-xl border text-left transition-all active:scale-[0.98] flex items-center gap-2.5 ${
                isSelected
                  ? "bg-slate-950 border-slate-950 text-white shadow-sm"
                  : "bg-slate-50/70 hover:bg-slate-100/80 border-slate-200/80 text-slate-700"
              }`}
            >
              <TemplateMiniWireframe id={t.id} active={isSelected} />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold leading-tight truncate">
                  {t.name}
                </div>
                <div
                  className={`text-[10px] font-mono mt-0.5 truncate ${
                    isSelected ? "text-slate-300" : "text-slate-400"
                  }`}
                >
                  {t.badge}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
