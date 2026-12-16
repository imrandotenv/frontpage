"use client";

import React, { forwardRef, memo, useState, useRef, useEffect } from "react";
import { StudentFormData, EditableFieldKey } from "@/types";
import { CanvasQrWatermark } from "./CanvasQrWatermark";
import {
  INLINE_INPUT_CLASS,
  PRINT_CONTAINER_ID,
  SITE_QR_URL,
} from "@/constants/site";
import {
  SANAKA_LOGO_PATH,
  SANAKA_BUILDING_PATH,
  SANAKA_HEADER_PATH,
} from "@/constants/assets";

interface FrontPageCanvasProps {
  data: StudentFormData;
  useImageHeader?: boolean;
  showGhostPlaceholders?: boolean;
  interactiveRemoveMode?: boolean;
  editable?: boolean;
  activeField?: string | null;
  onRemoveElement?: (key: string) => void;
  onFieldChange?: (field: keyof StudentFormData, value: string) => void;
  onCustomFieldChange?: (id: string, part: "label" | "value", value: string) => void;
  isExportCanvas?: boolean;
}

interface RemovableSlotProps {
  slotId?: string;
  elementKey?: string;
  label: string;
  hiddenSet: Set<string>;
  canRemove: boolean;
  pinned: boolean;
  tier?: "section" | "leaf";
  inlineSlot?: boolean;
  onRemove?: (key: string) => void;
  className?: string;
  children: React.ReactNode;
}

function RemovableSlot({
  slotId,
  elementKey,
  label,
  hiddenSet,
  canRemove,
  pinned,
  tier = "leaf",
  inlineSlot = false,
  onRemove,
  className = "",
  children,
}: RemovableSlotProps) {
  const key = slotId || elementKey || "";
  if (!key || hiddenSet.has(key)) return null;
  if (!canRemove) return <>{children}</>;

  const Tag = inlineSlot ? "span" : "div";
  const tierClass = tier === "section" ? "slot-tier-section" : "slot-tier-leaf";
  const pinnedOutline = pinned
    ? "outline outline-1 outline-dashed outline-indigo-300/90 hover:outline-2 hover:outline-rose-500"
    : "";
  const badgePos =
    tier === "section"
      ? "top-1.5 right-1.5"
      : inlineSlot
      ? "-top-3 -right-1"
      : "top-0.5 right-0.5";

  return (
    <Tag
      className={`relative ${tierClass} rounded-[2px] ${pinnedOutline} ${
        inlineSlot ? "inline-flex items-baseline" : ""
      } ${className}`}
    >
      {children}
      <button
        type="button"
        data-pinned={pinned ? "true" : "false"}
        onClick={(e) => {
          e.stopPropagation();
          onRemove?.(key);
        }}
        title={`Remove ${label} from preview & export`}
        aria-label={`Remove ${label}`}
        className={`no-print slot-remove-btn absolute ${badgePos} z-30 h-5 min-w-[20px] px-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold shadow-md flex items-center gap-0.5 cursor-pointer leading-none`}
      >
        <span>×</span>
        {pinned && <span className="text-[9px] font-medium">{label}</span>}
      </button>
    </Tag>
  );
}

interface EditableTextProps {
  instanceId: string;
  spotlightKey: EditableFieldKey;
  value: string;
  ghost?: string;
  fallbackText?: string;
  autoUppercase: boolean;
  useGhost: boolean;
  editable: boolean;
  activeField?: string | null;
  editingId: string | null;
  draftValue: string;
  onStartEdit: (instanceId: string, initialVal: string) => void;
  onLiveChange: (val: string) => void;
  onCommitEdit: () => void;
  onCancelEdit: () => void;
  multiline?: boolean;
  className?: string;
  inputClassName?: string;
}

function EditableText({
  instanceId,
  spotlightKey,
  value,
  ghost = "",
  fallbackText = "",
  autoUppercase,
  useGhost,
  editable,
  activeField,
  editingId,
  draftValue,
  onStartEdit,
  onLiveChange,
  onCommitEdit,
  onCancelEdit,
  multiline = false,
  className = "",
  inputClassName = "",
}: EditableTextProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isEditing = editable && editingId === instanceId;
  const isSpotlighted = editable && !isEditing && activeField === spotlightKey;

  useEffect(() => {
    if (!isEditing) return;
    const el = multiline ? textareaRef.current : inputRef.current;
    if (el) {
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    }
  }, [isEditing, multiline]);

  const formatText = (text?: string) => {
    if (!text) return "";
    return autoUppercase ? text.toUpperCase() : text;
  };

  if (isEditing) {
    const baseInputClass = `${INLINE_INPUT_CLASS} bg-indigo-50/75 text-inherit font-inherit tracking-inherit leading-inherit border-b border-indigo-600 outline-none rounded-[2px] px-1 -mx-0.5 min-w-[72px] max-w-full ${
      autoUppercase ? "uppercase" : ""
    } ${inputClassName}`;

    if (multiline) {
      return (
        <textarea
          ref={textareaRef}
          rows={2}
          value={draftValue}
          onChange={(e) => onLiveChange(e.target.value)}
          onBlur={onCommitEdit}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              onCancelEdit();
            } else if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onCommitEdit();
            }
          }}
          onClick={(e) => e.stopPropagation()}
          placeholder={formatText(ghost || fallbackText)}
          className={`${baseInputClass} w-full resize-none`}
        />
      );
    }

    const dynamicCh = Math.max(8, (draftValue || ghost || fallbackText || "").length + 2);
    return (
      <input
        ref={inputRef}
        type="text"
        value={draftValue}
        onChange={(e) => onLiveChange(e.target.value)}
        onBlur={onCommitEdit}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onCancelEdit();
          } else if (e.key === "Enter") {
            e.preventDefault();
            onCommitEdit();
          }
        }}
        onClick={(e) => e.stopPropagation()}
        placeholder={formatText(ghost || fallbackText)}
        style={{ width: `${Math.min(46, dynamicCh)}ch` }}
        className={baseInputClass}
      />
    );
  }

  const trimmed = value?.trim() || "";
  const renderedContent = trimmed ? (
    formatText(value)
  ) : useGhost && ghost ? (
    <span className="opacity-45">{formatText(ghost)}</span>
  ) : fallbackText ? (
    formatText(fallbackText)
  ) : editable ? (
    <span className="opacity-35 italic font-normal text-[0.85em]">Click to add</span>
  ) : (
    ""
  );

  const spotlightClass = isSpotlighted
    ? "ring-2 ring-indigo-500/40 bg-indigo-50/45 rounded-[3px] px-1 -mx-1 transition-colors duration-150"
    : "";

  if (!editable) {
    return <span className={className}>{renderedContent}</span>;
  }

  return (
    <span
      role="textbox"
      tabIndex={0}
      aria-label={`Edit ${spotlightKey}`}
      title="Click to edit"
      onClick={(e) => {
        e.stopPropagation();
        onStartEdit(instanceId, value || "");
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onStartEdit(instanceId, value || "");
        }
      }}
      className={`editable-slot-cue cursor-text select-text inline-block ${spotlightClass} ${className}`}
    >
      {renderedContent}
    </span>
  );
}

function SheetFooterWithQr({
  showFooter,
  showQr,
  slotCommon,
  leftContent,
  className = "",
}: {
  showFooter: boolean;
  showQr: boolean;
  slotCommon: Omit<RemovableSlotProps, "slotId" | "elementKey" | "label" | "children">;
  leftContent: React.ReactNode;
  className?: string;
}) {
  if (!showFooter && !showQr) return null;
  return (
    <div
      className={`mt-auto pt-3 border-t border-slate-200/80 flex items-center justify-between gap-4 ${className}`}
    >
      <RemovableSlot
        slotId="footer"
        label="Footer"
        tier="section"
        className="flex-1 min-w-0"
        {...slotCommon}
      >
        {leftContent}
      </RemovableSlot>

      <RemovableSlot
        slotId="qrWatermark"
        label="QR Code"
        tier="leaf"
        className="w-auto shrink-0"
        {...slotCommon}
      >
        <div className="flex items-center gap-2.5 shrink-0 opacity-65">
          <div className="flex flex-col items-end leading-tight text-right">
            <span className="text-[7px] uppercase tracking-widest text-slate-500">
              CREATE YOURS AT
            </span>
            <span className="text-[8.5px] font-mono font-semibold text-slate-700">
              covercraft.ceimran.in
            </span>
          </div>
          <div className="bg-white/90 p-1 rounded border border-slate-200/70">
            <CanvasQrWatermark
              url={SITE_QR_URL}
              size={56}
              color="#334155"
              opacity={1}
              showCaption={false}
              layout="vertical"
            />
          </div>
        </div>
      </RemovableSlot>
    </div>
  );
}

const DEFAULT_COLLEGE = "SANAKA EDUCATIONAL TRUST'S GROUP OF INSTITUTIONS";
const DEFAULT_AFFILIATION =
  "(FORMERLY KNOWN AS INSTITUTE OF ENGINEERING & INDUSTRIAL TECHNOLOGY) • AFFILIATED TO M.A.K.A.U.T";

const FrontPageCanvasInner = forwardRef<HTMLDivElement, FrontPageCanvasProps>(
  (
    {
      data,
      useImageHeader = false,
      showGhostPlaceholders = false,
      interactiveRemoveMode = false,
      editable = false,
      activeField = null,
      onRemoveElement,
      onFieldChange,
      onCustomFieldChange,
      isExportCanvas = false,
    },
    ref
  ) => {
    const [editingMeta, setEditingMeta] = useState<{
      instanceId: string;
      key: EditableFieldKey;
      initialVal: string;
      draft: string;
    } | null>(null);

    const hiddenSet = new Set(data.hiddenElements || []);
    const isVisible = (key: string) => !hiddenSet.has(key);
    const useGhost = Boolean(showGhostPlaceholders && !isExportCanvas);
    const canRemove = Boolean(!isExportCanvas && onRemoveElement);
    const isEditable = Boolean(editable && !isExportCanvas && !interactiveRemoveMode);

    const formatText = (text?: string) => {
      if (!text) return "";
      return data.autoUppercase ? text.toUpperCase() : text;
    };

    const applyFieldUpdate = (key: EditableFieldKey, nextValue: string) => {
      if (key.startsWith("customLabel:")) {
        const id = key.slice("customLabel:".length);
        onCustomFieldChange?.(id, "label", nextValue);
        return;
      }
      if (key.startsWith("customValue:")) {
        const id = key.slice("customValue:".length);
        onCustomFieldChange?.(id, "value", nextValue);
        return;
      }
      onFieldChange?.(key as keyof StudentFormData, nextValue);
    };

    const handleStartEdit = (
      instanceId: string,
      key: EditableFieldKey,
      initialVal: string
    ) => {
      setEditingMeta({ instanceId, key, initialVal, draft: initialVal });
    };

    const handleLiveChange = (val: string) => {
      if (!editingMeta) return;
      setEditingMeta((prev) => (prev ? { ...prev, draft: val } : null));
      applyFieldUpdate(editingMeta.key, val);
    };

    const handleCommitEdit = () => {
      setEditingMeta(null);
    };

    const handleCancelEdit = () => {
      if (!editingMeta) return;
      applyFieldUpdate(editingMeta.key, editingMeta.initialVal);
      setEditingMeta(null);
    };

    const editField = (
      instanceId: string,
      key: EditableFieldKey,
      value: string | undefined,
      opts?: {
        ghost?: string;
        fallbackText?: string;
        multiline?: boolean;
        className?: string;
        inputClassName?: string;
      }
    ) => (
      <EditableText
        instanceId={instanceId}
        spotlightKey={key}
        value={value ?? ""}
        ghost={opts?.ghost}
        fallbackText={opts?.fallbackText}
        autoUppercase={data.autoUppercase}
        useGhost={useGhost}
        editable={isEditable}
        activeField={activeField}
        editingId={editingMeta?.instanceId ?? null}
        draftValue={editingMeta?.draft ?? ""}
        onStartEdit={(id, initial) => handleStartEdit(id, key, initial)}
        onLiveChange={handleLiveChange}
        onCommitEdit={handleCommitEdit}
        onCancelEdit={handleCancelEdit}
        multiline={opts?.multiline}
        className={opts?.className}
        inputClassName={opts?.inputClassName}
      />
    );

    const hasPaperCode = Boolean(data.paperCode?.trim() || useGhost);
    const shortSemester = data.semester
      ? data.semester.replace(/SEMESTER/i, "").replace(/SEM/i, "").trim()
      : "3RD";

    const fontClass =
      data.fontFamily === "rajdhani"
        ? "font-rajdhani"
        : data.fontFamily === "sans"
        ? "font-ui"
        : data.fontFamily === "serif"
        ? "font-serif"
        : data.fontFamily === "mono"
        ? "font-mono"
        : "font-chakra";

    const templateId = data.templateId || "classic";
    const showSignatures = data.signatures !== "minimal" && isVisible("signatures");
    const showMarksTable = data.signatures !== "minimal" && isVisible("marksTable");

    const visibleCustomFields =
      data.customFields?.filter(
        (f) => f.enabled && (f.value.trim() !== "" || !isExportCanvas)
      ) || [];

    const slotCommon = {
      hiddenSet,
      canRemove,
      pinned: interactiveRemoveMode,
      onRemove: onRemoveElement,
    };

    const footerProps = {
      showFooter: isVisible("footer"),
      showQr: isVisible("qrWatermark"),
      slotCommon,
    };

    const isDefaultAffiliation =
      !data.affiliation?.trim() || data.affiliation.trim() === DEFAULT_AFFILIATION;

    return (
      <div
        ref={ref}
        id={isExportCanvas ? PRINT_CONTAINER_ID : undefined}
        className="relative bg-white text-slate-900 overflow-hidden shadow-2xl mx-auto select-none print:shadow-none"
        style={{
          width: "794px",
          height: "1123px",
          minWidth: "794px",
          minHeight: "1123px",
          maxWidth: "794px",
          maxHeight: "1123px",
          transformOrigin: "top left",
          pageBreakInside: "avoid",
          boxSizing: "border-box",
        }}
      >
        {/* ==================================================================== */}
        {/* TEMPLATE 1: CLASSIC CAMPUS                                           */}
        {/* ==================================================================== */}
        {templateId === "classic" && (
          <div className="w-full h-full flex flex-col justify-between bg-white">
            {/* Header */}
            <RemovableSlot
              slotId="header"
              label="Header"
              tier="section"
              className="w-full"
              {...slotCommon}
            >
              {useImageHeader ? (
                <div className="w-full bg-white px-5 pt-3 pb-2 border-b border-slate-100 flex items-center justify-center">
                  <img
                    src={SANAKA_HEADER_PATH}
                    alt="Sanaka Header"
                    className="w-full h-auto object-contain max-h-[105px]"
                  />
                </div>
              ) : (
                <header className="w-full bg-[#fdfdfd] pt-4 pb-3 px-6 flex items-center justify-between border-b border-slate-100">
                  <RemovableSlot
                    slotId="logo"
                    label="Logo"
                    tier="leaf"
                    className="w-auto flex-shrink-0"
                    {...slotCommon}
                  >
                    <div className="flex-shrink-0 mr-4">
                      <div className="w-[84px] h-[84px] relative flex items-center justify-center">
                        <img
                          src={SANAKA_LOGO_PATH}
                          alt="Logo"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>
                  </RemovableSlot>

                  <div className="flex-1 text-center flex flex-col justify-center pr-2">
                    <h1 className="text-[#38335b] font-black text-[18px] leading-tight tracking-tight uppercase font-chakra">
                      {editField("classic-college", "collegeName", data.collegeName, {
                        fallbackText: DEFAULT_COLLEGE,
                        multiline: true,
                        inputClassName: "text-center",
                      })}
                    </h1>
                    {isDefaultAffiliation ? (
                      <>
                        <p className="text-[#38335b] font-bold text-[11px] leading-tight tracking-wide uppercase mt-1">
                          A UNIT OF SANAKA EDUCATIONAL TRUST
                        </p>
                        <p className="text-[#de931f] font-black text-[10.5px] leading-tight tracking-wider uppercase mt-1">
                          {editField("classic-aff", "affiliation", data.affiliation, {
                            fallbackText:
                              "(APPROVED BY A.I.C.T.E, C.O.A & P.C.I AND AFFILIATED TO M.A.K.A.U.T)",
                            inputClassName: "text-center",
                          })}
                        </p>
                      </>
                    ) : (
                      <p className="text-[#de931f] font-black text-[10.5px] leading-tight tracking-wider uppercase mt-1.5">
                        {editField("classic-aff", "affiliation", data.affiliation, {
                          fallbackText: DEFAULT_AFFILIATION,
                          multiline: true,
                          inputClassName: "text-center",
                        })}
                      </p>
                    )}
                  </div>
                </header>
              )}
            </RemovableSlot>

            {/* Campus Photo */}
            <RemovableSlot
              slotId="campusPhoto"
              label="Campus Photo"
              tier="section"
              className="w-full"
              {...slotCommon}
            >
              <div className="w-full relative h-[250px] overflow-hidden bg-slate-900 border-y border-slate-200">
                <img
                  src={data.customCampusImage || SANAKA_BUILDING_PATH}
                  alt="Campus"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </RemovableSlot>

            {/* Student Details */}
            <main className="relative flex-1 sanaka-bg-pattern px-10 py-6 flex flex-col justify-between">
              <div className={`relative z-10 ${fontClass} space-y-4 text-[16px]`}>
                <RemovableSlot slotId="studentName" label="Name" {...slotCommon}>
                  <div className="flex items-baseline flex-wrap leading-tight">
                    <span className="text-[#38335b] font-bold tracking-wide mr-2.5">
                      NAME:
                    </span>
                    <span className="text-[#c07f2b] font-extrabold tracking-wider">
                      {editField("classic-name", "studentName", data.studentName, {
                        ghost: "AARAV SHARMA",
                      })}
                    </span>
                  </div>
                </RemovableSlot>

                <RemovableSlot slotId="universityRollNo" label="Roll No." {...slotCommon}>
                  <div className="flex items-baseline flex-wrap leading-tight">
                    <span className="text-[#38335b] font-bold tracking-wide mr-2.5">
                      UNIVERSITY ROLL NO.:
                    </span>
                    <span className="text-[#c07f2b] font-extrabold tracking-wider">
                      {editField("classic-roll", "universityRollNo", data.universityRollNo, {
                        ghost: "24500124018",
                      })}
                    </span>
                  </div>
                </RemovableSlot>

                {visibleCustomFields.map((field) => (
                  <RemovableSlot
                    key={field.id}
                    slotId={`custom:${field.id}`}
                    label={field.label || "Field"}
                    {...slotCommon}
                  >
                    <div className="flex items-baseline flex-wrap leading-tight">
                      <span className="text-[#38335b] font-bold tracking-wide mr-2.5">
                        {editField(
                          `classic-cl-${field.id}`,
                          `customLabel:${field.id}`,
                          field.label,
                          { fallbackText: "FIELD" }
                        )}
                        :
                      </span>
                      <span className="text-[#c07f2b] font-extrabold tracking-wider">
                        {editField(
                          `classic-cv-${field.id}`,
                          `customValue:${field.id}`,
                          field.value,
                          { ghost: "ENTER VALUE" }
                        )}
                      </span>
                    </div>
                  </RemovableSlot>
                ))}

                <RemovableSlot slotId="course" label="Course" {...slotCommon}>
                  <div className="flex items-baseline flex-wrap leading-tight">
                    <span className="text-[#38335b] font-bold tracking-wide mr-2.5">
                      COURSE:
                    </span>
                    <span className="text-[#c07f2b] font-extrabold tracking-wider">
                      {editField("classic-course", "course", data.course, {
                        ghost: "B.TECH",
                      })}
                    </span>
                  </div>
                </RemovableSlot>

                <RemovableSlot slotId="stream" label="Stream" {...slotCommon}>
                  <div className="flex items-baseline flex-wrap leading-tight">
                    <span className="text-[#38335b] font-bold tracking-wide mr-2.5">
                      STREAM:
                    </span>
                    <span className="text-[#c07f2b] font-extrabold tracking-wider">
                      {editField("classic-stream", "stream", data.stream, {
                        ghost: "COMPUTER SCIENCE & ENGINEERING",
                      })}
                    </span>
                  </div>
                </RemovableSlot>

                <RemovableSlot slotId="semester" label="Semester" {...slotCommon}>
                  <div className="flex items-baseline flex-wrap leading-tight">
                    <span className="text-[#38335b] font-bold tracking-wide mr-2.5">
                      SEMESTER:
                    </span>
                    <span className="text-[#c07f2b] font-extrabold tracking-wider">
                      {editField("classic-sem", "semester", data.semester, {
                        ghost: "3RD SEMESTER",
                      })}
                    </span>
                  </div>
                </RemovableSlot>

                <RemovableSlot slotId="year" label="Year" {...slotCommon}>
                  <div className="flex items-baseline flex-wrap leading-tight">
                    <span className="text-[#38335b] font-bold tracking-wide mr-2.5">
                      YEAR:
                    </span>
                    <span className="text-[#c07f2b] font-extrabold tracking-wider">
                      {editField("classic-year", "year", data.year, {
                        ghost: "2ND YEAR",
                      })}
                    </span>
                  </div>
                </RemovableSlot>

                <RemovableSlot slotId="paperName" label="Paper Name" {...slotCommon}>
                  <div className="flex items-baseline flex-wrap leading-tight">
                    <span className="text-[#38335b] font-bold tracking-wide mr-2.5">
                      PAPER NAME:
                    </span>
                    <span className="text-[#c07f2b] font-extrabold tracking-wider">
                      {editField("classic-paper", "paperName", data.paperName, {
                        ghost: "DATA STRUCTURES & ALGORITHMS",
                        multiline: true,
                      })}
                    </span>
                  </div>
                </RemovableSlot>

                <RemovableSlot slotId="paperCode" label="Paper Code" {...slotCommon}>
                  <div className="flex items-baseline flex-wrap leading-tight">
                    <span className="text-[#38335b] font-bold tracking-wide mr-2.5">
                      PAPER CODE:
                    </span>
                    <span className="text-[#c07f2b] font-extrabold tracking-wider">
                      {editField("classic-code", "paperCode", data.paperCode, {
                        ghost: "PCC-CS301",
                      })}
                    </span>
                  </div>
                </RemovableSlot>

                <RemovableSlot slotId="session" label="Session" {...slotCommon}>
                  <div className="flex items-baseline flex-wrap leading-tight">
                    <span className="text-[#38335b] font-bold tracking-wide mr-2.5">
                      SESSION:
                    </span>
                    <span className="text-[#c07f2b] font-extrabold tracking-wider">
                      {editField("classic-session", "session", data.session, {
                        ghost: "2025-2026",
                      })}
                    </span>
                  </div>
                </RemovableSlot>
              </div>

              {/* Signatures & Dedicated Bottom-Left QR Safe Zone */}
              <div className="relative z-10 pt-2 space-y-3">
                {showSignatures && (
                  <RemovableSlot
                    slotId="signatures"
                    label="Signatures"
                    tier="section"
                    {...slotCommon}
                  >
                    <div className="grid grid-cols-2 gap-16 pt-3 pb-1">
                      <div className="border-t border-dashed border-slate-400 pt-1.5 text-center">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                          Student&apos;s Signature
                        </p>
                      </div>
                      <div className="border-t border-dashed border-slate-400 pt-1.5 text-center">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                          Teacher&apos;s Signature
                        </p>
                      </div>
                    </div>
                  </RemovableSlot>
                )}

                <SheetFooterWithQr
                  {...footerProps}
                  leftContent={
                    <div className="flex flex-col">
                      <span className="text-[9.5px] font-semibold tracking-wider text-slate-600 uppercase leading-tight">
                        {formatText(data.collegeName || DEFAULT_COLLEGE)}
                      </span>
                      <span className="text-[8.5px] tracking-widest text-slate-400 uppercase mt-0.5">
                        ACADEMIC SESSION{" "}
                        {editField("classic-ftr-sess", "session", data.session, {
                          ghost: "2025-2026",
                        })}
                      </span>
                    </div>
                  }
                />
              </div>
            </main>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TEMPLATE 2: MODERN ACADEMIC                                          */}
        {/* ==================================================================== */}
        {templateId === "modern" && (
          <div className="w-full h-full p-10 flex flex-col justify-between bg-white">
            <div>
              <RemovableSlot
                slotId="header"
                label="Header"
                tier="section"
                className="w-full"
                {...slotCommon}
              >
                <div className="h-2.5 w-full bg-[#1e1b4b] rounded-t-sm mb-5" />
                <div className="flex items-start justify-between gap-6 pb-4 border-b-2 border-slate-900">
                  <div className="flex items-center gap-3.5 flex-1 pr-2">
                    <RemovableSlot
                      slotId="logo"
                      label="Logo"
                      tier="leaf"
                      className="w-auto shrink-0"
                      {...slotCommon}
                    >
                      <div className="w-12 h-12 shrink-0">
                        <img
                          src={SANAKA_LOGO_PATH}
                          alt="Logo"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </RemovableSlot>
                    <div className="flex-1">
                      <h1 className="font-sans font-extrabold text-[19px] text-slate-900 tracking-tight uppercase leading-snug">
                        {editField("modern-college", "collegeName", data.collegeName, {
                          fallbackText: DEFAULT_COLLEGE,
                          multiline: true,
                        })}
                      </h1>
                      <p className="text-[10px] font-medium text-slate-500 mt-1 uppercase tracking-wider">
                        {editField("modern-aff", "affiliation", data.affiliation, {
                          fallbackText: DEFAULT_AFFILIATION,
                          multiline: true,
                        })}
                      </p>
                    </div>
                  </div>
                  <RemovableSlot
                    slotId="semester"
                    label="Sem Badge"
                    tier="leaf"
                    className="w-auto shrink-0"
                    {...slotCommon}
                  >
                    <div className="w-13 h-13 rounded-lg bg-[#1e1b4b] text-white flex flex-col items-center justify-center font-mono shrink-0">
                      <span className="text-[9px] text-amber-400 uppercase font-bold">SEM</span>
                      <span className="text-base font-extrabold">{shortSemester}</span>
                    </div>
                  </RemovableSlot>
                </div>
              </RemovableSlot>

              {(isVisible("paperName") || isVisible("paperCode")) && (
                <div className="mt-6 p-5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1.5">
                    <span>Subject</span>
                    {hasPaperCode && (
                      <RemovableSlot
                        slotId="paperCode"
                        label="Code"
                        tier="leaf"
                        className="w-auto"
                        {...slotCommon}
                      >
                        <span className="font-bold text-slate-800">
                          CODE:{" "}
                          {editField("modern-code", "paperCode", data.paperCode, {
                            ghost: "PCC-CS301",
                          })}
                        </span>
                      </RemovableSlot>
                    )}
                  </div>
                  <RemovableSlot slotId="paperName" label="Paper Name" {...slotCommon}>
                    <div className="text-[22px] font-extrabold text-slate-900 tracking-tight uppercase leading-tight">
                      {editField("modern-paper", "paperName", data.paperName, {
                        ghost: "DATA STRUCTURES & ALGORITHMS",
                        multiline: true,
                      })}
                    </div>
                  </RemovableSlot>
                </div>
              )}

              <div className={`mt-7 ${fontClass}`}>
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 mb-2 px-3">
                  Candidate &amp; Coursework Particulars
                </div>
                <div className="border-y border-slate-200 divide-y divide-slate-200">
                  <RemovableSlot slotId="studentName" label="Name" {...slotCommon}>
                    <div className="grid grid-cols-12 items-center py-3 px-3 text-[14px]">
                      <span className="col-span-5 font-bold uppercase tracking-wider text-slate-500 text-xs">
                        NAME
                      </span>
                      <div className="col-span-7 font-semibold text-slate-900">
                        {editField("modern-name", "studentName", data.studentName, {
                          ghost: "AARAV SHARMA",
                        })}
                      </div>
                    </div>
                  </RemovableSlot>

                  <RemovableSlot slotId="universityRollNo" label="Roll No." {...slotCommon}>
                    <div className="grid grid-cols-12 items-center py-3 px-3 text-[14px]">
                      <span className="col-span-5 font-bold uppercase tracking-wider text-slate-500 text-xs">
                        UNIVERSITY ROLL NO.
                      </span>
                      <div className="col-span-7 font-semibold font-mono text-slate-900">
                        {editField("modern-roll", "universityRollNo", data.universityRollNo, {
                          ghost: "24500124018",
                        })}
                      </div>
                    </div>
                  </RemovableSlot>

                  <RemovableSlot slotId="course" label="Course" {...slotCommon}>
                    <div className="grid grid-cols-12 items-center py-3 px-3 text-[14px]">
                      <span className="col-span-5 font-bold uppercase tracking-wider text-slate-500 text-xs">
                        COURSE
                      </span>
                      <div className="col-span-7 font-semibold text-slate-900">
                        {editField("modern-course", "course", data.course, {
                          ghost: "B.TECH",
                        })}
                      </div>
                    </div>
                  </RemovableSlot>

                  <RemovableSlot slotId="stream" label="Stream" {...slotCommon}>
                    <div className="grid grid-cols-12 items-center py-3 px-3 text-[14px]">
                      <span className="col-span-5 font-bold uppercase tracking-wider text-slate-500 text-xs">
                        STREAM
                      </span>
                      <div className="col-span-7 font-semibold text-slate-900">
                        {editField("modern-stream", "stream", data.stream, {
                          ghost: "COMPUTER SCIENCE & ENGINEERING",
                        })}
                      </div>
                    </div>
                  </RemovableSlot>

                  <RemovableSlot slotId="semester" label="Semester" {...slotCommon}>
                    <div className="grid grid-cols-12 items-center py-3 px-3 text-[14px]">
                      <span className="col-span-5 font-bold uppercase tracking-wider text-slate-500 text-xs">
                        SEMESTER
                      </span>
                      <div className="col-span-7 font-semibold text-slate-900">
                        {editField("modern-sem", "semester", data.semester, {
                          ghost: "3RD SEMESTER",
                        })}
                      </div>
                    </div>
                  </RemovableSlot>

                  <RemovableSlot slotId="year" label="Year" {...slotCommon}>
                    <div className="grid grid-cols-12 items-center py-3 px-3 text-[14px]">
                      <span className="col-span-5 font-bold uppercase tracking-wider text-slate-500 text-xs">
                        YEAR
                      </span>
                      <div className="col-span-7 font-semibold text-slate-900">
                        {editField("modern-year", "year", data.year, {
                          ghost: "2ND YEAR",
                        })}
                      </div>
                    </div>
                  </RemovableSlot>

                  <RemovableSlot slotId="session" label="Session" {...slotCommon}>
                    <div className="grid grid-cols-12 items-center py-3 px-3 text-[14px]">
                      <span className="col-span-5 font-bold uppercase tracking-wider text-slate-500 text-xs">
                        SESSION
                      </span>
                      <div className="col-span-7 font-semibold font-mono text-slate-900">
                        {editField("modern-session", "session", data.session, {
                          ghost: "2025-2026",
                        })}
                      </div>
                    </div>
                  </RemovableSlot>

                  {visibleCustomFields.map((field) => (
                    <RemovableSlot
                      key={field.id}
                      slotId={`custom:${field.id}`}
                      label={field.label || "Field"}
                      {...slotCommon}
                    >
                      <div className="grid grid-cols-12 items-center py-3 px-3 text-[14px]">
                        <span className="col-span-5 font-bold uppercase tracking-wider text-slate-500 text-xs">
                          {editField(
                            `modern-cl-${field.id}`,
                            `customLabel:${field.id}`,
                            field.label,
                            { fallbackText: "FIELD" }
                          )}
                        </span>
                        <div className="col-span-7 font-semibold text-slate-900">
                          {editField(
                            `modern-cv-${field.id}`,
                            `customValue:${field.id}`,
                            field.value,
                            { ghost: "ENTER VALUE" }
                          )}
                        </div>
                      </div>
                    </RemovableSlot>
                  ))}
                </div>
              </div>
            </div>

            {/* Signatures & Bottom-Left QR Safe Zone */}
            <div className="space-y-4">
              {showSignatures && (
                <RemovableSlot
                  slotId="signatures"
                  label="Signatures"
                  tier="section"
                  {...slotCommon}
                >
                  <div className="grid grid-cols-2 gap-12 pt-3 pb-2">
                    <div className="border-t-2 border-slate-900 pt-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Submitted By
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {editField("modern-sig-name", "studentName", data.studentName, {
                          ghost: "AARAV SHARMA",
                        })}
                      </p>
                    </div>
                    <div className="border-t-2 border-slate-900 pt-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Evaluated By
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Faculty Signature</p>
                    </div>
                  </div>
                </RemovableSlot>
              )}

              <SheetFooterWithQr
                {...footerProps}
                leftContent={
                  <div className="flex items-center gap-2 font-mono">
                    <span>
                      ACADEMIC SESSION{" "}
                      {editField("modern-ftr-sess", "session", data.session, {
                        ghost: "2025-2026",
                      })}
                    </span>
                    {isVisible("course") && (
                      <>
                        <span>•</span>
                        <span>
                          {editField("modern-ftr-course", "course", data.course, {
                            ghost: "B.TECH",
                          })}
                        </span>
                      </>
                    )}
                  </div>
                }
              />
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TEMPLATE 3: LAB REPORT                                               */}
        {/* ==================================================================== */}
        {templateId === "lab" && (
          <div className="w-full h-full p-8 flex flex-col justify-between bg-white relative">
            <div className="absolute inset-4 border-2 border-slate-900 pointer-events-none" />
            <div className="absolute inset-5 border border-dashed border-slate-400 pointer-events-none" />

            <div className="relative z-10 pt-4 px-5 space-y-5">
              <RemovableSlot
                slotId="header"
                label="Header"
                tier="section"
                className="w-full"
                {...slotCommon}
              >
                <div className="flex items-center justify-center gap-4 mb-2">
                  <RemovableSlot
                    slotId="logo"
                    label="Logo"
                    tier="leaf"
                    className="w-auto shrink-0"
                    {...slotCommon}
                  >
                    <div className="w-16 h-16">
                      <img
                        src={SANAKA_LOGO_PATH}
                        alt="Logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </RemovableSlot>
                  <div className="text-left flex-1">
                    <h1 className="text-slate-900 font-black text-[16px] leading-tight uppercase font-chakra">
                      {editField("lab-college", "collegeName", data.collegeName, {
                        fallbackText: DEFAULT_COLLEGE,
                        multiline: true,
                      })}
                    </h1>
                    <p className="text-[10px] text-slate-600 font-bold uppercase mt-0.5">
                      {editField("lab-aff", "affiliation", data.affiliation, {
                        fallbackText: "AFFILIATED TO MAKAUT, WEST BENGAL",
                      })}
                    </p>
                    {isVisible("stream") && (
                      <RemovableSlot
                        slotId="stream"
                        label="Department"
                        tier="leaf"
                        inlineSlot
                        {...slotCommon}
                      >
                        <p className="text-[10px] text-amber-700 font-extrabold uppercase">
                          DEPARTMENT OF{" "}
                          {editField("lab-stream", "stream", data.stream, {
                            ghost: "COMPUTER SCIENCE & ENGINEERING",
                          })}
                        </p>
                      </RemovableSlot>
                    )}
                  </div>
                </div>
              </RemovableSlot>

              <RemovableSlot
                slotId="titleBanner"
                label="Title Banner"
                tier="section"
                {...slotCommon}
              >
                <div className="border-y-2 border-slate-900 py-2 bg-slate-50 text-center">
                  <h2 className="text-slate-900 font-black text-[15px] tracking-widest uppercase font-ui">
                    LABORATORY REPORT
                  </h2>
                </div>
              </RemovableSlot>

              {/* Lab Info Cards */}
              <div className="space-y-4">
                <div className="border border-slate-300 rounded-lg p-4 bg-white space-y-2.5 text-[13px]">
                  <RemovableSlot slotId="paperName" label="Subject" {...slotCommon}>
                    <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5 gap-3">
                      <span className="font-bold text-slate-700 uppercase text-xs shrink-0">
                        Subject:
                      </span>
                      <span className="font-bold text-slate-900 uppercase font-chakra text-sm text-right">
                        {editField("lab-paper", "paperName", data.paperName, {
                          ghost: "DATA STRUCTURES & ALGORITHMS",
                        })}
                      </span>
                    </div>
                  </RemovableSlot>
                  <RemovableSlot slotId="paperCode" label="Code" {...slotCommon}>
                    <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5 gap-3">
                      <span className="font-bold text-slate-700 uppercase text-xs">
                        Paper Code:
                      </span>
                      <span className="font-mono font-semibold text-slate-900">
                        {editField("lab-code", "paperCode", data.paperCode, {
                          ghost: "PCC-CS301",
                        })}
                      </span>
                    </div>
                  </RemovableSlot>
                  <RemovableSlot slotId="session" label="Session" {...slotCommon}>
                    <div className="flex justify-between items-baseline gap-3">
                      <span className="font-bold text-slate-700 uppercase text-xs">Session:</span>
                      <span className="font-mono text-slate-900">
                        {editField("lab-session", "session", data.session, {
                          ghost: "2025-2026",
                        })}
                      </span>
                    </div>
                  </RemovableSlot>
                </div>

                <div className="border border-slate-300 rounded-lg p-4 bg-white space-y-2.5 text-[13px]">
                  <RemovableSlot slotId="studentName" label="Name" {...slotCommon}>
                    <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5 gap-3">
                      <span className="font-bold text-slate-700 uppercase text-xs">
                        Student Name:
                      </span>
                      <span className="font-bold text-slate-900 uppercase">
                        {editField("lab-name", "studentName", data.studentName, {
                          ghost: "AARAV SHARMA",
                        })}
                      </span>
                    </div>
                  </RemovableSlot>
                  <RemovableSlot slotId="universityRollNo" label="Roll No." {...slotCommon}>
                    <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5 gap-3">
                      <span className="font-bold text-slate-700 uppercase text-xs">Roll No.:</span>
                      <span className="font-mono font-bold text-slate-900">
                        {editField("lab-roll", "universityRollNo", data.universityRollNo, {
                          ghost: "24500124018",
                        })}
                      </span>
                    </div>
                  </RemovableSlot>
                  {(isVisible("course") || isVisible("semester")) && (
                    <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-1.5">
                      <RemovableSlot slotId="course" label="Course" {...slotCommon}>
                        <div className="flex justify-between gap-2">
                          <span className="font-bold text-slate-700 uppercase text-xs">
                            Course:
                          </span>
                          <span className="font-medium">
                            {editField("lab-course", "course", data.course, {
                              ghost: "B.TECH",
                            })}
                          </span>
                        </div>
                      </RemovableSlot>
                      <RemovableSlot slotId="semester" label="Semester" {...slotCommon}>
                        <div className="flex justify-between gap-2">
                          <span className="font-bold text-slate-700 uppercase text-xs">
                            Semester:
                          </span>
                          <span className="font-medium">
                            {editField("lab-sem", "semester", data.semester, {
                              ghost: "3RD SEMESTER",
                            })}
                          </span>
                        </div>
                      </RemovableSlot>
                    </div>
                  )}
                  <RemovableSlot slotId="year" label="Year" {...slotCommon}>
                    <div className="flex justify-between items-baseline">
                      <span className="font-bold text-slate-700 uppercase text-xs">Year:</span>
                      <span className="font-medium">
                        {editField("lab-year", "year", data.year, {
                          ghost: "2ND YEAR",
                        })}
                      </span>
                    </div>
                  </RemovableSlot>
                  {visibleCustomFields.map((field) => (
                    <RemovableSlot
                      key={field.id}
                      slotId={`custom:${field.id}`}
                      label={field.label || "Field"}
                      {...slotCommon}
                    >
                      <div className="flex justify-between items-baseline border-t border-slate-100 pt-1.5 gap-3">
                        <span className="font-bold text-slate-700 uppercase text-xs">
                          {editField(
                            `lab-cl-${field.id}`,
                            `customLabel:${field.id}`,
                            field.label,
                            { fallbackText: "FIELD" }
                          )}
                          :
                        </span>
                        <span className="font-semibold text-slate-900 uppercase">
                          {editField(
                            `lab-cv-${field.id}`,
                            `customValue:${field.id}`,
                            field.value,
                            { ghost: "ENTER VALUE" }
                          )}
                        </span>
                      </div>
                    </RemovableSlot>
                  ))}
                </div>
              </div>
            </div>

            {/* Marks Table & Dedicated Bottom-Left QR Safe Zone */}
            <div className="relative z-10 px-5 pb-3 space-y-3">
              {showMarksTable && (
                <RemovableSlot
                  slotId="marksTable"
                  label="Marks Table"
                  tier="section"
                  {...slotCommon}
                >
                  <table className="w-full border-collapse border border-slate-900 text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 text-slate-900">
                        <th className="border border-slate-900 p-2 text-center font-bold">
                          Performance Date
                        </th>
                        <th className="border border-slate-900 p-2 text-center font-bold">
                          Submission Date
                        </th>
                        <th className="border border-slate-900 p-2 text-center font-bold">
                          Marks Awarded
                        </th>
                        <th className="border border-slate-900 p-2 text-center font-bold">
                          Faculty Signature
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="h-14">
                        <td className="border border-slate-900 p-2 text-center text-slate-400">
                          ___ / ___ / 20__
                        </td>
                        <td className="border border-slate-900 p-2 text-center text-slate-400">
                          ___ / ___ / 20__
                        </td>
                        <td className="border border-slate-900 p-2 text-center font-bold text-slate-800">
                          [ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 10 ]
                        </td>
                        <td className="border border-slate-900 p-2 text-center text-slate-400 align-bottom pb-1">
                          Sign: _________
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </RemovableSlot>
              )}

              <SheetFooterWithQr
                {...footerProps}
                leftContent={
                  <span className="font-mono block">
                    LAB RECORD • ACADEMIC SESSION{" "}
                    {editField("lab-ftr-sess", "session", data.session, {
                      ghost: "2025-2026",
                    })}
                  </span>
                }
              />
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TEMPLATE 4: FORMAL SEAL                                              */}
        {/* ==================================================================== */}
        {templateId === "minimal" && (
          <div className="w-full h-full p-8 flex flex-col justify-between bg-white relative">
            <div className="w-full h-full border-2 border-slate-900 p-2">
              <div className="w-full h-full border border-slate-300 p-8 flex flex-col justify-between">
                <div className="text-center flex flex-col items-center">
                  <RemovableSlot
                    slotId="logo"
                    label="Logo"
                    tier="leaf"
                    className="w-auto"
                    {...slotCommon}
                  >
                    <div className="w-18 h-18 mb-3">
                      <img
                        src={SANAKA_LOGO_PATH}
                        alt="Crest"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </RemovableSlot>
                  <RemovableSlot
                    slotId="header"
                    label="Header"
                    tier="section"
                    className="w-full"
                    {...slotCommon}
                  >
                    <h1 className="font-serif font-bold text-xl text-slate-900 tracking-wide uppercase leading-tight">
                      {editField("min-college", "collegeName", data.collegeName, {
                        fallbackText: DEFAULT_COLLEGE,
                        multiline: true,
                        inputClassName: "text-center",
                      })}
                    </h1>
                    <p className="text-[10px] font-semibold text-slate-600 tracking-wider uppercase mt-1">
                      {editField("min-aff", "affiliation", data.affiliation, {
                        fallbackText: "AFFILIATED TO MAKAUT",
                        inputClassName: "text-center",
                      })}
                    </p>
                  </RemovableSlot>
                  <div className="w-40 h-[1px] bg-slate-400 my-4" />
                </div>

                <div className="my-auto py-3 space-y-5">
                  {(isVisible("paperName") || isVisible("paperCode")) &&
                    (Boolean(data.paperName?.trim() || data.paperCode?.trim()) ||
                      !isExportCanvas) && (
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-center">
                      {hasPaperCode && isVisible("paperCode") && (
                        <RemovableSlot slotId="paperCode" label="Code" {...slotCommon}>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block mb-0.5">
                            CODE:{" "}
                            {editField("min-code", "paperCode", data.paperCode, {
                              ghost: "PCC-CS301",
                              inputClassName: "text-center",
                            })}
                          </span>
                        </RemovableSlot>
                      )}
                      <RemovableSlot slotId="paperName" label="Paper Name" {...slotCommon}>
                        <h2 className="font-serif font-bold text-lg text-slate-900 uppercase">
                          {editField("min-paper", "paperName", data.paperName, {
                            ghost: "DATA STRUCTURES & ALGORITHMS",
                            multiline: true,
                            inputClassName: "text-center",
                          })}
                        </h2>
                      </RemovableSlot>
                    </div>
                  )}

                  <div className={`space-y-3 ${fontClass}`}>
                    <RemovableSlot slotId="studentName" label="Name" {...slotCommon}>
                      <div className="flex justify-between items-baseline border-b border-dashed border-slate-300 pb-1.5 text-[13.5px]">
                        <span className="font-bold text-slate-700 uppercase">Student Name:</span>
                        <span className="font-semibold text-slate-900 uppercase">
                          {editField("min-name", "studentName", data.studentName, {
                            ghost: "AARAV SHARMA",
                          })}
                        </span>
                      </div>
                    </RemovableSlot>
                    <RemovableSlot slotId="universityRollNo" label="Roll No." {...slotCommon}>
                      <div className="flex justify-between items-baseline border-b border-dashed border-slate-300 pb-1.5 text-[13.5px]">
                        <span className="font-bold text-slate-700 uppercase">Roll No:</span>
                        <span className="font-mono font-bold text-slate-900">
                          {editField("min-roll", "universityRollNo", data.universityRollNo, {
                            ghost: "24500124018",
                          })}
                        </span>
                      </div>
                    </RemovableSlot>
                    {(isVisible("course") || isVisible("stream")) && (
                      <div className="flex justify-between items-baseline border-b border-dashed border-slate-300 pb-1.5 text-[13.5px] gap-2">
                        <span className="font-bold text-slate-700 uppercase shrink-0">
                          Course &amp; Stream:
                        </span>
                        <span className="font-semibold text-slate-900 uppercase text-right flex flex-wrap justify-end items-baseline gap-x-1">
                          <RemovableSlot
                            slotId="course"
                            label="Course"
                            inlineSlot
                            {...slotCommon}
                          >
                            <span>
                              {editField("min-course", "course", data.course, {
                                ghost: "B.TECH",
                              })}
                            </span>
                          </RemovableSlot>
                          {isVisible("course") && isVisible("stream") && <span>-</span>}
                          <RemovableSlot
                            slotId="stream"
                            label="Stream"
                            inlineSlot
                            {...slotCommon}
                          >
                            <span>
                              {editField("min-stream", "stream", data.stream, {
                                ghost: "COMPUTER SCIENCE & ENGINEERING",
                              })}
                            </span>
                          </RemovableSlot>
                        </span>
                      </div>
                    )}
                    {(isVisible("semester") || isVisible("year")) && (
                      <div className="flex justify-between items-baseline border-b border-dashed border-slate-300 pb-1.5 text-[13.5px] gap-2">
                        <span className="font-bold text-slate-700 uppercase shrink-0">
                          Semester &amp; Year:
                        </span>
                        <span className="font-semibold text-slate-900 uppercase text-right flex flex-wrap justify-end items-baseline gap-x-1.5">
                          <RemovableSlot
                            slotId="semester"
                            label="Semester"
                            inlineSlot
                            {...slotCommon}
                          >
                            <span>
                              {editField("min-sem", "semester", data.semester, {
                                ghost: "3RD SEMESTER",
                              })}
                            </span>
                          </RemovableSlot>
                          {isVisible("semester") && isVisible("year") && <span>•</span>}
                          <RemovableSlot slotId="year" label="Year" inlineSlot {...slotCommon}>
                            <span>
                              {editField("min-year", "year", data.year, {
                                ghost: "2ND YEAR",
                              })}
                            </span>
                          </RemovableSlot>
                        </span>
                      </div>
                    )}
                    <RemovableSlot slotId="session" label="Session" {...slotCommon}>
                      <div className="flex justify-between items-baseline border-b border-dashed border-slate-300 pb-1.5 text-[13.5px]">
                        <span className="font-bold text-slate-700 uppercase">Session:</span>
                        <span className="font-mono font-semibold text-slate-900">
                          {editField("min-session", "session", data.session, {
                            ghost: "2025-2026",
                          })}
                        </span>
                      </div>
                    </RemovableSlot>
                    {visibleCustomFields.map((field) => (
                      <RemovableSlot
                        key={field.id}
                        slotId={`custom:${field.id}`}
                        label={field.label || "Field"}
                        {...slotCommon}
                      >
                        <div className="flex justify-between items-baseline border-b border-dashed border-slate-300 pb-1.5 text-[13.5px]">
                          <span className="font-bold text-slate-700 uppercase">
                            {editField(
                              `min-cl-${field.id}`,
                              `customLabel:${field.id}`,
                              field.label,
                              { fallbackText: "FIELD" }
                            )}
                            :
                          </span>
                          <span className="font-semibold text-slate-900 uppercase">
                            {editField(
                              `min-cv-${field.id}`,
                              `customValue:${field.id}`,
                              field.value,
                              { ghost: "ENTER VALUE" }
                            )}
                          </span>
                        </div>
                      </RemovableSlot>
                    ))}
                  </div>
                </div>

                {/* Signatures & Dedicated Bottom-Left QR Safe Zone */}
                <div className="space-y-4">
                  {showSignatures && (
                    <RemovableSlot
                      slotId="signatures"
                      label="Signatures"
                      tier="section"
                      {...slotCommon}
                    >
                      <div className="grid grid-cols-2 gap-16 pt-3 pb-1">
                        <div className="border-t border-slate-900 pt-1 text-center">
                          <p className="text-xs font-semibold uppercase text-slate-800">
                            Student Signature
                          </p>
                        </div>
                        <div className="border-t border-slate-900 pt-1 text-center">
                          <p className="text-xs font-semibold uppercase text-slate-800">
                            Faculty Signature
                          </p>
                        </div>
                      </div>
                    </RemovableSlot>
                  )}

                  <SheetFooterWithQr
                    {...footerProps}
                    leftContent={
                      <span className="font-serif block">
                        ACADEMIC SESSION{" "}
                        {editField("min-ftr-sess", "session", data.session, {
                          ghost: "2025-2026",
                        })}
                      </span>
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TEMPLATE 5: TECHNICAL GRID                                           */}
        {/* ==================================================================== */}
        {templateId === "technical" && (
          <div className="w-full h-full p-8 flex flex-col justify-between bg-white relative font-mono">
            <div className="w-full h-full border-2 border-slate-800 p-5 flex flex-col justify-between relative">
              <span className="absolute -top-2 -left-2 text-sm font-bold text-slate-800">+</span>
              <span className="absolute -top-2 -right-2 text-sm font-bold text-slate-800">+</span>
              <span className="absolute -bottom-2 -left-2 text-sm font-bold text-slate-800">+</span>
              <span className="absolute -bottom-2 -right-2 text-sm font-bold text-slate-800">+</span>

              <div>
                <RemovableSlot
                  slotId="header"
                  label="Header"
                  tier="section"
                  className="w-full"
                  {...slotCommon}
                >
                  <div className="flex items-center justify-between border-b-2 border-slate-800 pb-2.5 gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <RemovableSlot
                        slotId="logo"
                        label="Logo"
                        tier="leaf"
                        className="w-auto shrink-0"
                        {...slotCommon}
                      >
                        <div className="w-10 h-10 shrink-0">
                          <img
                            src={SANAKA_LOGO_PATH}
                            alt="Crest"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </RemovableSlot>
                      <div className="flex-1 min-w-0">
                        <h1 className="text-xs font-bold uppercase text-slate-900">
                          {editField("tech-college", "collegeName", data.collegeName, {
                            fallbackText: DEFAULT_COLLEGE,
                          })}
                        </h1>
                        {isVisible("stream") && (
                          <p className="text-[10px] text-slate-500 uppercase">
                            DEPARTMENT OF{" "}
                            {editField("tech-hdr-stream", "stream", data.stream, {
                              ghost: "COMPUTER SCIENCE & ENGINEERING",
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                    {hasPaperCode && (
                      <RemovableSlot
                        slotId="paperCode"
                        label="Code"
                        tier="leaf"
                        className="w-auto shrink-0"
                        {...slotCommon}
                      >
                        <span className="px-2 py-0.5 bg-slate-900 text-white text-[10px] font-bold inline-block">
                          {editField("tech-code", "paperCode", data.paperCode, {
                            ghost: "PCC-CS301",
                          })}
                        </span>
                      </RemovableSlot>
                    )}
                  </div>
                </RemovableSlot>

                <RemovableSlot slotId="paperName" label="Subject" {...slotCommon}>
                  <div className="mt-4 border-2 border-slate-800 p-3 bg-slate-50">
                    <span className="text-[10px] text-slate-500 uppercase block mb-0.5">
                      SUBJECT
                    </span>
                    <div className="text-base font-black text-slate-900 uppercase">
                      {editField("tech-paper", "paperName", data.paperName, {
                        ghost: "DATA STRUCTURES & ALGORITHMS",
                        multiline: true,
                      })}
                    </div>
                  </div>
                </RemovableSlot>
              </div>

              {/* Blueprint Matrix Grid (CSS Grid rows matching technical table proportions) */}
              <div className="my-auto py-2">
                <div className="w-full text-xs border border-slate-800 divide-y divide-slate-800">
                  <RemovableSlot slotId="studentName" label="Name" {...slotCommon}>
                    <div className="grid grid-cols-12">
                      <div className="col-span-4 p-2.5 font-bold bg-slate-100 border-r border-slate-800 uppercase">
                        NAME
                      </div>
                      <div className="col-span-8 p-2.5 uppercase">
                        {editField("tech-name", "studentName", data.studentName, {
                          ghost: "AARAV SHARMA",
                        })}
                      </div>
                    </div>
                  </RemovableSlot>

                  <RemovableSlot slotId="universityRollNo" label="Roll No." {...slotCommon}>
                    <div className="grid grid-cols-12">
                      <div className="col-span-4 p-2.5 font-bold bg-slate-100 border-r border-slate-800 uppercase">
                        ROLL NO.
                      </div>
                      <div className="col-span-8 p-2.5 font-bold">
                        {editField("tech-roll", "universityRollNo", data.universityRollNo, {
                          ghost: "24500124018",
                        })}
                      </div>
                    </div>
                  </RemovableSlot>

                  {(isVisible("course") || isVisible("stream")) && (
                    <div className="grid grid-cols-12">
                      <div className="col-span-4 p-2.5 font-bold bg-slate-100 border-r border-slate-800 uppercase">
                        COURSE &amp; STREAM
                      </div>
                      <div className="col-span-8 p-2.5 uppercase flex flex-wrap items-baseline gap-x-1">
                        <RemovableSlot
                          slotId="course"
                          label="Course"
                          inlineSlot
                          {...slotCommon}
                        >
                          <span>
                            {editField("tech-course", "course", data.course, {
                              ghost: "B.TECH",
                            })}
                          </span>
                        </RemovableSlot>
                        {isVisible("course") && isVisible("stream") && <span>-</span>}
                        <RemovableSlot
                          slotId="stream"
                          label="Stream"
                          inlineSlot
                          {...slotCommon}
                        >
                          <span>
                            {editField("tech-stream", "stream", data.stream, {
                              ghost: "COMPUTER SCIENCE & ENGINEERING",
                            })}
                          </span>
                        </RemovableSlot>
                      </div>
                    </div>
                  )}

                  {(isVisible("semester") || isVisible("year")) && (
                    <div className="grid grid-cols-12">
                      <div className="col-span-4 p-2.5 font-bold bg-slate-100 border-r border-slate-800 uppercase">
                        SEMESTER &amp; YEAR
                      </div>
                      <div className="col-span-8 p-2.5 uppercase flex flex-wrap items-baseline gap-x-1.5">
                        <RemovableSlot
                          slotId="semester"
                          label="Semester"
                          inlineSlot
                          {...slotCommon}
                        >
                          <span>
                            {editField("tech-sem", "semester", data.semester, {
                              ghost: "3RD SEMESTER",
                            })}
                          </span>
                        </RemovableSlot>
                        {isVisible("semester") && isVisible("year") && <span>•</span>}
                        <RemovableSlot slotId="year" label="Year" inlineSlot {...slotCommon}>
                          <span>
                            {editField("tech-year", "year", data.year, {
                              ghost: "2ND YEAR",
                            })}
                          </span>
                        </RemovableSlot>
                      </div>
                    </div>
                  )}

                  <RemovableSlot slotId="session" label="Session" {...slotCommon}>
                    <div className="grid grid-cols-12">
                      <div className="col-span-4 p-2.5 font-bold bg-slate-100 border-r border-slate-800 uppercase">
                        SESSION
                      </div>
                      <div className="col-span-8 p-2.5">
                        {editField("tech-session", "session", data.session, {
                          ghost: "2025-2026",
                        })}
                      </div>
                    </div>
                  </RemovableSlot>

                  {visibleCustomFields.map((field) => (
                    <RemovableSlot
                      key={field.id}
                      slotId={`custom:${field.id}`}
                      label={field.label || "Field"}
                      {...slotCommon}
                    >
                      <div className="grid grid-cols-12">
                        <div className="col-span-4 p-2.5 font-bold bg-slate-100 border-r border-slate-800 uppercase">
                          {editField(
                            `tech-cl-${field.id}`,
                            `customLabel:${field.id}`,
                            field.label,
                            { fallbackText: "FIELD" }
                          )}
                        </div>
                        <div className="col-span-8 p-2.5 uppercase">
                          {editField(
                            `tech-cv-${field.id}`,
                            `customValue:${field.id}`,
                            field.value,
                            { ghost: "ENTER VALUE" }
                          )}
                        </div>
                      </div>
                    </RemovableSlot>
                  ))}
                </div>
              </div>

              {/* Signatures & Dedicated Bottom-Left QR Safe Zone */}
              <div className="space-y-4">
                {showSignatures && (
                  <RemovableSlot
                    slotId="signatures"
                    label="Signatures"
                    tier="section"
                    {...slotCommon}
                  >
                    <div className="grid grid-cols-2 gap-8 pt-2">
                      <div className="border-t border-slate-800 pt-1 text-center text-[10px]">
                        STUDENT SIGNATURE
                      </div>
                      <div className="border-t border-slate-800 pt-1 text-center text-[10px]">
                        FACULTY SIGNATURE
                      </div>
                    </div>
                  </RemovableSlot>
                )}

                <SheetFooterWithQr
                  {...footerProps}
                  leftContent={
                    <span className="block">
                      {isVisible("course")
                        ? editField("tech-ftr-course", "course", data.course, {
                            ghost: "B.TECH",
                          })
                        : ""}{" "}
                      {isVisible("course") && isVisible("session") ? "• " : ""}
                      ACADEMIC SESSION{" "}
                      {editField("tech-ftr-sess", "session", data.session, {
                        ghost: "2025-2026",
                      })}
                    </span>
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TEMPLATE 6: PROJECT REPORT                                           */}
        {/* ==================================================================== */}
        {templateId === "executive" && (
          <div className="w-full h-full flex flex-col justify-between bg-white relative">
            <RemovableSlot
              slotId="header"
              label="Header"
              tier="section"
              className="w-full"
              {...slotCommon}
            >
              <div className="w-full bg-[#1e1b4b] text-white pt-7 pb-11 px-8 text-center relative shadow-sm">
                <div className="w-full h-1 bg-[#d97706] absolute bottom-0 left-0" />
                <h1 className="text-white font-black text-[18px] leading-tight tracking-tight uppercase font-chakra">
                  {editField("exec-college", "collegeName", data.collegeName, {
                    fallbackText: DEFAULT_COLLEGE,
                    multiline: true,
                    inputClassName: "text-center bg-indigo-900/70 text-white border-amber-400",
                  })}
                </h1>
                <p className="text-slate-300 font-semibold text-[10.5px] uppercase mt-1">
                  {editField("exec-aff", "affiliation", data.affiliation, {
                    fallbackText: "AFFILIATED TO MAKAUT, WEST BENGAL",
                    inputClassName: "text-center bg-indigo-900/70 text-white border-amber-400",
                  })}
                </p>
              </div>
            </RemovableSlot>

            <div className="w-full flex justify-center -mt-9 relative z-20 pointer-events-none">
              <RemovableSlot
                slotId="logo"
                label="Logo"
                tier="leaf"
                className="w-auto inline-flex pointer-events-auto"
                {...slotCommon}
              >
                <div className="w-20 h-20 rounded-full bg-white p-2 shadow-md border border-slate-200">
                  <img
                    src={SANAKA_LOGO_PATH}
                    alt="Crest"
                    className="w-full h-full object-contain"
                  />
                </div>
              </RemovableSlot>
            </div>

            {/* Centered Framed Project Title Section */}
            <div className="px-10 my-auto">
              <div className="border-y border-slate-200 py-8 px-6 text-center space-y-3 max-w-xl mx-auto">
                <RemovableSlot
                  slotId="titleBanner"
                  label="Title Banner"
                  tier="section"
                  {...slotCommon}
                >
                  <span className="text-[11px] font-bold tracking-[0.2em] text-amber-700 uppercase block">
                    PROJECT REPORT
                  </span>
                </RemovableSlot>
                <RemovableSlot slotId="paperName" label="Project Title" {...slotCommon}>
                  <h2 className="text-[24px] font-black text-slate-900 uppercase font-chakra tracking-tight leading-snug">
                    {editField("exec-paper", "paperName", data.paperName, {
                      ghost: "DATA STRUCTURES & ALGORITHMS",
                      multiline: true,
                      inputClassName: "text-center",
                    })}
                  </h2>
                </RemovableSlot>
                {hasPaperCode && (
                  <RemovableSlot
                    slotId="paperCode"
                    label="Code"
                    tier="leaf"
                    inlineSlot
                    {...slotCommon}
                  >
                    <span className="inline-block px-3 py-1 bg-slate-100 rounded text-xs font-mono font-bold text-slate-700 uppercase">
                      {editField("exec-code", "paperCode", data.paperCode, {
                        ghost: "PCC-CS301",
                        inputClassName: "text-center",
                      })}
                    </span>
                  </RemovableSlot>
                )}
                {(isVisible("course") || isVisible("stream")) && (
                  <div className="pt-2 text-xs text-slate-500 uppercase tracking-wider flex flex-wrap items-baseline justify-center gap-x-1">
                    <span>Submitted in partial fulfillment for</span>
                    <RemovableSlot
                      slotId="course"
                      label="Course"
                      inlineSlot
                      {...slotCommon}
                    >
                      <span>
                        {editField("exec-course", "course", data.course, {
                          ghost: "B.TECH",
                        })}
                      </span>
                    </RemovableSlot>
                    {isVisible("stream") && (
                      <>
                        <span>in</span>
                        <RemovableSlot
                          slotId="stream"
                          label="Stream"
                          inlineSlot
                          {...slotCommon}
                        >
                          <span>
                            {editField("exec-stream", "stream", data.stream, {
                              ghost: "COMPUTER SCIENCE & ENGINEERING",
                            })}
                          </span>
                        </RemovableSlot>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Light Submitted-By Block + Dedicated Bottom-Left QR Safe Zone */}
            <div>
              <div className="px-10 pt-5 pb-4 bg-slate-50 border-t border-slate-200 space-y-4">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <span className="text-[10.5px] font-bold text-slate-500 uppercase block">
                      SUBMITTED BY:
                    </span>
                    <RemovableSlot slotId="studentName" label="Name" {...slotCommon}>
                      <div className="text-[16px] font-black text-slate-900 uppercase font-chakra">
                        {editField("exec-name", "studentName", data.studentName, {
                          ghost: "AARAV SHARMA",
                        })}
                      </div>
                    </RemovableSlot>
                    <RemovableSlot slotId="universityRollNo" label="Roll No." {...slotCommon}>
                      <div className="text-xs text-slate-700 font-mono">
                        {editField("exec-roll", "universityRollNo", data.universityRollNo, {
                          ghost: "24500124018",
                        })}
                      </div>
                    </RemovableSlot>
                    {(isVisible("semester") || isVisible("year")) && (
                      <div className="text-xs text-slate-500 flex flex-wrap items-baseline gap-x-1.5">
                        <RemovableSlot
                          slotId="semester"
                          label="Semester"
                          inlineSlot
                          {...slotCommon}
                        >
                          <span>
                            {editField("exec-sem", "semester", data.semester, {
                              ghost: "3RD SEMESTER",
                            })}
                          </span>
                        </RemovableSlot>
                        {isVisible("semester") && isVisible("year") && <span>•</span>}
                        <RemovableSlot slotId="year" label="Year" inlineSlot {...slotCommon}>
                          <span>
                            {editField("exec-year", "year", data.year, {
                              ghost: "2ND YEAR",
                            })}
                          </span>
                        </RemovableSlot>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 text-right">
                    <span className="text-[10.5px] font-bold text-slate-500 uppercase block">
                      DEPARTMENT:
                    </span>
                    <RemovableSlot slotId="stream" label="Department" {...slotCommon}>
                      <div className="text-xs font-bold text-slate-800 uppercase">
                        Department of{" "}
                        {editField("exec-dept-stream", "stream", data.stream, {
                          ghost: "COMPUTER SCIENCE & ENGINEERING",
                        })}
                      </div>
                    </RemovableSlot>
                    <RemovableSlot slotId="session" label="Session" {...slotCommon}>
                      <div className="text-xs text-slate-500">
                        Session:{" "}
                        {editField("exec-session", "session", data.session, {
                          ghost: "2025-2026",
                        })}
                      </div>
                    </RemovableSlot>
                    {visibleCustomFields.map((field) => (
                      <RemovableSlot
                        key={field.id}
                        slotId={`custom:${field.id}`}
                        label={field.label || "Field"}
                        {...slotCommon}
                      >
                        <div className="text-[11px] text-slate-600 uppercase">
                          <span className="font-semibold">
                            {editField(
                              `exec-cl-${field.id}`,
                              `customLabel:${field.id}`,
                              field.label,
                              { fallbackText: "FIELD" }
                            )}
                            :
                          </span>{" "}
                          {editField(
                            `exec-cv-${field.id}`,
                            `customValue:${field.id}`,
                            field.value,
                            { ghost: "ENTER VALUE" }
                          )}
                        </div>
                      </RemovableSlot>
                    ))}
                  </div>
                </div>

                {/* Safe-Zone Signatures + Bottom-Right QR Row cleanly above dark bottom strip */}
                {(isVisible("qrWatermark") || showSignatures) && (
                  <div className="flex items-end justify-between gap-8 pt-2 border-t border-slate-200/80">
                    {showSignatures && (
                      <RemovableSlot
                        slotId="signatures"
                        label="Signatures"
                        tier="section"
                        className="flex-1"
                        {...slotCommon}
                      >
                        <div className="grid grid-cols-2 gap-10 pt-3">
                          <div className="border-t border-slate-400 pt-1 text-center text-[10px] font-semibold uppercase text-slate-600">
                            Student Signature
                          </div>
                          <div className="border-t border-slate-400 pt-1 text-center text-[10px] font-semibold uppercase text-slate-600">
                            Guide / Faculty Signature
                          </div>
                        </div>
                      </RemovableSlot>
                    )}
                    <RemovableSlot
                      slotId="qrWatermark"
                      label="QR Code"
                      tier="leaf"
                      className="w-auto shrink-0"
                      {...slotCommon}
                    >
                      <div className="flex items-center gap-2.5 shrink-0 opacity-65">
                        <div className="flex flex-col items-end leading-tight text-right">
                          <span className="text-[7px] uppercase tracking-widest text-slate-500">
                            CREATE YOURS AT
                          </span>
                          <span className="text-[8.5px] font-mono font-semibold text-slate-700">
                            covercraft.ceimran.in
                          </span>
                        </div>
                        <div className="bg-white/90 p-1 rounded border border-slate-200/70">
                          <CanvasQrWatermark
                            url={SITE_QR_URL}
                            size={56}
                            color="#334155"
                            opacity={1}
                            showCaption={false}
                            layout="vertical"
                          />
                        </div>
                      </div>
                    </RemovableSlot>
                  </div>
                )}
              </div>

              <RemovableSlot
                slotId="footer"
                label="Footer"
                tier="section"
                className="w-full"
                {...slotCommon}
              >
                <div className="w-full bg-slate-900 text-white py-2.5 px-8 flex justify-between items-center text-[10px] uppercase">
                  <span>{formatText(data.collegeName || "SANAKA GROUP OF INSTITUTIONS")}</span>
                  <span>
                    {isVisible("course")
                      ? editField("exec-ftr-course", "course", data.course, {
                          ghost: "B.TECH",
                        })
                      : ""}
                  </span>
                </div>
              </RemovableSlot>
            </div>
          </div>
        )}
      </div>
    );
  }
);

FrontPageCanvasInner.displayName = "FrontPageCanvas";

export const FrontPageCanvas = memo(FrontPageCanvasInner);
FrontPageCanvas.displayName = "FrontPageCanvas";
