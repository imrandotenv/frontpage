"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { A4PaperPreview } from "./A4PaperPreview";
import { ExportStatus, StudentFormData } from "@/types";
import {
  X,
  Download,
  Printer,
  FileImage,
  Loader2,
  Eraser,
  RotateCcw,
  Check,
  Contrast,
} from "lucide-react";

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: StudentFormData;
  bwPreview?: boolean;
  onToggleBwPreview?: () => void;
  onToggleElement: (key: string) => void;
  onRestoreAllElements: () => void;
  onFieldChange?: (field: keyof StudentFormData, value: string) => void;
  onCustomFieldChange?: (id: string, part: "label" | "value", value: string) => void;
  onDownloadPdf: () => void;
  onDownloadImage: () => void;
  onPrint: () => void;
  exportStatus: ExportStatus;
  progressText: string;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export const PreviewModal: React.FC<PreviewModalProps> = ({
  isOpen,
  onClose,
  data,
  bwPreview = false,
  onToggleBwPreview,
  onToggleElement,
  onRestoreAllElements,
  onFieldChange,
  onCustomFieldChange,
  onDownloadPdf,
  onDownloadImage,
  onPrint,
  exportStatus,
  progressText,
}) => {
  const [removeMode, setRemoveMode] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hiddenCount = data.hiddenElements?.length || 0;
  const pdfState = exportStatus.target === "pdf" ? exportStatus.state : "idle";
  const pngState = exportStatus.target === "png" ? exportStatus.state : "idle";
  const isBusy = exportStatus.state === "generating";

  return (
    <div className="fixed inset-0 h-[100dvh] z-50 bg-slate-950/75 flex flex-col justify-between overflow-hidden no-print">
      {/* Modal Top Bar */}
      <div className="bg-white border-b border-slate-200 px-3.5 sm:px-5 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] min-w-[38px] p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center"
            aria-label="Close fullscreen preview"
          >
            <X className="w-4 h-4" />
          </button>
          <h3 className="font-semibold text-slate-900 text-sm">A4 Preview</h3>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onToggleBwPreview && (
            <button
              type="button"
              onClick={onToggleBwPreview}
              aria-pressed={bwPreview}
              className={`min-h-[38px] px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-medium border transition-colors ${
                bwPreview
                  ? "bg-slate-900 border-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-100 border-slate-200"
              }`}
              title="Preview black & white xerox print contrast"
            >
              <Contrast className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">B&amp;W Check</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setRemoveMode((v) => !v)}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-medium border ${
              removeMode
                ? "bg-rose-50 border-rose-300 text-rose-700"
                : "text-slate-700 hover:bg-slate-100 border-slate-200"
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {removeMode ? "Done" : "Remove Items"}
            </span>
          </button>

          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={onRestoreAllElements}
              className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Restore ({hiddenCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPrint}
            className="min-h-[38px] px-3 py-1.5 text-slate-700 hover:bg-slate-100 rounded-lg hidden sm:flex items-center gap-1.5 text-xs font-medium border border-slate-200"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={onDownloadImage}
            disabled={isBusy}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-medium border transition-colors ${
              pngState === "saved"
                ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                : "text-slate-700 hover:bg-slate-100 border-slate-200"
            }`}
          >
            {pngState === "generating" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : pngState === "saved" ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <FileImage className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {pngState === "generating"
                ? "Saving..."
                : pngState === "saved"
                ? "Saved!"
                : "PNG"}
            </span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isBusy}
            className={`min-h-[38px] min-w-[132px] justify-center px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 disabled:opacity-75 transition-colors ${
              pdfState === "saved"
                ? "bg-emerald-600 text-white"
                : "bg-[#1e1b4b] hover:bg-[#2d296b] text-white"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {pdfState === "generating" ? (
                <motion.span
                  key="generating"
                  initial={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, transform: "translateY(4px)" }
                  }
                  animate={
                    reduceMotion
                      ? { opacity: 1 }
                      : { opacity: 1, transform: "translateY(0px)" }
                  }
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, transform: "translateY(-4px)" }
                  }
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="flex items-center gap-1.5"
                >
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{progressText || "Generating..."}</span>
                </motion.span>
              ) : pdfState === "saved" ? (
                <motion.span
                  key="saved"
                  initial={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, transform: "translateY(4px)" }
                  }
                  animate={
                    reduceMotion
                      ? { opacity: 1 }
                      : { opacity: 1, transform: "translateY(0px)" }
                  }
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, transform: "translateY(-4px)" }
                  }
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved!</span>
                </motion.span>
              ) : (
                <motion.span
                  key="idle"
                  initial={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, transform: "translateY(4px)" }
                  }
                  animate={
                    reduceMotion
                      ? { opacity: 1 }
                      : { opacity: 1, transform: "translateY(0px)" }
                  }
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, transform: "translateY(-4px)" }
                  }
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Modal Body */}
      <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] flex items-center justify-center">
        <div className="w-full max-w-[560px]">
          <A4PaperPreview
            data={data}
            maxContainerWidth={560}
            bwPreview={bwPreview}
            interactiveRemoveMode={removeMode}
            editable={!removeMode}
            onRemoveElement={onToggleElement}
            onFieldChange={onFieldChange}
            onCustomFieldChange={onCustomFieldChange}
          />
        </div>
      </div>
    </div>
  );
};
