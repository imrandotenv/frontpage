"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { X, Copy, Check, Share2, ExternalLink } from "lucide-react";
import { CanvasQrWatermark } from "./CanvasQrWatermark";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  shareUrl?: string;
}

const emptySubscribe = () => () => {};

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  shareUrl = "https://frontpage.ceimran.in",
}) => {
  const [copied, setCopied] = useState(false);
  const canNativeShare = useSyncExternalStore(
    emptySubscribe,
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false
  );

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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy method
      const input = document.createElement("input");
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) {
      await handleCopy();
      return;
    }
    try {
      await navigator.share({
        title: "FrontPage — Assignment Cover Generator",
        text: "Create print-ready A4 assignment & lab cover pages in seconds.",
        url: shareUrl,
      });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        await handleCopy();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Share website link"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal / Mobile Bottom Sheet */}
      <div className="relative z-10 w-full sm:max-w-md bg-white border border-slate-200 rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-6 overscroll-contain max-h-[90dvh] overflow-y-auto">
        {/* Mobile grab handle */}
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900">Share FrontPage</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
            aria-label="Close share dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Rich Website Link Preview Card */}
        <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 mb-4">
          <div className="aspect-[1200/630] w-full bg-slate-900 overflow-hidden border-b border-slate-200 relative">
            <img
              src="/og-preview.png"
              alt="FrontPage Link Preview"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-3.5 bg-white">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 mb-1">
              <span>frontpage.ceimran.in</span>
              <ExternalLink className="w-3 h-3" />
            </div>
            <div className="text-xs font-bold text-slate-900 leading-snug">
              FrontPage — A4 Assignment &amp; Lab Cover Generator
            </div>
            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
              Print-ready A4 university cover pages, 6 academic templates, and instant PDF download.
            </p>
          </div>
        </div>

        {/* Copy Link Bar */}
        <div className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-200 bg-slate-50 mb-4">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Website URL"
            onClick={(e) => e.currentTarget.select()}
            className="flex-1 bg-transparent px-2.5 py-1.5 text-xs font-mono text-slate-700 focus:outline-none min-w-0"
          />
          <button
            type="button"
            onClick={handleCopy}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 active:scale-95 ${
              copied
                ? "bg-emerald-600 text-white"
                : "bg-[#1e1b4b] hover:bg-[#312e81] text-white"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>

        {/* Bottom Bento Row: QR Code + Device Share / WhatsApp */}
        <div className="grid grid-cols-12 gap-2.5">
          <div className="col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-3 flex flex-col items-center justify-center">
            <CanvasQrWatermark
              url={shareUrl}
              size={64}
              opacity={0.9}
              showCaption={false}
            />
            <span className="text-[10px] font-mono text-slate-500 mt-1.5">
              Scan to open
            </span>
          </div>

          <div className="col-span-7 flex flex-col gap-2 justify-between">
            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[#1e1b4b] hover:bg-[#312e81] text-white text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                <Share2 className="w-4 h-4 text-amber-300" />
                <span>Share Sheet</span>
              </button>
            )}

            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `FrontPage — A4 Assignment Cover Generator: ${shareUrl}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-4 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold flex items-center justify-center gap-2 border border-amber-200/80 active:scale-[0.98] transition-all"
            >
              <span>Share on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 border border-slate-200 active:scale-[0.98] transition-all"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? "Link Copied!" : "Copy Website URL"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
