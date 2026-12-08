"use client";

import React, { useState, useEffect, useRef, useCallback, useDeferredValue } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  EditableFieldKey,
  ExportStatus,
  MAX_SAVED_SUBJECTS,
  SAVED_SUBJECTS_STORAGE_KEY,
  STUDENT_STORAGE_KEY,
  SavedSubject,
  StudentFormData,
  DEFAULT_FORM_DATA,
  TEMPLATES,
  SHEET_ELEMENT_OPTIONS,
} from "@/types";
import {
  buildSubjectShareUrl,
  parseSubjectShareParams,
} from "@/utils/shareLink";
import { SITE_DOMAIN, SITE_QR_URL, SITE_URL } from "@/constants/site";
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
  Check,
  Loader2,
  Undo2,
  X,
  Contrast,
  Users,
  LayoutTemplate,
  PenLine,
  FileDown,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import confetti from "canvas-confetti";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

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
  const [exportStatus, setExportStatus] = useState<ExportStatus>({
    target: null,
    state: "idle",
  });
  const [progressText, setProgressText] = useState<string>("");
  const [zoomOffset, setZoomOffset] = useState<number>(0);
  const [currentZoomPercent, setCurrentZoomPercent] = useState<number>(56);
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");
  const [interactiveRemoveMode, setInteractiveRemoveMode] = useState<boolean>(false);
  const [showElementsPanel, setShowElementsPanel] = useState<boolean>(false);
  const [forceSyncExport, setForceSyncExport] = useState<boolean>(false);
  const [activeField, setActiveField] = useState<EditableFieldKey | null>(null);
  const [undoToast, setUndoToast] = useState<{ key: string; label: string } | null>(
    null
  );
  const [bwPreview, setBwPreview] = useState<boolean>(false);
  const [savedSubjects, setSavedSubjects] = useState<SavedSubject[]>([]);
  const [subjectBannerVisible, setSubjectBannerVisible] = useState<boolean>(false);
  const [subjectLinkCopied, setSubjectLinkCopied] = useState<boolean>(false);
  const [showMobileCustomize, setShowMobileCustomize] = useState<boolean>(false);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [isTypingPulse, setIsTypingPulse] = useState<boolean>(false);

  const reduceMotion = useReducedMotion();
  const deferredExportData = useDeferredValue(formData);
  const exportCanvasData = forceSyncExport ? formData : deferredExportData;

  const exportCanvasRef = useRef<HTMLDivElement>(null);
  const exportResetTimerRef = useRef<number | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const actionToastTimerRef = useRef<number | null>(null);
  const typingPulseTimerRef = useRef<number | null>(null);
  const hasHydratedRef = useRef<boolean>(false);

  const showActionToast = useCallback((message: string) => {
    if (actionToastTimerRef.current) window.clearTimeout(actionToastTimerRef.current);
    setActionToast(message);
    actionToastTimerRef.current = window.setTimeout(() => {
      setActionToast(null);
    }, 2600);
  }, []);

  const triggerTypingPulse = useCallback(() => {
    setIsTypingPulse(true);
    if (typingPulseTimerRef.current) window.clearTimeout(typingPulseTimerRef.current);
    typingPulseTimerRef.current = window.setTimeout(() => {
      setIsTypingPulse(false);
    }, 900);
  }, []);

  const handleSelectMobileTab = useCallback((nextTab: "editor" | "preview") => {
    setMobileTab(nextTab);
    if (typeof window === "undefined") return;
    if (nextTab === "preview") {
      window.history.pushState({ mobilePreview: true }, "");
    } else if (window.history.state?.mobilePreview) {
      window.history.back();
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setMobileTab("editor");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        let nextData: StudentFormData = { ...DEFAULT_FORM_DATA };
        const saved =
          localStorage.getItem(STUDENT_STORAGE_KEY) ||
          localStorage.getItem("frontpage_student_details");
        if (saved) {
          const parsed = JSON.parse(saved);
          nextData = {
            ...nextData,
            studentName: parsed.studentName ?? nextData.studentName,
            universityRollNo: parsed.universityRollNo ?? nextData.universityRollNo,
            course: parsed.course || nextData.course,
            stream: parsed.stream || nextData.stream,
            semester: parsed.semester || nextData.semester,
            year: parsed.year || nextData.year,
            session: parsed.session || nextData.session,
            collegeName: parsed.collegeName || nextData.collegeName,
            affiliation: parsed.affiliation || nextData.affiliation,
            templateId: parsed.templateId || nextData.templateId,
          };
          setIsSavedLocally(true);
        }

        const savedSubsRaw = localStorage.getItem(SAVED_SUBJECTS_STORAGE_KEY);
        if (savedSubsRaw) {
          const parsedSubs = JSON.parse(savedSubsRaw);
          if (Array.isArray(parsedSubs)) {
            setSavedSubjects(parsedSubs.slice(0, MAX_SAVED_SUBJECTS));
          }
        }

        const { updates, hasSubjectParams } = parseSubjectShareParams(
          window.location.search
        );
        if (hasSubjectParams) {
          nextData = { ...nextData, ...updates };
          setSubjectBannerVisible(true);
        }

        setFormData(nextData);
      } catch (e) {
        console.warn("Could not load saved state", e);
      } finally {
        hasHydratedRef.current = true;
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      const toSave = {
        studentName: formData.studentName,
        universityRollNo: formData.universityRollNo,
        course: formData.course,
        stream: formData.stream,
        semester: formData.semester,
        year: formData.year,
        session: formData.session,
        collegeName: formData.collegeName,
        affiliation: formData.affiliation,
        templateId: formData.templateId,
      };
      localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    formData.studentName,
    formData.universityRollNo,
    formData.course,
    formData.stream,
    formData.semester,
    formData.year,
    formData.session,
    formData.collegeName,
    formData.affiliation,
    formData.templateId,
  ]);

  useEffect(() => {
    const handleBeforePrint = () => {
      flushSync(() => setForceSyncExport(true));
    };
    const handleAfterPrint = () => {
      setForceSyncExport(false);
    };
    window.addEventListener("beforeprint", handleBeforePrint);
    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, []);

  const handleSaveToLocalStorage = () => {
    try {
      const toSave = {
        studentName: formData.studentName,
        universityRollNo: formData.universityRollNo,
        course: formData.course,
        stream: formData.stream,
        semester: formData.semester,
        year: formData.year,
        session: formData.session,
        collegeName: formData.collegeName,
        affiliation: formData.affiliation,
        templateId: formData.templateId,
      };
      localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(toSave));
      setIsSavedLocally(true);
      setTimeout(() => setIsSavedLocally(false), 3000);
    } catch (e) {
      console.error("Could not save to localStorage", e);
    }
  };

  const handleSaveSubject = useCallback((): boolean => {
    const paperName = formData.paperName.trim();
    const paperCode = formData.paperCode.trim();
    if (!paperName && !paperCode) return false;

    const newItem: SavedSubject = {
      id: `sub-${Date.now()}`,
      paperName,
      paperCode,
      semester: formData.semester,
      year: formData.year,
    };

    setSavedSubjects((prev) => {
      const deduped = prev.filter(
        (s) =>
          !(
            s.paperCode.toUpperCase() === paperCode.toUpperCase() &&
            s.paperName.toUpperCase() === paperName.toUpperCase()
          )
      );
      const next = [newItem, ...deduped].slice(0, MAX_SAVED_SUBJECTS);
      try {
        localStorage.setItem(SAVED_SUBJECTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    return true;
  }, [formData.paperName, formData.paperCode, formData.semester, formData.year]);

  const handleDeleteSavedSubject = useCallback((id: string) => {
    setSavedSubjects((prev) => {
      const next = prev.filter((s) => s.id !== id);
      try {
        localStorage.setItem(SAVED_SUBJECTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleReset = () => {
    if (window.confirm("Reset all fields back to blank state?")) {
      setFormData(DEFAULT_FORM_DATA);
      setIsSavedLocally(false);
      setSubjectBannerVisible(false);
      try {
        localStorage.removeItem(STUDENT_STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
  };

  const getElementLabel = useCallback(
    (key: string) => {
      if (key.startsWith("custom:")) {
        const id = key.slice(7);
        const cf = formData.customFields.find((f) => f.id === id);
        return cf?.label || "Custom Field";
      }
      return SHEET_ELEMENT_OPTIONS.find((o) => o.key === key)?.label || key;
    },
    [formData.customFields]
  );

  const triggerSavedState = useCallback((target: "pdf" | "png") => {
    if (exportResetTimerRef.current) {
      window.clearTimeout(exportResetTimerRef.current);
    }
    setExportStatus({ target, state: "saved" });
    exportResetTimerRef.current = window.setTimeout(() => {
      setExportStatus({ target: null, state: "idle" });
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (exportResetTimerRef.current) window.clearTimeout(exportResetTimerRef.current);
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      if (actionToastTimerRef.current) window.clearTimeout(actionToastTimerRef.current);
      if (typingPulseTimerRef.current) window.clearTimeout(typingPulseTimerRef.current);
    };
  }, []);

  const handleToggleElement = useCallback(
    (elementKey: string) => {
      const currentlyHidden = (formData.hiddenElements || []).includes(elementKey);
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

      if (!currentlyHidden) {
        if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
        setUndoToast({ key: elementKey, label: getElementLabel(elementKey) });
        undoTimerRef.current = window.setTimeout(() => {
          setUndoToast(null);
        }, 4500);
      } else {
        setUndoToast((curr) => (curr?.key === elementKey ? null : curr));
      }
    },
    [formData.hiddenElements, getElementLabel]
  );

  const handleRestoreAllElements = useCallback(() => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoToast(null);
    setFormData((prev) => ({ ...prev, hiddenElements: [] }));
  }, []);

  const handleUndoRemove = useCallback(() => {
    if (!undoToast) return;
    const keyToRestore = undoToast.key;
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoToast(null);
    setFormData((prev) => ({
      ...prev,
      hiddenElements: (prev.hiddenElements || []).filter((k) => k !== keyToRestore),
    }));
  }, [undoToast]);

  const handleInlineFieldChange = useCallback(
    (field: keyof StudentFormData, value: string) => {
      triggerTypingPulse();
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [triggerTypingPulse]
  );

  const handleInlineCustomFieldChange = useCallback(
    (id: string, part: "label" | "value", value: string) => {
      triggerTypingPulse();
      setFormData((prev) => ({
        ...prev,
        customFields: prev.customFields.map((f) =>
          f.id === id ? { ...f, [part]: value } : f
        ),
      }));
    },
    [triggerTypingPulse]
  );

  const handleMagicFill = () => {
    const nextDemo =
      DEMO_PROFILES.find((d) => d.studentName !== formData.studentName) ||
      DEMO_PROFILES[0];

    triggerTypingPulse();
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

    showActionToast("Sample loaded — edit any field or download PDF");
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

  const activeTemplateName =
    TEMPLATES.find((t) => t.id === (formData.templateId || "classic"))?.name ||
    "Classic";
  const exportRatio = formData.exportQuality === "hd" ? 3 : 2;

  const flushExportCanvas = async () => {
    flushSync(() => {
      setForceSyncExport(true);
    });
    await new Promise<void>((resolve) => {
      window.requestAnimationFrame(() => resolve());
    });
  };

  const handleDownloadPdf = async () => {
    if (!exportCanvasRef.current || exportStatus.state === "generating") return;
    if (exportResetTimerRef.current) window.clearTimeout(exportResetTimerRef.current);
    setExportStatus({ target: "pdf", state: "generating" });
    setProgressText("Creating PDF...");

    try {
      await flushExportCanvas();
      await generateFrontPagePdf({
        element: exportCanvasRef.current,
        studentName: formData.studentName,
        paperCode: formData.paperCode,
        templateName: activeTemplateName,
        pixelRatio: exportRatio,
        onProgress: (_pct, stage) => setProgressText(stage),
      });

      triggerSavedState("pdf");
      showActionToast("PDF downloaded");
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
      setExportStatus({ target: null, state: "idle" });
      alert("Failed to export PDF. Please try using Print instead.");
    } finally {
      setForceSyncExport(false);
      setProgressText("");
    }
  };

  const handleDownloadImage = async () => {
    if (!exportCanvasRef.current || exportStatus.state === "generating") return;
    if (exportResetTimerRef.current) window.clearTimeout(exportResetTimerRef.current);
    setExportStatus({ target: "png", state: "generating" });
    setProgressText("Saving PNG...");
    try {
      await flushExportCanvas();
      await downloadFrontPageImage({
        element: exportCanvasRef.current,
        studentName: formData.studentName,
        paperCode: formData.paperCode,
        templateName: activeTemplateName,
        pixelRatio: exportRatio,
      });
      triggerSavedState("png");
    } catch (err) {
      console.error(err);
      setExportStatus({ target: null, state: "idle" });
      alert("Failed to export PNG. Please try again.");
    } finally {
      setForceSyncExport(false);
      setProgressText("");
    }
  };

  const handlePrint = async () => {
    await flushExportCanvas();
    window.print();
    setForceSyncExport(false);
  };

  const handleScaleCalculated = useCallback((scalePercent: number) => {
    setCurrentZoomPercent(scalePercent);
  }, []);

  const hiddenElements = formData.hiddenElements || [];
  const activeTemplateId = formData.templateId || "classic";
  const pngState = exportStatus.target === "png" ? exportStatus.state : "idle";
  const isBusy = exportStatus.state === "generating";
  const subjectShareUrl = buildSubjectShareUrl(
    formData,
    typeof window !== "undefined"
      ? window.location.origin
      : SITE_URL
  );

  const handleCopySubjectLink = async () => {
    try {
      await navigator.clipboard.writeText(subjectShareUrl);
    } catch {
      setIsShareModalOpen(true);
      return;
    }
    setSubjectLinkCopied(true);
    showActionToast("Link copied for classmates");
    window.setTimeout(() => setSubjectLinkCopied(false), 2000);
  };

  const activeStep =
    formData.studentName.trim() && formData.paperName.trim()
      ? 3
      : formData.studentName.trim() || formData.universityRollNo.trim()
      ? 2
      : 1;

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-[100dvh] bg-[#FFFDF7] flex flex-col font-ui text-[#111827]">
      <Navbar
        mobileTab={mobileTab}
        onBackToEditor={() => handleSelectMobileTab("editor")}
        onDownloadPdf={handleDownloadPdf}
        onMagicFill={handleMagicFill}
        onReset={handleReset}
        onShareSubject={handleCopySubjectLink}
        onScrollToHero={() => {
          document.getElementById("hero-section")?.scrollIntoView({ behavior: "smooth" });
        }}
        onScrollToTemplates={() => {
          document.getElementById("templates-section")?.scrollIntoView({ behavior: "smooth" });
        }}
        isAutoSaved={isSavedLocally || Boolean(formData.studentName.trim() || formData.paperName.trim())}
        exportStatus={exportStatus}
        progressText={progressText}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 pb-6 no-print">
        {/* Neo-Brutalist 3-Step Hero Card (hidden on mobile Preview mode) */}
        <section
          id="hero-section"
          className={`${
            mobileTab === "preview" ? "hidden lg:block" : "block"
          } nb-card relative overflow-hidden mb-5 p-4 sm:p-5`}
        >
          {/* Subtle Yellow Corner Triangle Accent */}
          <div
            className="hidden sm:block absolute top-0 right-0 w-10 h-10 bg-[#FACC15] border-l-2 border-b-2 border-[#111827] rounded-bl-xl pointer-events-none"
            aria-hidden="true"
          />
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#FACC15] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] text-[#111827] font-mono text-[10px] font-black tracking-wider uppercase">
                ⚡ 30-SECOND BUILDER
              </span>
              <h1 className="text-lg sm:text-2xl font-black text-[#111827] tracking-tight leading-snug">
                Make Print-Ready College Cover Pages in 30 Seconds
              </h1>
              <p className="text-xs sm:text-[13px] font-medium text-slate-600 leading-relaxed">
                For university assignments, practical files &amp; lab reports — 100% free,
                no login
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("student-name-input");
                    el?.focus();
                    el?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                  className="nb-btn min-h-[36px] px-4 py-1.5 bg-[#2563EB] text-white text-xs font-bold"
                >
                  Start Editing
                </button>
                <button
                  type="button"
                  onClick={handleMagicFill}
                  className="nb-btn min-h-[36px] px-3.5 py-1.5 bg-[#34D399] text-[#111827] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Try Sample Sheet</span>
                </button>
              </div>
            </div>

            {/* 3 Color-Blocked Step Boxes */}
            <div className="grid grid-cols-3 gap-2.5 lg:w-[400px] shrink-0">
              {[
                { num: "01", label: "Pick Template", Icon: LayoutTemplate, bg: "bg-[#FACC15]" },
                { num: "02", label: "Enter Roll & Subject", Icon: PenLine, bg: "bg-white" },
                { num: "03", label: "Print A4 PDF", Icon: FileDown, bg: "bg-[#FB7185]" },
              ].map((step, idx) => {
                const isActive = activeStep === idx + 1;
                const StepIcon = step.Icon;
                return (
                  <motion.div
                    key={step.num}
                    initial={
                      reduceMotion
                        ? { opacity: 1 }
                        : { opacity: 0, transform: "translateY(6px)" }
                    }
                    animate={
                      reduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, transform: "translateY(0px)" }
                    }
                    transition={{
                      duration: 0.2,
                      delay: reduceMotion ? 0 : idx * 0.05,
                      ease: EASE_OUT,
                    }}
                    className={`rounded-xl border-2 border-[#111827] shadow-[2px_2px_0px_#111827] p-2.5 ${step.bg} ${
                      isActive ? "ring-2 ring-[#2563EB] ring-offset-1" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-xs font-black text-[#111827]">
                        {step.num}
                      </span>
                      <StepIcon className="w-3.5 h-3.5 text-[#111827]" />
                    </div>
                    <div className="text-[11px] font-bold text-[#111827] leading-tight">
                      {step.label}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Shared Subject Link Loaded Banner */}
        {subjectBannerVisible && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs flex items-center justify-between gap-3">
            <span>
              <strong>Subject details loaded</strong> — just enter your Name &amp; Roll No.
            </span>
            <button
              type="button"
              onClick={() => setSubjectBannerVisible(false)}
              className="text-indigo-600 hover:text-indigo-900 p-0.5 shrink-0"
              aria-label="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Mobile Above-the-Fold Live Cover Peek Strip */}
        {mobileTab === "editor" && (
          <div className="lg:hidden mb-4 bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3.5 shadow-2xs">
            <div className="w-[74px] shrink-0 bg-slate-100 rounded-md p-1 border border-slate-200/80 overflow-hidden">
              <A4PaperPreview
                data={formData}
                maxContainerWidth={72}
                showGhostPlaceholders={true}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                Live Cover Preview
              </div>
              <div className="text-xs font-semibold text-slate-900 truncate mt-0.5">
                {activeTemplateName}
              </div>
              <button
                type="button"
                onClick={() => handleSelectMobileTab("preview")}
                className="mt-2 min-h-[44px] w-full px-3 rounded-lg bg-[#1e1b4b] hover:bg-[#2d296b] text-white text-xs font-semibold flex items-center justify-center active:scale-[0.98] transition-all"
              >
                Tap to expand &amp; edit
              </button>
            </div>
          </div>
        )}

        {/* Workspace Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Form + Mobile Share Card (5 cols) */}
          <div
            className={`lg:col-span-5 space-y-4 ${
              mobileTab === "editor" ? "block" : "hidden lg:block"
            }`}
          >
            <StudentForm
              data={formData}
              onChange={(next) => {
                triggerTypingPulse();
                setFormData(next);
              }}
              onSaveToLocalStorage={handleSaveToLocalStorage}
              onReset={handleReset}
              isSaved={isSavedLocally}
              onFieldFocus={setActiveField}
              savedSubjects={savedSubjects}
              onSaveSubject={handleSaveSubject}
              onDeleteSavedSubject={handleDeleteSavedSubject}
            />

            {/* Open on phone QR card tucked cleanly below form on desktop */}
            <div className="hidden lg:flex bg-white rounded-xl border border-slate-200 p-3.5 items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-1 rounded-lg border border-slate-200 bg-white shrink-0">
                  <CanvasQrWatermark
                    url={SITE_QR_URL}
                    size={44}
                    opacity={0.92}
                    showCaption={false}
                    layout="vertical"
                  />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    Open on your phone
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {SITE_DOMAIN}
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

          {/* Right: Desktop Sticky Fit-to-Viewport Preview (7 cols) */}
          <div
            className={`lg:col-span-7 lg:sticky lg:top-[76px] ${
              mobileTab === "preview" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="nb-card p-3 sm:p-3.5 lg:h-[calc(100vh-92px)] lg:flex lg:flex-col space-y-2">
              {/* Preview Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-900">
                    A4 Preview
                  </span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-mono text-slate-600">
                    <span
                      className={`w-1.5 h-1.5 rounded-full transition-colors ${
                        isTypingPulse
                          ? "bg-emerald-500 animate-ping"
                          : "bg-emerald-500"
                      }`}
                    />
                    <span>Live</span>
                  </span>
                  <div className="hidden sm:flex items-center gap-0.5 bg-slate-50 px-1.5 py-0.5 rounded-md border border-slate-200 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomOffset((prev) => Math.max(-0.25, prev - 0.08))
                      }
                      className="p-1 hover:bg-slate-200/70 rounded text-slate-600"
                      title="Zoom Out"
                      aria-label="Zoom Out"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomOffset(0)}
                      className="px-1.5 text-[11px] font-mono text-slate-700 hover:text-slate-900"
                      title="Reset Zoom to Fit"
                    >
                      {zoomOffset === 0 ? `Fit (${currentZoomPercent}%)` : `${currentZoomPercent}%`}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomOffset((prev) => Math.min(0.45, prev + 0.08))
                      }
                      className="p-1 hover:bg-slate-200/70 rounded text-slate-600"
                      title="Zoom In"
                      aria-label="Zoom In"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Mobile: Compact Customize Toggle | Desktop: Segmented Tools + Export Cluster */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowMobileCustomize((v) => !v)}
                    className={`lg:hidden min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1 transition-colors ${
                      showMobileCustomize
                        ? "bg-[#1e1b4b] border-[#1e1b4b] text-white"
                        : "bg-white border-slate-200 text-slate-700"
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Customize</span>
                    <ChevronDown
                      className={`w-3 h-3 transition-transform ${
                        showMobileCustomize ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div className="hidden lg:flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setBwPreview((v) => !v)}
                      aria-pressed={bwPreview}
                      className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                        bwPreview
                          ? "bg-slate-900 border-slate-900 text-white"
                          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                      }`}
                      title="Preview black & white xerox print contrast"
                    >
                      <Contrast className="w-3.5 h-3.5" />
                      <span>B&amp;W Check</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopySubjectLink}
                      className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                        subjectLinkCopied
                          ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                      }`}
                      title="Share Subject Link (For Classmates)"
                    >
                      {subjectLinkCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Users className="w-3.5 h-3.5" />
                          <span>Share Subject</span>
                        </>
                      )}
                    </button>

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
                      <span>Elements</span>
                      {hiddenElements.length > 0 && (
                        <span className="text-[11px] font-mono text-slate-500">
                          (-{hiddenElements.length})
                        </span>
                      )}
                    </button>
                  </div>

                  {hiddenElements.length > 0 && (
                    <div className="flex items-center rounded-md border border-amber-200 bg-amber-50/90 text-[11px] font-medium text-amber-900 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowElementsPanel(true)}
                        className="px-2 py-1 hover:bg-amber-100/80 font-mono transition-colors"
                        title="Show hidden elements list"
                      >
                        {hiddenElements.length} hidden
                      </button>
                      <span className="text-amber-300" aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={handleRestoreAllElements}
                        className="px-2 py-1 hover:bg-amber-100/80 font-semibold text-indigo-950 transition-colors"
                      >
                        Restore all
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadImage}
                    disabled={isBusy}
                    className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1 transition-colors disabled:opacity-75 ${
                      pngState === "saved"
                        ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                        : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                    title="Save as PNG"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {pngState === "generating" ? (
                        <motion.span
                          key="png-gen"
                          initial={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, transform: "translateY(3px)" }
                          }
                          animate={
                            reduceMotion
                              ? { opacity: 1 }
                              : { opacity: 1, transform: "translateY(0px)" }
                          }
                          exit={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, transform: "translateY(-3px)" }
                          }
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="flex items-center gap-1"
                        >
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span className="hidden sm:inline">Saving...</span>
                        </motion.span>
                      ) : pngState === "saved" ? (
                        <motion.span
                          key="png-saved"
                          initial={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, transform: "translateY(3px)" }
                          }
                          animate={
                            reduceMotion
                              ? { opacity: 1 }
                              : { opacity: 1, transform: "translateY(0px)" }
                          }
                          exit={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, transform: "translateY(-3px)" }
                          }
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Saved!</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="png-idle"
                          initial={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, transform: "translateY(3px)" }
                          }
                          animate={
                            reduceMotion
                              ? { opacity: 1 }
                              : { opacity: 1, transform: "translateY(0px)" }
                          }
                          exit={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, transform: "translateY(-3px)" }
                          }
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="flex items-center gap-1"
                        >
                          <FileImage className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">PNG</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrint}
                    className="hidden lg:flex min-h-[32px] px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-md text-xs font-medium items-center gap-1"
                    title="Print"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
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
                <div className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-2 shrink-0">
                  <span>Click any × badge on the sheet to remove it from your PDF/print.</span>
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
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2 shrink-0">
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
                    {SHEET_ELEMENT_OPTIONS.filter((opt) => {
                      if (opt.key === "campusPhoto") return activeTemplateId === "classic";
                      if (opt.key === "marksTable") return activeTemplateId === "lab";
                      if (opt.key === "titleBanner") {
                        return activeTemplateId === "lab" || activeTemplateId === "executive";
                      }
                      return true;
                    }).map((opt) => {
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
                      .filter((f) => f.enabled)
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

              {/* Concise Mobile Tap-to-Edit Hint */}
              {!interactiveRemoveMode && (
                <div className="lg:hidden text-[11px] font-mono text-slate-500 flex items-center justify-between px-0.5 shrink-0">
                  <span>Tap any text on the sheet to edit</span>
                </div>
              )}

              {/* Mobile Collapsible Customize Strip */}
              {showMobileCustomize && (
                <div className="lg:hidden p-2 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setBwPreview((v) => !v)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border flex items-center gap-1 ${
                      bwPreview
                        ? "bg-slate-900 border-slate-900 text-white"
                        : "bg-white border-slate-200 text-slate-700"
                    }`}
                  >
                    <Contrast className="w-3 h-3" />
                    <span>B&amp;W Check</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInteractiveRemoveMode((v) => !v)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border flex items-center gap-1 ${
                      interactiveRemoveMode
                        ? "bg-rose-50 border-rose-300 text-rose-700"
                        : "bg-white border-slate-200 text-slate-700"
                    }`}
                  >
                    <Eraser className="w-3 h-3" />
                    <span>{interactiveRemoveMode ? "Done" : "Remove Items"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowElementsPanel((v) => !v)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border flex items-center gap-1 ${
                      showElementsPanel
                        ? "bg-slate-200 border-slate-300 text-slate-900"
                        : "bg-white border-slate-200 text-slate-700"
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>Elements</span>
                  </button>
                </div>
              )}

              {/* Mobile Quick Template Switcher in Preview */}
              <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar shrink-0">
                {TEMPLATES.map((t) => {
                  const active = (formData.templateId || "classic") === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, templateId: t.id }))
                      }
                      className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-medium border ${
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

              {/* Mint Blueprint Grid Mat with Sticky Fit-to-Viewport A4 Paper */}
              <div className="w-full nb-blueprint-mat rounded-xl p-3 flex-1 min-h-0 flex flex-col items-center justify-between overflow-hidden border-2 border-[#111827]">
                <div className="w-full flex-1 min-h-0 flex items-center justify-center">
                  <A4PaperPreview
                    data={formData}
                    fitHeight={true}
                    zoomOffset={zoomOffset}
                    showGhostPlaceholders={true}
                    bwPreview={bwPreview}
                    interactiveRemoveMode={interactiveRemoveMode}
                    editable={!interactiveRemoveMode}
                    activeField={activeField}
                    onRemoveElement={handleToggleElement}
                    onFieldChange={handleInlineFieldChange}
                    onCustomFieldChange={handleInlineCustomFieldChange}
                    onScaleCalculated={handleScaleCalculated}
                  />
                </div>

                {/* Compact Export Quality Bar at bottom of mat */}
                <div className="mt-2 flex items-center justify-between gap-2 w-full shrink-0">
                  <div className="flex items-center gap-0.5 bg-white p-0.5 rounded-md border border-slate-200 text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, exportQuality: "standard" }))
                      }
                      className={`px-2 py-0.5 rounded font-medium transition-colors ${
                        (formData.exportQuality || "standard") === "standard"
                          ? "bg-[#1e1b4b] text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                      title="Standard crisp export (2x)"
                    >
                      2x
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, exportQuality: "hd" }))
                      }
                      className={`px-2 py-0.5 rounded font-medium transition-colors ${
                        formData.exportQuality === "hd"
                          ? "bg-[#1e1b4b] text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                      title="Ultra-sharp print export (3x HD)"
                    >
                      3x HD
                    </button>
                  </div>

                  <div className="sm:hidden flex items-center gap-1 bg-white px-2 py-0.5 rounded-md border border-slate-200 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomOffset((prev) => Math.max(-0.25, prev - 0.08))
                      }
                      className="p-1 hover:bg-slate-100 rounded text-slate-600"
                      title="Zoom Out"
                      aria-label="Zoom Out"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomOffset(0)}
                      className="px-1.5 text-[11px] font-mono text-slate-700"
                    >
                      {zoomOffset === 0 ? `Fit (${currentZoomPercent}%)` : `${currentZoomPercent}%`}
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
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer
        onShare={() => setIsShareModalOpen(true)}
        onShareSubject={handleCopySubjectLink}
        onSelectTemplate={(id) => {
          setFormData((prev) => ({ ...prev, templateId: id }));
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      <MobileBottomBar
        mobileTab={mobileTab}
        onSelectTab={handleSelectMobileTab}
        onDownloadPdf={handleDownloadPdf}
        onShare={() => setIsShareModalOpen(true)}
        onPrint={handlePrint}
        exportStatus={exportStatus}
        progressText={progressText}
      />

      {/* Action Feedback Toast */}
      <AnimatePresence>
        {actionToast && !undoToast && (
          <motion.div
            key={actionToast}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "translate(-50%, 12px) scale(0.96)" }
            }
            animate={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: "translate(-50%, 0px) scale(1)" }
            }
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "translate(-50%, 12px) scale(0.96)" }
            }
            transition={{ duration: 0.18, ease: EASE_OUT }}
            style={reduceMotion ? undefined : { left: "50%" }}
            className={`fixed z-50 bottom-20 lg:bottom-6 ${
              reduceMotion ? "left-1/2 -translate-x-1/2" : ""
            } bg-[#1e1b4b] text-white px-3.5 py-2 rounded-xl shadow-lg border border-indigo-800/70 flex items-center gap-2 text-xs font-medium no-print max-w-[calc(100vw-2rem)]`}
            role="status"
            aria-live="polite"
          >
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">{actionToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Undo Toast for Element Removal */}
      <AnimatePresence>
        {undoToast && (
          <motion.div
            key={undoToast.key}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "translate(-50%, 14px) scale(0.96)" }
            }
            animate={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: "translate(-50%, 0px) scale(1)" }
            }
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "translate(-50%, 14px) scale(0.96)" }
            }
            transition={{ duration: 0.2, ease: EASE_OUT }}
            style={reduceMotion ? undefined : { left: "50%" }}
            className={`fixed z-50 bottom-20 lg:bottom-6 ${
              reduceMotion ? "left-1/2 -translate-x-1/2" : ""
            } bg-[#111827] text-white px-3.5 py-2.5 rounded-xl shadow-[4px_4px_0px_#111827] border-2 border-[#FACC15] flex items-center gap-3 text-xs no-print max-w-[calc(100vw-2rem)]`}
            role="status"
            aria-live="polite"
          >
            <span className="truncate">
              Removed <strong className="font-semibold">&ldquo;{undoToast.label}&rdquo;</strong>
            </span>
            <button
              type="button"
              onClick={handleUndoRemove}
              className="px-2.5 py-1 rounded-md bg-[#FACC15] text-[#111827] border border-[#111827] hover:bg-yellow-300 font-bold flex items-center gap-1 shrink-0 transition-colors"
            >
              <Undo2 className="w-3 h-3" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => setUndoToast(null)}
              className="text-slate-400 hover:text-white p-0.5 shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <PreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        data={formData}
        bwPreview={bwPreview}
        onToggleBwPreview={() => setBwPreview((v) => !v)}
        onToggleElement={handleToggleElement}
        onRestoreAllElements={handleRestoreAllElements}
        onFieldChange={handleInlineFieldChange}
        onCustomFieldChange={handleInlineCustomFieldChange}
        onDownloadPdf={handleDownloadPdf}
        onDownloadImage={handleDownloadImage}
        onPrint={handlePrint}
        exportStatus={exportStatus}
        progressText={progressText}
      />

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        shareUrl={SITE_URL}
        subjectShareUrl={subjectShareUrl}
      />

      {/* Hidden 1:1 Export & Print Canvas (never renders ghost placeholders or edit overlays) */}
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
        <FrontPageCanvas
          ref={exportCanvasRef}
          data={exportCanvasData}
          showGhostPlaceholders={false}
          editable={false}
          isExportCanvas
        />
      </div>
    </div>
    </MotionConfig>
  );
}
