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
    <div className="fixed inset-0 h-[100dvh] z-50 bg-[#0f1024]/75 backdrop-blur-sm flex flex-col justify-between overflow-hidden no-print">
      {/* Modal Top Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-indigo-100 px-3.5 sm:px-5 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-3 flex items-center justify-between z-10 shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] p-2 rounded-xl text-slate-600 hover:text-[#1e1b4b] hover:bg-indigo-50 transition-colors flex items-center justify-center"
            aria-label="Close fullscreen preview"
          >
            <X className="w-4 h-4" />
          </button>
          <h3 className="font-bold text-[#1e1b4b] text-sm tracking-tight">
            A4 Preview
          </h3>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setRemoveMode((v) => !v)}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 text-xs font-semibold border ${
              removeMode
                ? "bg-rose-50 border-rose-300 text-rose-700"
                : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 border-slate-200"
            }`}
            title="Click elements on sheet to remove them"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {removeMode ? "Done Removing" : "Remove Items"}
            </span>
          </button>

          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={onRestoreAllElements}
              className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center gap-1"
              title="Restore removed elements"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Restore ({hiddenCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPrint}
            className="min-h-[40px] px-3 py-1.5 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors hidden sm:flex items-center gap-1.5 text-xs font-semibold border border-slate-200"
            title="Print"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={onDownloadImage}
            className="min-h-[40px] px-3 py-1.5 text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-200 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-semibold border border-slate-200"
            title="Download PNG Image"
          >
            <FileImage className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PNG</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isGenerating}
            className="min-h-[40px] px-4 py-1.5 bg-[#1e1b4b] hover:bg-[#312e81] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 disabled:opacity-75 transition-all"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
                <span>{progressText || "Generating..."}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-amber-300" />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Modal Body / Scrollable Canvas Container */}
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
