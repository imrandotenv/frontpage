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
      <div className="max-w-7xl mx-auto pointer-events-auto rounded-2xl bg-white/85 backdrop-blur-xl border border-slate-200/80 shadow-sm px-3.5 sm:px-4 h-13 flex items-center justify-between">
        {/* Left: Clean Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-slate-950 text-white flex items-center justify-center font-bold text-xs tracking-tight shadow-2xs">
            FP
          </div>
          <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
            FrontPage
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {onMagicFill && (
            <button
              type="button"
              onClick={onMagicFill}
              className="min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-[0.97] rounded-xl transition-all flex items-center gap-1.5"
              title="Fill sample student details"
            >
              <Sparkles className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Sample Data</span>
            </button>
          )}

          {onShare && (
            <button
              type="button"
              onClick={onShare}
              className="min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-[0.97] rounded-xl transition-all flex items-center gap-1.5"
              title="Share FrontPage link"
            >
              <Share2 className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Share</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPrint}
            className="hidden sm:flex min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-[0.97] rounded-xl transition-all items-center gap-1.5"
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
              className="hidden lg:flex min-h-[38px] px-3.5 py-1.5 bg-slate-950 hover:bg-slate-800 active:scale-[0.97] text-white rounded-xl text-xs font-semibold items-center gap-1.5 transition-all disabled:opacity-60 shadow-2xs"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-300" />
                  <span>{progressText || "Exporting..."}</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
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
