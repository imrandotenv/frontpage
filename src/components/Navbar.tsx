"use client";

import React from "react";
import { Download, Loader2, Share2 } from "lucide-react";

interface NavbarProps {
  onDownloadPdf?: () => void;
  onMagicFill?: () => void;
  onShare?: () => void;
  isGenerating?: boolean;
  progressText?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onDownloadPdf,
  onMagicFill,
  onShare,
  isGenerating = false,
  progressText = "",
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 no-print pt-[env(safe-area-inset-top,0px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#1e1b4b] text-white flex items-center justify-center font-bold text-xs">
            FP
          </div>
          <span className="font-bold text-slate-900 text-base tracking-tight">
            FrontPage
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {onMagicFill && (
            <button
              type="button"
              onClick={onMagicFill}
              className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Fill Example
            </button>
          )}

          {onShare && (
            <button
              type="button"
              onClick={onShare}
              className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5"
              title="Share website"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          )}

          {onDownloadPdf && (
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={isGenerating}
              className="hidden lg:flex min-h-[36px] px-4 py-1.5 bg-[#1e1b4b] hover:bg-[#2d296b] text-white rounded-lg text-xs font-semibold items-center gap-1.5 transition-colors disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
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
