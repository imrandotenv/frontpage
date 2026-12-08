"use client";

import React from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Download, Eye, Edit3, Printer, Share2, Loader2, Check } from "lucide-react";
import { ExportStatus } from "@/types";

interface MobileBottomBarProps {
  mobileTab: "editor" | "preview";
  onSelectTab: (tab: "editor" | "preview") => void;
  onDownloadPdf: () => void;
  onShare: () => void;
  onPrint: () => void;
  exportStatus: ExportStatus;
  progressText: string;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  mobileTab,
  onSelectTab,
  onDownloadPdf,
  onShare,
  onPrint,
  exportStatus,
  progressText,
}) => {
  const reduceMotion = useReducedMotion();
  const pdfState =
    exportStatus.target === "pdf" ? exportStatus.state : "idle";
  const isBusy = exportStatus.state === "generating";

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#FFFDF7] border-t-2 border-[#111827] px-2 sm:px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] no-print">
      <nav
        aria-label="Mobile Actions"
        className="max-w-md mx-auto flex items-center gap-1.5"
      >
        <LayoutGroup id="mobile-dock-switch">
          <div className="bg-white p-0.5 rounded-lg border-2 border-[#111827] flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab("editor")}
              className={`relative min-h-[40px] px-2 min-[380px]:px-2.5 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors ${
                mobileTab === "editor" ? "text-[#111827]" : "text-slate-500"
              }`}
            >
              {mobileTab === "editor" && (
                <motion.span
                  layoutId="mobile-tab-pill"
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                  className="absolute inset-0 rounded-md bg-[#FACC15] border border-[#111827]"
                  aria-hidden="true"
                />
              )}
              <Edit3 className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Edit</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab("preview")}
              className={`relative min-h-[40px] px-2 min-[380px]:px-2.5 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors ${
                mobileTab === "preview" ? "text-[#111827]" : "text-slate-500"
              }`}
            >
              {mobileTab === "preview" && (
                <motion.span
                  layoutId="mobile-tab-pill"
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                  className="absolute inset-0 rounded-md bg-[#FACC15] border border-[#111827]"
                  aria-hidden="true"
                />
              )}
              <Eye className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Preview</span>
            </button>
          </div>
        </LayoutGroup>

        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={isBusy}
          className={`nb-btn min-h-[44px] flex-1 min-w-0 px-2.5 font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-75 ${
            pdfState === "saved"
              ? "bg-emerald-600 text-white"
              : "bg-[#2563EB] text-white"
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
                className="flex items-center gap-1.5 min-w-0"
              >
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span className="truncate">{progressText || "Rendering..."}</span>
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
                <Check className="w-4 h-4 shrink-0" />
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
                <Download className="w-4 h-4 shrink-0" />
                <span className="min-[385px]:hidden">Save PDF</span>
                <span className="hidden min-[385px]:inline truncate">Download PDF</span>
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <button
          type="button"
          onClick={onShare}
          className="nb-btn min-h-[44px] min-w-[44px] bg-white text-[#111827] flex items-center justify-center shrink-0"
          title="Share link"
          aria-label="Share link"
        >
          <Share2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onPrint}
          className="nb-btn min-h-[44px] min-w-[44px] bg-white text-[#111827] flex items-center justify-center shrink-0"
          title="Print"
          aria-label="Print"
        >
          <Printer className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
};
