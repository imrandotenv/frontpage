"use client";

import React from "react";
import { TemplateId, TEMPLATES } from "@/types";

interface TemplateSelectorProps {
  selectedId: TemplateId;
  onSelect: (id: TemplateId) => void;
}

function TemplateWireframeSvg({ id, active }: { id: TemplateId; active: boolean }) {
  const stroke = active ? "#1e1b4b" : "#475569";
  const muted = active ? "#c7d2fe" : "#cbd5e1";
  const accent = active ? "#d97706" : "#64748b";

  return (
    <svg
      viewBox="0 0 28 36"
      className="w-[26px] h-[34px] shrink-0 rounded-[4px] border-2 border-[#111827] bg-white"
      aria-hidden="true"
    >
      {id === "classic" && (
        <>
          <line x1="4" y1="4.5" x2="24" y2="4.5" stroke={muted} strokeWidth="1.4" />
          <line x1="6" y1="7" x2="22" y2="7" stroke={muted} strokeWidth="1" />
          <rect x="3.5" y="9.5" width="21" height="8" rx="1" fill={accent} opacity="0.85" />
          <line x1="4.5" y1="21" x2="19" y2="21" stroke={stroke} strokeWidth="1.4" />
          <line x1="4.5" y1="24.5" x2="16" y2="24.5" stroke={muted} strokeWidth="1.2" />
          <line x1="4.5" y1="28" x2="21" y2="28" stroke={muted} strokeWidth="1.2" />
          <rect x="4.5" y="30.5" width="3" height="3" fill={stroke} opacity="0.7" />
        </>
      )}
      {id === "modern" && (
        <>
          <rect x="3" y="3" width="22" height="2" fill={stroke} />
          <line x1="3.5" y1="8.5" x2="16" y2="8.5" stroke={stroke} strokeWidth="1.5" />
          <rect x="19" y="7" width="5.5" height="5.5" rx="0.8" fill={stroke} />
          <rect x="3.5" y="15" width="21" height="5" rx="0.8" fill={muted} />
          <line x1="3.5" y1="23.5" x2="24.5" y2="23.5" stroke={muted} strokeWidth="1" />
          <line x1="3.5" y1="27" x2="24.5" y2="27" stroke={muted} strokeWidth="1" />
          <line x1="3.5" y1="30.5" x2="24.5" y2="30.5" stroke={muted} strokeWidth="1" />
        </>
      )}
      {id === "lab" && (
        <>
          <rect x="2.5" y="2.5" width="23" height="31" fill="none" stroke={stroke} strokeWidth="1.1" />
          <line x1="5" y1="7" x2="23" y2="7" stroke={stroke} strokeWidth="1.3" />
          <rect x="5" y="10" width="18" height="4.5" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="5" y="16.5" width="18" height="6" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="5" y="25" width="18" height="5.5" fill="none" stroke={stroke} strokeWidth="1" />
          <line x1="11" y1="25" x2="11" y2="30.5" stroke={stroke} strokeWidth="0.8" />
          <line x1="17" y1="25" x2="17" y2="30.5" stroke={stroke} strokeWidth="0.8" />
        </>
      )}
      {id === "minimal" && (
        <>
          <rect x="2.5" y="2.5" width="23" height="31" fill="none" stroke={stroke} strokeWidth="1.2" />
          <rect x="4.5" y="4.5" width="19" height="27" fill="none" stroke={muted} strokeWidth="0.8" />
          <circle cx="14" cy="9.5" r="2.6" fill={accent} />
          <line x1="7" y1="15.5" x2="21" y2="15.5" stroke={stroke} strokeWidth="1.3" />
          <line x1="7" y1="19.5" x2="21" y2="19.5" stroke={muted} strokeWidth="1" />
          <line x1="7" y1="23" x2="21" y2="23" stroke={muted} strokeWidth="1" />
          <line x1="7" y1="26.5" x2="21" y2="26.5" stroke={muted} strokeWidth="1" />
        </>
      )}
      {id === "technical" && (
        <>
          <rect x="3" y="3" width="22" height="30" fill="none" stroke={stroke} strokeWidth="1" />
          <circle cx="3" cy="3" r="0.9" fill={stroke} />
          <circle cx="25" cy="3" r="0.9" fill={stroke} />
          <circle cx="3" cy="33" r="0.9" fill={stroke} />
          <circle cx="25" cy="33" r="0.9" fill={stroke} />
          <rect x="5" y="6" width="18" height="4.5" fill={muted} />
          <rect x="5" y="13" width="18" height="14" fill="none" stroke={stroke} strokeWidth="0.9" />
          <line x1="5" y1="17.5" x2="23" y2="17.5" stroke={stroke} strokeWidth="0.7" />
          <line x1="5" y1="22" x2="23" y2="22" stroke={stroke} strokeWidth="0.7" />
          <line x1="11.5" y1="13" x2="11.5" y2="27" stroke={stroke} strokeWidth="0.7" />
        </>
      )}
      {id === "executive" && (
        <>
          <rect x="2" y="2" width="24" height="8.5" fill={stroke} />
          <rect x="2" y="10" width="24" height="1.2" fill={accent} />
          <circle cx="14" cy="11" r="2.6" fill="#ffffff" stroke={stroke} strokeWidth="1" />
          <line x1="6.5" y1="18.5" x2="21.5" y2="18.5" stroke={stroke} strokeWidth="1.5" />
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
    <div className="grid grid-cols-2 gap-2.5">
      {TEMPLATES.map((t) => {
        const isSelected = selectedId === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelect(t.id)}
            className={`min-h-[56px] px-3 py-2 rounded-xl border-2 border-[#111827] text-left transition-all flex items-center gap-2.5 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none ${
              isSelected
                ? "bg-[#FACC15] shadow-[3px_3px_0px_#111827]"
                : "bg-white hover:bg-[#FFFDF7] shadow-[2px_2px_0px_#111827]"
            }`}
          >
            <TemplateWireframeSvg id={t.id} active={isSelected} />
            <div className="flex-1 min-w-0">
              {isSelected && (
                <span className="inline-block mb-0.5 px-1.5 py-0.2 rounded bg-white border border-[#111827] text-[9px] font-bold uppercase text-[#111827] leading-tight">
                  SELECTED
                </span>
              )}
              <span className="block text-xs font-extrabold leading-snug text-[#111827] truncate">
                {t.name}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
