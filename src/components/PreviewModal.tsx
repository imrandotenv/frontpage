"use client";

import React, { useEffect, useState } from "react";
import { A4PaperPreview } from "./A4PaperPreview";
import { StudentFormData } from "@/types";
import {
  X,
  Download,
  Printer,
  FileImage,
  Loader2,
  Eraser,
  RotateCcw,
} from "lucide-react";

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: StudentFormData;
  onToggleElement: (key: string) => void;
  onRestoreAllElements: () => void;
  onDownloadPdf: () => void;
  onDownloadImage: () => void;
  onPrint: () => void;
  isGenerating: boolean;
  progressText: string;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({
  isOpen,
  onClose,
  data,
  onToggleElement,
  onRestoreAllElements,
  onDownloadPdf,
  onDownloadImage,
  onPrint,
  isGenerating,
  progressText,
}) => {
  const [removeMode, setRemoveMode] = useState(false);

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
            className="min-h-[38px] px-3 py-1.5 text-slate-700 hover:bg-slate-100 rounded-lg flex items-center gap-1.5 text-xs font-medium border border-slate-200"
          >
            <FileImage className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PNG</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isGenerating}
            className="min-h-[38px] px-4 py-1.5 bg-[#1e1b4b] hover:bg-[#2d296b] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 disabled:opacity-75"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{progressText || "Generating..."}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Modal Body */}
      <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] flex items-center justify-center">
        <div className="w-full max-w-[560px]">
          <A4PaperPreview
            data={data}
            maxContainerWidth={560}
            interactiveRemoveMode={removeMode}
            onRemoveElement={onToggleElement}
          />
        </div>
      </div>
    </div>
  );
};
