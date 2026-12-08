"use client";

import React from "react";
import { Share2 } from "lucide-react";
import { TemplateId } from "@/types";
import { SITE_DOMAIN, SITE_NAME, SITE_SHORT } from "@/constants/site";

interface FooterProps {
  onShare?: () => void;
  onShareSubject?: () => void;
  onSelectTemplate?: (id: TemplateId) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onShare,
  onShareSubject,
  onSelectTemplate,
}) => {
  return (
    <footer className="w-full bg-white border-t-2 border-[#111827] mt-10 pt-8 pb-24 lg:pb-10 text-[#111827] text-xs no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          {/* Brand & Purpose Block */}
          <div className="max-w-md space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#FACC15] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] flex items-center justify-center font-mono font-black text-[11px] text-[#111827] shrink-0">
                {SITE_SHORT}
              </div>
              <span className="font-extrabold text-[#111827] text-sm tracking-tight">
                {SITE_NAME}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Zero-backend A4 cover page studio for university assignments, lab
              reports &amp; project files. 100% private in your browser.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold text-[#111827]">
            <button
              type="button"
              onClick={() => onSelectTemplate?.("classic")}
              className="hover:text-[#2563EB] hover:underline transition-colors"
            >
              Classic Campus
            </button>
            <button
              type="button"
              onClick={() => onSelectTemplate?.("lab")}
              className="hover:text-[#2563EB] hover:underline transition-colors"
            >
              Lab Report
            </button>
            <button
              type="button"
              onClick={() => onSelectTemplate?.("minimal")}
              className="hover:text-[#2563EB] hover:underline transition-colors"
            >
              Formal Seal
            </button>
            {onShareSubject && (
              <button
                type="button"
                onClick={onShareSubject}
                className="hover:text-[#2563EB] hover:underline transition-colors"
              >
                Share Subject Link
              </button>
            )}
            <a
              href="https://github.com/imrandotenv/frontpage"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#2563EB] hover:underline transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>

        {/* Bottom Meta Bar */}
        <div className="pt-4 border-t-2 border-[#111827]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-600">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
            <span>
              Built by{" "}
              <a
                href="https://github.com/imrandotenv"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#111827] hover:underline"
              >
                MD Imran Ahmad
              </a>
            </span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="font-medium">100% Client-Side · No Login</span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-[#111827]">
              {SITE_DOMAIN}
            </span>
          </div>

          {onShare && (
            <button
              type="button"
              onClick={onShare}
              className="nb-btn px-3 py-1.5 bg-[#FACC15] text-[#111827] font-bold inline-flex items-center gap-1.5 shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Site</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};
