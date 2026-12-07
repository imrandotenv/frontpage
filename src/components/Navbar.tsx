"use client";

import React from "react";
import { Printer, Download, Loader2, Sparkles, Share2 } from "lucide-react";

interface NavbarProps {
  onPrint: () => void;
  onReset: () => void;
  onDownloadPdf?: () => void;
  onMagicFill?: () => void;
  onShare?: () => void;
  isGenerating?: boolean;
  progressText?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onPrint,
  onDownloadPdf,
  onMagicFill,
  onShare,
  isGenerating = false,
  progressText = "",
}) => {
  return (
    <header className="fixed top-2.5 sm:top-3.5 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none no-print pt-[env(safe-area-inset-top,0px)]">
      <div className="max-w-7xl mx-auto pointer-events-auto rounded-2xl bg-white/88 backdrop-blur-xl border border-indigo-100/90 shadow-sm shadow-indigo-950/5 px-3.5 sm:px-4 h-13 flex items-center justify-between">
        {/* Left: Brand */}
        <div className="flex items-center gap-2.5">
          <div className="relative w-7 h-7 rounded-lg bg-[#1e1b4b] text-white flex items-center justify-center font-bold text-xs tracking-tight shadow-xs ring-1 ring-amber-400/40">
            FP
          </div>
          <span className="font-bold text-[#1e1b4b] text-sm sm:text-base tracking-tight">
            FrontPage
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5">
          {onMagicFill && (
            <button
              type="button"
              onClick={onMagicFill}
              className="min-h-[38px] px-2.5 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50/90 hover:bg-amber-100 border border-amber-200/80 active:scale-[0.97] rounded-xl transition-all flex items-center gap-1.5"
              title="Fill sample student details"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden sm:inline">Sample Data</span>
            </button>
          )}

          {onShare && (
            <button
              type="button"
              onClick={onShare}
              className="min-h-[38px] px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50/90 hover:bg-indigo-100 border border-indigo-200/80 active:scale-[0.97] rounded-xl transition-all flex items-center gap-1.5"
              title="Share FrontPage link"
            >
              <Share2 className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Share</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPrint}
            className="hidden sm:flex min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#1e1b4b] hover:bg-slate-100 active:scale-[0.97] rounded-xl transition-all items-center gap-1.5"
            title="Print cover sheet"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          {onDownloadPdf && (
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={isGenerating}
              className="hidden lg:flex min-h-[38px] px-4 py-1.5 bg-[#1e1b4b] hover:bg-[#312e81] active:scale-[0.97] text-white rounded-xl text-xs font-semibold items-center gap-1.5 transition-all disabled:opacity-60 shadow-xs"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
                  <span>{progressText || "Exporting..."}</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-amber-300" />
                  <span>Download PDF</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
