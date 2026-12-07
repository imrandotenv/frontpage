"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  StudentFormData,
  DEFAULT_FORM_DATA,
  TEMPLATES,
  SHEET_ELEMENT_OPTIONS,
} from "@/types";
import { StudentForm } from "@/components/StudentForm";
import { FrontPageCanvas } from "@/components/FrontPageCanvas";
import { A4PaperPreview } from "@/components/A4PaperPreview";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileBottomBar } from "@/components/MobileBottomBar";
import { PreviewModal } from "@/components/PreviewModal";
import { ShareModal } from "@/components/ShareModal";
import {
  generateFrontPagePdf,
  downloadFrontPageImage,
} from "@/utils/pdfGenerator";
import {
  Download,
  Printer,
  FileImage,
  Loader2,
  Maximize2,
  Minus,
  Plus,
  Eye,
  Edit3,
  Share2,
  Eraser,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import confetti from "canvas-confetti";

const DEMO_PROFILES = [
  {
    studentName: "AARAV SHARMA",
    universityRollNo: "24500124018",
    course: "B.TECH",
    stream: "COMPUTER SCIENCE & ENGINEERING (CSE)",
    semester: "3RD SEMESTER",
    year: "2ND YEAR",
    paperName: "DATA STRUCTURES & ALGORITHMS",
    paperCode: "PCC-CS301",
    session: "2025-2026",
  },
  {
    studentName: "PRIYANKA BANERJEE",
    universityRollNo: "24500123089",
    course: "B.TECH",
    stream: "CSE (AI & MACHINE LEARNING)",
    semester: "5TH SEMESTER",
    year: "3RD YEAR",
    paperName: "DATABASE MANAGEMENT SYSTEMS",
    paperCode: "PCC-CS501",
    session: "2025-2026",
  },
  {
    studentName: "ROHAN MUKHERJEE",
    universityRollNo: "24500122012",
    course: "B.TECH",
    stream: "ELECTRONICS & COMM. ENG. (ECE)",
    semester: "6TH SEMESTER",
    year: "3RD YEAR",
    paperName: "VLSI DESIGN & MICROELECTRONICS",
    paperCode: "EC-602",
    session: "2025-2026",
  },
];

export default function Home() {
  const [formData, setFormData] = useState<StudentFormData>(DEFAULT_FORM_DATA);
  const [isSavedLocally, setIsSavedLocally] = useState<boolean>(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [progressText, setProgressText] = useState<string>("");
  const [zoomOffset, setZoomOffset] = useState<number>(0);
  const [currentZoomPercent, setCurrentZoomPercent] = useState<number>(60);
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");
  const [interactiveRemoveMode, setInteractiveRemoveMode] = useState<boolean>(false);
  const [showCustomizeDrawer, setShowCustomizeDrawer] = useState<boolean>(false);

  const exportCanvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("frontpage_student_details");
        if (saved) {
          const parsed = JSON.parse(saved);
          setFormData((prev) => ({
            ...prev,
            studentName: parsed.studentName || prev.studentName,
            universityRollNo: parsed.universityRollNo || prev.universityRollNo,
            course: parsed.course || prev.course,
            stream: parsed.stream || prev.stream,
          }));
          setIsSavedLocally(true);
        }
      } catch (e) {
        console.warn("Could not load from localStorage", e);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const handleSaveToLocalStorage = () => {
    try {
      const toSave = {
        studentName: formData.studentName,
        universityRollNo: formData.universityRollNo,
        course: formData.course,
        stream: formData.stream,
      };
      localStorage.setItem("frontpage_student_details", JSON.stringify(toSave));
      setIsSavedLocally(true);
      setTimeout(() => setIsSavedLocally(false), 3000);
    } catch (e) {
      console.error("Could not save to localStorage", e);
    }
  };

  const handleReset = () => {
    if (window.confirm("Reset all fields back to blank state?")) {
      setFormData(DEFAULT_FORM_DATA);
    }
  };

  const handleToggleElement = useCallback((elementKey: string) => {
    setFormData((prev) => {
      const current = prev.hiddenElements || [];
      const exists = current.includes(elementKey);
      return {
        ...prev,
        hiddenElements: exists
          ? current.filter((k) => k !== elementKey)
          : [...current, elementKey],
      };
    });
  }, []);

  const handleRestoreAllElements = useCallback(() => {
    setFormData((prev) => ({ ...prev, hiddenElements: [] }));
  }, []);

  const handleMagicFill = () => {
    const nextDemo =
      DEMO_PROFILES.find((d) => d.studentName !== formData.studentName) ||
      DEMO_PROFILES[0];

    setFormData((prev) => ({
      ...prev,
      ...nextDemo,
      customFields: [
        {
          id: "reg-no",
          label: "REGISTRATION NO.",
          value: "222450110042",
          enabled: true,
        },
        {
          id: "submitted-to",
          label: "SUBMITTED TO",
          value: "PROF. DEBASHIS MITRA",
          enabled: true,
        },
      ],
    }));

    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // Confetti fallback
    }
  };

  const exportRatio = formData.exportQuality === "hd" ? 3 : 2;

  const handleDownloadPdf = async () => {
    if (!exportCanvasRef.current) return;
    setIsGenerating(true);
    setProgressText("Creating PDF...");

    try {
      await generateFrontPagePdf({
        element: exportCanvasRef.current,
        studentName: formData.studentName,
        paperCode: formData.paperCode,
        pixelRatio: exportRatio,
        onProgress: (_pct, stage) => setProgressText(stage),
      });

      try {
        confetti({
          particleCount: 65,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Confetti fallback
      }
    } catch (err) {
      console.error(err);
      alert("Failed to export PDF. Please try using the browser print option.");
    } finally {
      setIsGenerating(false);
      setProgressText("");
    }
  };

  const handleDownloadImage = async () => {
    if (!exportCanvasRef.current) return;
    setIsGenerating(true);
    setProgressText("Rendering PNG...");
    try {
      await downloadFrontPageImage({
        element: exportCanvasRef.current,
        studentName: formData.studentName,
        paperCode: formData.paperCode,
        pixelRatio: exportRatio,
      });
    } catch (err) {
      console.error(err);
      alert("Failed to export image. Please try again.");
    } finally {
      setIsGenerating(false);
      setProgressText("");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleScaleCalculated = useCallback((scalePercent: number) => {
    setCurrentZoomPercent(scalePercent);
  }, []);

  const activeTemplateName =
    TEMPLATES.find((t) => t.id === (formData.templateId || "classic"))?.name ||
    "Classic Campus";

  const hiddenElements = formData.hiddenElements || [];

  const getElementLabel = (key: string) => {
    if (key.startsWith("custom:")) {
      const id = key.slice(7);
      const cf = formData.customFields.find((f) => f.id === id);
      return cf?.label || "Custom Field";
    }
    return SHEET_ELEMENT_OPTIONS.find((o) => o.key === key)?.label || key;
  };

  return (
    <div className="min-h-[100dvh] flex flex-col font-ui text-slate-800">
      {/* Floating Glassmorphic Navbar */}
      <Navbar
        onPrint={handlePrint}
        onReset={handleReset}
        onDownloadPdf={handleDownloadPdf}
        onMagicFill={handleMagicFill}
        onShare={() => setIsShareModalOpen(true)}
        isGenerating={isGenerating}
        progressText={progressText}
      />

      {/* Mobile Top Segmented Bar */}
      <div className="lg:hidden pt-19 px-3.5 no-print">
        <div className="grid grid-cols-2 gap-1 p-1 bg-indigo-100/60 rounded-2xl border border-indigo-200/60">
          <button
            type="button"
            onClick={() => setMobileTab("editor")}
            className={`min-h-[42px] py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
              mobileTab === "editor"
                ? "bg-white text-[#1e1b4b] shadow-xs"
                : "text-slate-600 hover:text-[#1e1b4b]"
            }`}
          >
            <Edit3 className={`w-3.5 h-3.5 ${mobileTab === "editor" ? "text-indigo-600" : ""}`} />
            <span>Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={`min-h-[42px] py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
              mobileTab === "preview"
                ? "bg-white text-[#1e1b4b] shadow-xs"
                : "text-slate-600 hover:text-[#1e1b4b]"
            }`}
          >
            <Eye className={`w-3.5 h-3.5 ${mobileTab === "preview" ? "text-indigo-600" : ""}`} />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Main Bento Split Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 pt-3.5 lg:pt-21 pb-4 no-print">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Bento Stack: Controls (5 Cols) */}
          <div
            className={`lg:col-span-5 ${
              mobileTab === "editor" ? "block" : "hidden lg:block"
            }`}
          >
            <StudentForm
              data={formData}
              onChange={setFormData}
              onSaveToLocalStorage={handleSaveToLocalStorage}
              onReset={handleReset}
              onMagicFill={handleMagicFill}
              isSaved={isSavedLocally}
            />
          </div>

          {/* Right Hero Bento Card: Live A4 Preview Stage (7 Cols) */}
          <div
            className={`lg:col-span-7 lg:sticky lg:top-20 ${
              mobileTab === "preview" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="bento-card p-3.5 sm:p-5 rounded-3xl flex flex-col space-y-3">
              {/* Stage Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Preview
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-[10px] font-mono font-semibold text-indigo-800">
                    {activeTemplateName}
                  </span>
                </div>

                {/* Stage Quick Toolbar */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setInteractiveRemoveMode((v) => !v)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-all flex items-center gap-1.5 active:scale-95 ${
                      interactiveRemoveMode
                        ? "bg-rose-50 border-rose-300 text-rose-700 shadow-2xs"
                        : "bg-slate-50 hover:bg-rose-50/70 hover:text-rose-700 hover:border-rose-200 border-slate-200 text-slate-700"
                    }`}
                    title="Click items on the cover sheet to remove them from preview & export"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {interactiveRemoveMode ? "Done" : "Remove Items"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCustomizeDrawer((v) => !v)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-all flex items-center gap-1.5 active:scale-95 ${
                      showCustomizeDrawer
                        ? "bg-indigo-50 border-indigo-300 text-indigo-800"
                        : "bg-slate-50 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-200 border-slate-200 text-slate-700"
                    }`}
                    title="Show or hide sheet sections and fields for export"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Elements</span>
                    {hiddenElements.length > 0 && (
                      <span className="px-1.5 rounded-full bg-amber-100 text-amber-900 font-mono text-[10px]">
                        -{hiddenElements.length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsShareModalOpen(true)}
                    className="min-h-[34px] min-w-[34px] p-1.5 text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 rounded-xl transition-colors border border-slate-200 flex items-center justify-center"
                    title="Share Link"
                    aria-label="Share Link"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPreviewModalOpen(true)}
                    className="min-h-[34px] min-w-[34px] p-1.5 text-slate-600 hover:text-[#1e1b4b] hover:bg-indigo-50 hover:border-indigo-200 rounded-xl transition-colors border border-slate-200 flex items-center justify-center"
                    title="Fullscreen Preview"
                    aria-label="Fullscreen Preview"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadImage}
                    disabled={isGenerating}
                    className="min-h-[34px] min-w-[34px] p-1.5 text-slate-600 hover:text-[#1e1b4b] hover:bg-indigo-50 hover:border-indigo-200 rounded-xl transition-colors border border-slate-200 flex items-center justify-center"
                    title="Export PNG image"
                    aria-label="Export PNG image"
                  >
                    <FileImage className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handlePrint}
                    className="min-h-[34px] min-w-[34px] p-1.5 text-slate-600 hover:text-[#1e1b4b] hover:bg-indigo-50 hover:border-indigo-200 rounded-xl transition-colors border border-slate-200 flex items-center justify-center"
                    title="Print"
                    aria-label="Print"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Remove Mode Helper Banner */}
              {interactiveRemoveMode && (
                <div className="px-3 py-2 rounded-xl bg-rose-50/90 border border-rose-200 text-rose-800 text-[11px] font-medium flex items-center justify-between gap-2">
                  <span>Click any highlighted × badge on the sheet to remove it from preview &amp; export.</span>
                  <button
                    type="button"
                    onClick={() => setInteractiveRemoveMode(false)}
                    className="px-2 py-0.5 rounded-lg bg-rose-600 text-white font-semibold text-[10px] shrink-0"
                  >
                    Done
                  </button>
                </div>
              )}

              {/* Customize Elements Checklist Panel */}
              {showCustomizeDrawer && (
                <div className="p-3 rounded-2xl bg-slate-50/90 border border-indigo-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      Included in Preview &amp; Export
                    </span>
                    <div className="flex items-center gap-2">
                      {hiddenElements.length > 0 && (
                        <button
                          type="button"
                          onClick={handleRestoreAllElements}
                          className="text-[11px] font-semibold text-indigo-700 hover:underline flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore all</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowCustomizeDrawer(false)}
                        className="text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                      >
                        Close
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {SHEET_ELEMENT_OPTIONS.filter(
                      (opt) =>
                        opt.key !== "campusPhoto" ||
                        (formData.templateId || "classic") === "classic"
                    ).map((opt) => {
                      const active = !hiddenElements.includes(opt.key);
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleToggleElement(opt.key)}
                          className={`min-h-[28px] px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all active:scale-95 flex items-center gap-1 ${
                            active
                              ? "bg-white border-indigo-200 text-[#1e1b4b] shadow-2xs"
                              : "bg-slate-100/80 border-slate-200 text-slate-400 line-through"
                          }`}
                        >
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}

                    {formData.customFields
                      .filter((f) => f.enabled && f.value.trim() !== "")
                      .map((cf) => {
                        const key = `custom:${cf.id}`;
                        const active = !hiddenElements.includes(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleToggleElement(key)}
                            className={`min-h-[28px] px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all active:scale-95 ${
                              active
                                ? "bg-white border-teal-200 text-teal-900 shadow-2xs"
                                : "bg-slate-100/80 border-slate-200 text-slate-400 line-through"
                            }`}
                          >
                            {cf.label || "Custom"}
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Hidden Elements Restore Strip (visible when drawer closed & items removed) */}
              {!showCustomizeDrawer && hiddenElements.length > 0 && (
                <div className="px-3 py-2 rounded-xl bg-amber-50/90 border border-amber-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-amber-900">Removed:</span>
                    {hiddenElements.map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleToggleElement(key)}
                        className="px-2 py-0.5 rounded-md bg-white border border-amber-200 text-amber-900 hover:bg-amber-100 font-medium transition-colors"
                        title="Click to restore"
                      >
                        + {getElementLabel(key)}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleRestoreAllElements}
                    className="font-semibold text-indigo-700 hover:underline shrink-0"
                  >
                    Restore all
                  </button>
                </div>
              )}

              {/* Mobile Quick Template Pills inside Preview */}
              <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {TEMPLATES.map((t) => {
                  const active = (formData.templateId || "classic") === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, templateId: t.id }))
                      }
                      className={`shrink-0 min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
                        active
                          ? "bg-[#1e1b4b] border-[#1e1b4b] text-white"
                          : "bg-slate-50 border-slate-200 text-slate-600"
                      }`}
                    >
                      {t.name}
                    </button>
                  );
                })}
              </div>

              {/* Canvas Preview Stage with Bento Drafting Grid */}
              <div className="w-full bento-grid-bg rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center overflow-hidden border border-indigo-100/80">
                <div className="w-full max-w-[500px]">
                  <A4PaperPreview
                    data={formData}
                    maxContainerWidth={500}
                    zoomOffset={zoomOffset}
                    interactiveRemoveMode={interactiveRemoveMode}
                    onRemoveElement={handleToggleElement}
                    onScaleCalculated={handleScaleCalculated}
                  />
                </div>

                {/* Stage Bottom Controls: Quality Pill + Zoom Pill */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 w-full px-1">
                  {/* Export Resolution Toggle */}
                  <div className="flex items-center gap-1 bg-white p-0.5 rounded-full border border-slate-200 shadow-2xs text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, exportQuality: "standard" }))
                      }
                      className={`px-2.5 py-1 rounded-full font-semibold transition-colors ${
                        (formData.exportQuality || "standard") === "standard"
                          ? "bg-indigo-50 text-[#1e1b4b]"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                      title="Fast 2x export"
                    >
                      2x Std
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, exportQuality: "hd" }))
                      }
                      className={`px-2.5 py-1 rounded-full font-semibold transition-colors ${
                        formData.exportQuality === "hd"
                          ? "bg-amber-50 text-amber-900"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                      title="Sharp 3x print export"
                    >
                      3x HD
                    </button>
                  </div>

                  {/* Zoom Controls */}
                  <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded-full border border-slate-200 shadow-2xs ml-auto">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomOffset((prev) => Math.max(-0.35, prev - 0.08))
                      }
                      className="p-1.5 hover:bg-indigo-50 rounded-full text-slate-600"
                      title="Zoom Out"
                      aria-label="Zoom Out"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomOffset(0)}
                      className="px-2 text-[11px] font-mono font-semibold text-[#1e1b4b] hover:text-indigo-700"
                      title="Reset Zoom to Fit"
                    >
                      {zoomOffset === 0
                        ? `Fit (${currentZoomPercent}%)`
                        : `${currentZoomPercent}%`}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomOffset((prev) => Math.min(0.45, prev + 0.08))
                      }
                      className="p-1.5 hover:bg-indigo-50 rounded-full text-slate-600"
                      title="Zoom In"
                      aria-label="Zoom In"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Desktop / Tablet Primary Action Row */}
              <div className="hidden lg:flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isGenerating}
                  className="flex-1 min-h-[44px] py-2.5 px-4 bg-[#1e1b4b] hover:bg-[#312e81] active:scale-[0.99] text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-75"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                      <span>{progressText || "Generating..."}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 text-amber-300" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadImage}
                  disabled={isGenerating}
                  className="min-h-[44px] py-2.5 px-3.5 bg-white hover:bg-indigo-50/70 hover:border-indigo-200 active:scale-[0.98] text-slate-700 rounded-xl font-semibold text-xs flex items-center gap-1.5 border border-slate-200 transition-all"
                >
                  <FileImage className="w-4 h-4 text-indigo-600" />
                  <span>PNG</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="min-h-[44px] py-2.5 px-3.5 bg-white hover:bg-slate-50 active:scale-[0.98] text-slate-700 rounded-xl font-semibold text-xs flex items-center gap-1.5 border border-slate-200 transition-all"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(true)}
                  className="min-h-[44px] py-2.5 px-3.5 bg-amber-50/80 hover:bg-amber-100 active:scale-[0.98] text-amber-900 rounded-xl font-semibold text-xs flex items-center gap-1.5 border border-amber-200/80 transition-all"
                >
                  <Share2 className="w-4 h-4 text-amber-700" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer
        onPrint={handlePrint}
        onReset={handleReset}
        onShare={() => setIsShareModalOpen(true)}
      />

      {/* Mobile Bottom Thumb-Zone Dock */}
      <MobileBottomBar
        mobileTab={mobileTab}
        onToggleTab={() =>
          setMobileTab((prev) => (prev === "editor" ? "preview" : "editor"))
        }
        onDownloadPdf={handleDownloadPdf}
        onShare={() => setIsShareModalOpen(true)}
        onPrint={handlePrint}
        isGenerating={isGenerating}
        progressText={progressText}
      />

      {/* Fullscreen Preview Modal */}
      <PreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        data={formData}
        onToggleElement={handleToggleElement}
        onRestoreAllElements={handleRestoreAllElements}
        onDownloadPdf={handleDownloadPdf}
        onDownloadImage={handleDownloadImage}
        onPrint={handlePrint}
        isGenerating={isGenerating}
        progressText={progressText}
      />

      {/* Share & Website Link Preview Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        shareUrl="https://frontpage.ceimran.in"
      />

      {/* Hidden 1:1 Unscaled Export & Print Canvas (always clean, never interactiveRemoveMode) */}
      <div
        className="print-canvas-wrapper"
        style={{
          position: "fixed",
          left: "-9999px",
          top: "-9999px",
          width: "794px",
          height: "1123px",
          overflow: "visible",
          zIndex: -1,
        }}
        aria-hidden="true"
      >
        <FrontPageCanvas ref={exportCanvasRef} data={formData} isExportCanvas />
      </div>
    </div>
  );
}
