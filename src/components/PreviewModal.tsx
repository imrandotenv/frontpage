"use client";

import React, { useEffect } from "react";
import { A4PaperPreview } from "./A4PaperPreview";
import { StudentFormData } from "@/types";
import { X, Download, Printer, FileImage, Loader2 } from "lucide-react";

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: StudentFormData;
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
  onDownloadPdf,
  onDownloadImage,
  onPrint,
  isGenerating,
  progressText,
}) => {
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

  return (
    <div className="fixed inset-0 h-[100dvh] z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-between overflow-hidden no-print">
      {/* Modal Top Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-200 px-3.5 sm:px-5 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-3 flex items-center justify-between z-10 shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center justify-center"
            aria-label="Close fullscreen preview"
          >
            <X className="w-4 h-4" />
          </button>
          <h3 className="font-bold text-slate-900 text-sm tracking-tight">
            A4 Preview
          </h3>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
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
            className="min-h-[40px] px-3 py-1.5 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-semibold border border-slate-200"
            title="Download PNG Image"
          >
            <FileImage className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save PNG</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isGenerating}
            className="min-h-[40px] px-4 py-1.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 disabled:opacity-75 transition-all"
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

      {/* Modal Body / Scrollable Canvas Container */}
      <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] flex items-center justify-center">
        <div className="w-full max-w-[560px]">
          <A4PaperPreview data={data} maxContainerWidth={560} />
        </div>
      </div>
    </div>
  );
};
