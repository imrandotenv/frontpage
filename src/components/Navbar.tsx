"use client";

import React, { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Download,
  Loader2,
  RotateCcw,
  Check,
  ArrowLeft,
  MoreHorizontal,
  Users,
  HelpCircle,
} from "lucide-react";
import { ExportStatus } from "@/types";
import { SITE_NAME, SITE_SHORT } from "@/constants/site";

interface NavbarProps {
  mobileTab?: "editor" | "preview";
  onBackToEditor?: () => void;
  onDownloadPdf?: () => void;
  onMagicFill?: () => void;
  onReset?: () => void;
  onShareSubject?: () => void;
  onScrollToHero?: () => void;
  onScrollToTemplates?: () => void;
  isAutoSaved?: boolean;
  exportStatus?: ExportStatus;
  progressText?: string;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export const Navbar: React.FC<NavbarProps> = ({
  mobileTab = "editor",
  onBackToEditor,
  onDownloadPdf,
  onMagicFill,
  onReset,
  onShareSubject,
  onScrollToHero,
  onScrollToTemplates,
  exportStatus = { target: null, state: "idle" },
  progressText = "",
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const pdfState = exportStatus.target === "pdf" ? exportStatus.state : "idle";
  const isBusy = exportStatus.state === "generating";

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF7] border-b-2 border-[#111827] no-print pt-[env(safe-area-inset-top,0px)]">
      {/* Mobile Native Sub-Screen Preview Header */}
      {mobileTab === "preview" && (
        <div className="lg:hidden max-w-7xl mx-auto px-3 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToEditor}
            className="nb-btn min-h-[44px] px-3 bg-white text-[#111827] text-xs font-bold flex items-center gap-1.5"
            aria-label="Back to editor"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <span className="text-sm font-extrabold text-[#111827] tracking-tight">
            Sheet Preview
          </span>

          <span className="px-2.5 py-1 rounded-md bg-[#FB7185] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] text-[11px] font-mono font-extrabold text-[#111827]">
            A4
          </span>
        </div>
      )}

      {/* Desktop Header & Mobile Editor Header */}
      <div
        className={`${
          mobileTab === "preview" ? "hidden lg:flex" : "flex"
        } max-w-7xl mx-auto px-4 sm:px-6 h-15 items-center justify-between gap-3`}
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#FACC15] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] flex items-center justify-center font-mono font-black text-xs text-[#111827] shrink-0">
            {SITE_SHORT}
          </div>
          <span className="font-extrabold text-[#111827] text-base sm:text-lg tracking-tight leading-none">
            {SITE_NAME}
          </span>
          <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FB7185] border-2 border-[#111827] text-[11px] font-bold text-[#111827]">
            Assignment &amp; Lab PDF Studio
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {onScrollToTemplates && (
            <button
              type="button"
              onClick={onScrollToTemplates}
              className="hidden xl:inline-flex px-2.5 py-1.5 text-xs font-bold text-[#111827] hover:underline"
            >
              Templates
            </button>
          )}

          {onShareSubject && (
            <button
              type="button"
              onClick={onShareSubject}
              className="hidden lg:inline-flex px-2.5 py-1.5 text-xs font-bold text-[#111827] hover:underline items-center gap-1"
              title="Share Subject Link (For Classmates)"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Share Setup</span>
            </button>
          )}

          {onMagicFill && (
            <button
              type="button"
              onClick={onMagicFill}
              className="nb-btn min-h-[36px] px-3 py-1.5 bg-[#34D399] text-[#111827] text-xs font-bold"
            >
              <span className="lg:hidden">Sample</span>
              <span className="hidden lg:inline">Sample Data</span>
            </button>
          )}

          {/* Mobile Overflow Menu */}
          <div className="relative lg:hidden" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="nb-btn min-h-[38px] min-w-[38px] p-2 bg-white text-[#111827] flex items-center justify-center"
              aria-label="More options"
              aria-expanded={menuOpen}
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 nb-card py-1.5 z-50 text-xs">
                {onShareSubject && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onShareSubject();
                    }}
                    className="w-full px-3.5 py-2 text-left font-semibold text-[#111827] hover:bg-[#FFFDF7] flex items-center gap-2"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Share Subject Link</span>
                  </button>
                )}
                {onScrollToHero && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onScrollToHero();
                    }}
                    className="w-full px-3.5 py-2 text-left font-semibold text-[#111827] hover:bg-[#FFFDF7] flex items-center gap-2"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>How it Works</span>
                  </button>
                )}
                {onReset && (
                  <>
                    <div className="my-1 border-t-2 border-[#111827]/15" />
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onReset();
                      }}
                      className="w-full px-3.5 py-2 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-bold"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Form</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {onDownloadPdf && (
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={isBusy}
              className={`nb-btn hidden lg:flex min-h-[38px] min-w-[152px] justify-center px-4 py-1.5 text-xs font-bold items-center gap-1.5 disabled:opacity-75 ${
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
                    className="flex items-center gap-1.5"
                  >
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{progressText || "Exporting..."}</span>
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
                    <span>Download A4 PDF</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
