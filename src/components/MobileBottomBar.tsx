"use client";

import React from "react";
import { Download, Eye, Edit3, Printer, Share2, Loader2 } from "lucide-react";

interface MobileBottomBarProps {
  mobileTab: "editor" | "preview";
  onToggleTab: () => void;
  onDownloadPdf: () => void;
  onShare: () => void;
  onPrint: () => void;
  isGenerating: boolean;
  progressText: string;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  mobileTab,
  onToggleTab,
  onDownloadPdf,
  onShare,
  onPrint,
  isGenerating,
  progressText,
}) => {
  return (
    <div className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] inset-x-3 z-40 lg:hidden pointer-events-none no-print">
      <nav
        aria-label="Mobile Quick Actions"
        className="max-w-md mx-auto pointer-events-auto bg-white/95 backdrop-blur-2xl border border-indigo-200/80 p-1.5 rounded-full shadow-2xl shadow-indigo-950/15 flex items-center gap-1"
      >
        {/* Editor / Preview Switcher */}
        <button
          type="button"
          onClick={onToggleTab}
          className="min-h-[48px] px-3.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 rounded-full font-semibold text-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95 border border-indigo-200/80 shrink-0"
        >
          {mobileTab === "editor" ? (
            <>
              <Eye className="w-4 h-4 text-indigo-600" />
              <span>Preview</span>
            </>
          ) : (
            <>
              <Edit3 className="w-4 h-4 text-indigo-600" />
              <span>Edit</span>
            </>
          )}
        </button>

        {/* Download PDF Primary Button */}
        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={isGenerating}
          className="min-h-[48px] flex-1 px-4 bg-[#1e1b4b] hover:bg-[#312e81] text-white rounded-full font-semibold text-xs flex items-center justify-center gap-1.5 transition-transform shadow-md active:scale-95 disabled:opacity-75 disabled:pointer-events-none"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
              <span className="truncate">{progressText || "Rendering..."}</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4 text-amber-300" />
              <span>Download PDF</span>
            </>
          )}
        </button>

        {/* Share Button */}
        <button
          type="button"
          onClick={onShare}
          className="min-h-[48px] min-w-[48px] bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-full flex items-center justify-center transition-transform active:scale-95 border border-amber-200/80 shrink-0"
          title="Share Website Link"
          aria-label="Share Website Link"
        >
          <Share2 className="w-4 h-4" />
        </button>

        {/* Print Button */}
        <button
          type="button"
          onClick={onPrint}
          className="min-h-[48px] min-w-[48px] bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full flex items-center justify-center transition-transform active:scale-95 border border-slate-200/80 shrink-0"
          title="Print Cover Page"
          aria-label="Print Cover Page"
        >
          <Printer className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
};
