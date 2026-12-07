"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { StudentFormData, DEFAULT_FORM_DATA, TEMPLATES } from "@/types";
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
    setProgressText("Rendering image...");
    try {
      await downloadFrontPageImage({
        element: exportCanvasRef.current,
        studentName: formData.studentName,
        paperCode: formData.paperCode,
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

  return (
    <div className="min-h-[100dvh] bg-[#f6f7f9] flex flex-col font-ui text-slate-800">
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
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/80 rounded-2xl border border-slate-200/60">
          <button
            type="button"
            onClick={() => setMobileTab("editor")}
            className={`min-h-[42px] py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
              mobileTab === "editor"
                ? "bg-white text-slate-950 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={`min-h-[42px] py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
              mobileTab === "preview"
                ? "bg-white text-slate-950 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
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
            <div className="bento-card p-3.5 sm:p-5 rounded-3xl flex flex-col space-y-3.5">
              {/* Stage Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Preview
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200/80 text-[10px] font-mono font-medium text-slate-600">
                    {activeTemplateName}
                  </span>
                </div>

                {/* Stage Quick Icon Actions */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsShareModalOpen(true)}
                    className="min-h-[34px] min-w-[34px] p-1.5 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200 flex items-center justify-center"
                    title="Share Link"
                    aria-label="Share Link"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPreviewModalOpen(true)}
                    className="min-h-[34px] min-w-[34px] p-1.5 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200 flex items-center justify-center"
                    title="Fullscreen Preview"
                    aria-label="Fullscreen Preview"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadImage}
                    disabled={isGenerating}
                    className="min-h-[34px] min-w-[34px] p-1.5 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200 flex items-center justify-center"
                    title="Export PNG image"
                    aria-label="Export PNG image"
                  >
                    <FileImage className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handlePrint}
                    className="min-h-[34px] min-w-[34px] p-1.5 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200 flex items-center justify-center"
                    title="Print"
                    aria-label="Print"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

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
                          ? "bg-slate-950 border-slate-950 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-600"
                      }`}
                    >
                      {t.name}
                    </button>
                  );
                })}
              </div>

              {/* Canvas Preview Stage with Bento Drafting Grid */}
              <div className="w-full bento-grid-bg rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center overflow-hidden border border-slate-200/80">
                <div className="w-full max-w-[500px]">
                  <A4PaperPreview
                    data={formData}
                    maxContainerWidth={500}
                    zoomOffset={zoomOffset}
                    onScaleCalculated={handleScaleCalculated}
                  />
                </div>

                {/* Stage Zoom Pill */}
                <div className="mt-3 flex items-center justify-end w-full px-1">
                  <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded-full border border-slate-200 shadow-2xs">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomOffset((prev) => Math.max(-0.35, prev - 0.08))
                      }
                      className="p-1.5 hover:bg-slate-100 rounded-full text-slate-600"
                      title="Zoom Out"
                      aria-label="Zoom Out"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomOffset(0)}
                      className="px-2 text-[11px] font-mono font-semibold text-slate-700 hover:text-slate-950"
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
                      className="p-1.5 hover:bg-slate-100 rounded-full text-slate-600"
                      title="Zoom In"
                      aria-label="Zoom In"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Desktop / Tablet Primary Action Row */}
              <div className="hidden lg:flex items-center gap-2.5 pt-0.5">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isGenerating}
                  className="flex-1 min-h-[44px] py-2.5 px-4 bg-slate-950 hover:bg-slate-800 active:scale-[0.99] text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-75"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{progressText || "Generating..."}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="min-h-[44px] py-2.5 px-4 bg-white hover:bg-slate-50 active:scale-[0.98] text-slate-700 rounded-xl font-semibold text-xs flex items-center gap-1.5 border border-slate-200 transition-all"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(true)}
                  className="min-h-[44px] py-2.5 px-4 bg-white hover:bg-slate-50 active:scale-[0.98] text-slate-700 rounded-xl font-semibold text-xs flex items-center gap-1.5 border border-slate-200 transition-all"
                >
                  <Share2 className="w-4 h-4" />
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

      {/* Hidden 1:1 Unscaled Export & Print Canvas */}
      <div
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
        <FrontPageCanvas ref={exportCanvasRef} data={formData} />
      </div>
    </div>
  );
}
