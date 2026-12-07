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
import { CanvasQrWatermark } from "@/components/CanvasQrWatermark";
import {
  generateFrontPagePdf,
  downloadFrontPageImage,
} from "@/utils/pdfGenerator";
import {
  Printer,
  FileImage,
  Maximize2,
  Minus,
  Plus,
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
  const [showElementsPanel, setShowElementsPanel] = useState<boolean>(false);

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

  const handleDownloadPdf = async () => {
    if (!exportCanvasRef.current) return;
    setIsGenerating(true);
    setProgressText("Creating PDF...");

    try {
      await generateFrontPagePdf({
        element: exportCanvasRef.current,
        studentName: formData.studentName,
        paperCode: formData.paperCode,
        pixelRatio: 2,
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
      alert("Failed to export PDF. Please try using Print instead.");
    } finally {
      setIsGenerating(false);
      setProgressText("");
    }
  };

  const handleDownloadImage = async () => {
    if (!exportCanvasRef.current) return;
    setIsGenerating(true);
    setProgressText("Saving PNG...");
    try {
      await downloadFrontPageImage({
        element: exportCanvasRef.current,
        studentName: formData.studentName,
        paperCode: formData.paperCode,
        pixelRatio: 2,
      });
    } catch (err) {
      console.error(err);
      alert("Failed to export PNG. Please try again.");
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
    <div className="min-h-[100dvh] bg-[#f8fafc] flex flex-col font-ui text-slate-800">
      <Navbar
        onDownloadPdf={handleDownloadPdf}
        onMagicFill={handleMagicFill}
        onShare={() => setIsShareModalOpen(true)}
        isGenerating={isGenerating}
        progressText={progressText}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-6 no-print">
        {/* Clear Plain-English Purpose Intro */}
        <div className="mb-5 pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Assignment &amp; Lab Cover Page Maker
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              Skip fixing Word margins and broken college logos before every submission. Fill in your details once, customize what appears on the sheet, and download a print-ready A4 PDF.
            </p>
          </div>
          <div className="text-xs text-slate-500 shrink-0">
            Free • Runs in your browser
          </div>
        </div>

        {/* Mobile View Toggle */}
        <div className="lg:hidden mb-4">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/80 rounded-lg">
            <button
              type="button"
              onClick={() => setMobileTab("editor")}
              className={`min-h-[38px] py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mobileTab === "editor"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Edit Details
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("preview")}
              className={`min-h-[38px] py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mobileTab === "preview"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Preview Sheet
            </button>
          </div>
        </div>

        {/* Workspace Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Form (5 cols) */}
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
              isSaved={isSavedLocally}
            />
          </div>

          {/* Right: Live A4 Preview (7 cols) */}
          <div
            className={`lg:col-span-7 lg:sticky lg:top-18 ${
              mobileTab === "preview" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              {/* Preview Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-900">
                  A4 Preview
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setInteractiveRemoveMode((v) => !v)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                      interactiveRemoveMode
                        ? "bg-rose-50 border-rose-300 text-rose-700"
                        : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                    title="Click items on the cover sheet to remove them"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>{interactiveRemoveMode ? "Done" : "Remove Items"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowElementsPanel((v) => !v)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                      showElementsPanel
                        ? "bg-slate-100 border-slate-300 text-slate-900"
                        : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                    title="Show or hide fields for export"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Elements</span>
                    {hiddenElements.length > 0 && (
                      <span className="text-[11px] font-mono text-slate-500">
                        (-{hiddenElements.length})
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadImage}
                    disabled={isGenerating}
                    className="min-h-[32px] px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-md text-xs font-medium flex items-center gap-1"
                    title="Save as PNG"
                  >
                    <FileImage className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">PNG</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrint}
                    className="min-h-[32px] px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-md text-xs font-medium flex items-center gap-1"
                    title="Print"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Print</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPreviewModalOpen(true)}
                    className="min-h-[32px] min-w-[32px] p-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-md flex items-center justify-center"
                    title="Fullscreen Preview"
                    aria-label="Fullscreen Preview"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {interactiveRemoveMode && (
                <div className="px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-2">
                  <span>Click any × button on the sheet below to remove it from your PDF/print.</span>
                  <button
                    type="button"
                    onClick={() => setInteractiveRemoveMode(false)}
                    className="px-2 py-0.5 rounded bg-rose-600 text-white text-[11px] font-medium shrink-0"
                  >
                    Done
                  </button>
                </div>
              )}

              {showElementsPanel && (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      Visible on Cover Page &amp; Export
                    </span>
                    <div className="flex items-center gap-3">
                      {hiddenElements.length > 0 && (
                        <button
                          type="button"
                          onClick={handleRestoreAllElements}
                          className="text-slate-700 hover:underline flex items-center gap-1 font-medium"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore all</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowElementsPanel(false)}
                        className="text-slate-500 hover:text-slate-900"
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
                          className={`px-2.5 py-1 rounded-md text-xs border transition-colors ${
                            active
                              ? "bg-white border-slate-300 text-slate-800 font-medium"
                              : "bg-slate-100 border-slate-200 text-slate-400 line-through"
                          }`}
                        >
                          {opt.label}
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
                            className={`px-2.5 py-1 rounded-md text-xs border transition-colors ${
                              active
                                ? "bg-white border-slate-300 text-slate-800 font-medium"
                                : "bg-slate-100 border-slate-200 text-slate-400 line-through"
                            }`}
                          >
                            {cf.label || "Custom"}
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {!showElementsPanel && hiddenElements.length > 0 && (
                <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-slate-500">Removed:</span>
                    {hiddenElements.map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleToggleElement(key)}
                        className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                        title="Click to restore"
                      >
                        + {getElementLabel(key)}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleRestoreAllElements}
                    className="font-medium text-slate-700 hover:underline shrink-0"
                  >
                    Restore all
                  </button>
                </div>
              )}

              {/* Mobile Quick Template Switcher in Preview */}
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
                      className={`shrink-0 px-3 py-1 rounded-md text-xs font-medium border ${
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

              {/* Clean Paper Mat */}
              <div className="w-full bg-slate-100 rounded-lg p-3 sm:p-4 flex flex-col items-center justify-center overflow-hidden border border-slate-200/80">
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

                <div className="mt-2.5 flex items-center justify-end w-full">
                  <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded-md border border-slate-200 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomOffset((prev) => Math.max(-0.35, prev - 0.08))
                      }
                      className="p-1 hover:bg-slate-100 rounded text-slate-600"
                      title="Zoom Out"
                      aria-label="Zoom Out"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomOffset(0)}
                      className="px-2 text-[11px] font-mono text-slate-700 hover:text-slate-900"
                      title="Reset Zoom"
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
                      className="p-1 hover:bg-slate-100 rounded text-slate-600"
                      title="Zoom In"
                      aria-label="Zoom In"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Website QR Card (Open on phone / Share) */}
            <div className="hidden lg:flex mt-3 bg-white rounded-xl border border-slate-200 p-3.5 items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-1 rounded-lg border border-slate-200 bg-white shrink-0">
                  <CanvasQrWatermark
                    url="https://frontpage.ceimran.in"
                    size={48}
                    opacity={0.95}
                    showCaption={false}
                  />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    Open on your phone
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    frontpage.ceimran.in
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsShareModalOpen(true)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors shrink-0"
              >
                Copy / Share
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer onShare={() => setIsShareModalOpen(true)} />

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

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        shareUrl="https://frontpage.ceimran.in"
      />

      {/* Hidden 1:1 Export & Print Canvas */}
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
