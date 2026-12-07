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
    <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white border-t border-slate-200 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] no-print">
      <nav
        aria-label="Mobile Actions"
        className="max-w-md mx-auto flex items-center gap-2"
      >
        <button
          type="button"
          onClick={onToggleTab}
          className="min-h-[44px] px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-medium text-xs flex items-center justify-center gap-1.5 shrink-0 active:scale-95 transition-transform"
        >
          {mobileTab === "editor" ? (
            <>
              <Eye className="w-4 h-4" />
              <span>Preview</span>
            </>
          ) : (
            <>
              <Edit3 className="w-4 h-4" />
              <span>Edit</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={isGenerating}
          className="min-h-[44px] flex-1 px-4 bg-[#1e1b4b] hover:bg-[#2d296b] text-white rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform disabled:opacity-75"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="truncate">{progressText || "Rendering..."}</span>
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
          onClick={onShare}
          className="min-h-[44px] min-w-[44px] bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center justify-center active:scale-95 transition-transform shrink-0"
          title="Share link"
          aria-label="Share link"
        >
          <Share2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onPrint}
          className="min-h-[44px] min-w-[44px] bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center justify-center active:scale-95 transition-transform shrink-0"
          title="Print"
          aria-label="Print"
        >
          <Printer className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
};
