"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { X, Copy, Check, Share2, ExternalLink, Users, ShieldCheck } from "lucide-react";
import { CanvasQrWatermark } from "./CanvasQrWatermark";
import { SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/constants/site";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  shareUrl?: string;
  subjectShareUrl?: string;
}

const emptySubscribe = () => () => {};

async function copyTextSafe(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const input = document.createElement("input");
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    document.body.removeChild(input);
  }
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  shareUrl = SITE_URL,
  subjectShareUrl,
}) => {
  const [copiedMode, setCopiedMode] = useState<"site" | "subject" | null>(null);
  const [shareMode, setShareMode] = useState<"site" | "subject">("site");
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

  const activeUrl =
    shareMode === "subject" && subjectShareUrl ? subjectShareUrl : shareUrl;

  const handleCopy = async (target: "site" | "subject") => {
    const text =
      target === "subject" && subjectShareUrl ? subjectShareUrl : shareUrl;
    if (target === "subject") {
      setShareMode("subject");
    }
    await copyTextSafe(text);
    setCopiedMode(target);
    window.setTimeout(() => setCopiedMode((curr) => (curr === target ? null : curr)), 2200);
  };

  const handleNativeShare = async () => {
    const shareTitle =
      shareMode === "subject"
        ? `${SITE_NAME} — Subject Cover Setup`
        : `${SITE_NAME} — Assignment Cover Generator`;
    const shareText =
      shareMode === "subject"
        ? "Open this link to load our subject details — just enter your Name & Roll No."
        : "Create clean A4 assignment & lab cover pages in seconds.";

    if (!navigator.share) {
      await handleCopy(shareMode);
      return;
    }
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: activeUrl,
      });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        await handleCopy(shareMode);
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
      <div
        className="fixed inset-0 bg-slate-950/50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full sm:max-w-md bg-white border border-slate-200 rounded-t-2xl sm:rounded-2xl shadow-xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-5 overscroll-contain max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="text-sm font-semibold text-slate-900">Share Link</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 flex items-center justify-center"
            aria-label="Close share dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* CR 1-Click Share Subject Setup Card */}
        {subjectShareUrl && (
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/55 p-3 mb-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-950">
                  <Users className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                  <span>Classmate Subject Setup</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>Pre-fills subject &amp; layout; excludes Name &amp; Roll No.</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopy("subject")}
              className={`w-full min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                copiedMode === "subject"
                  ? "bg-emerald-600 text-white"
                  : "bg-[#1e1b4b] hover:bg-[#2d296b] text-white"
              }`}
            >
              {copiedMode === "subject" ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Subject Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Share Subject Link (For Classmates)</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Mode Switch when Subject Link available */}
        {subjectShareUrl && (
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200 mb-3 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setShareMode("site")}
              className={`flex-1 py-1.5 rounded-md transition-colors ${
                shareMode === "site"
                  ? "bg-white text-slate-900 shadow-2xs font-semibold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Website Link
            </button>
            <button
              type="button"
              onClick={() => setShareMode("subject")}
              className={`flex-1 py-1.5 rounded-md transition-colors ${
                shareMode === "subject"
                  ? "bg-white text-slate-900 shadow-2xs font-semibold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Subject Link
            </button>
          </div>
        )}

        {/* Link Preview Card */}
        <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 mb-4">
          <div className="aspect-[1200/630] w-full bg-slate-100 overflow-hidden border-b border-slate-200">
            <img
              src="/og-preview.png"
              alt={`${SITE_NAME} Link Preview`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-3 bg-white">
            <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 mb-0.5">
              <span>{SITE_DOMAIN}</span>
              <ExternalLink className="w-3 h-3" />
            </div>
            <div className="text-xs font-semibold text-slate-900">
              {shareMode === "subject"
                ? `${SITE_NAME} — Shared Subject Cover Setup`
                : `${SITE_NAME} — Assignment & Lab Cover Page Maker`}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
              {shareMode === "subject"
                ? "Subject, semester, and template pre-filled — just enter your Name & Roll No."
                : "Create print-ready A4 college cover sheets without Word formatting headaches."}
            </p>
          </div>
        </div>

        {/* Copy Link Bar */}
        <div className="flex items-center gap-2 p-1 rounded-lg border border-slate-200 bg-slate-50 mb-4">
          <input
            type="text"
            readOnly
            value={activeUrl}
            aria-label={shareMode === "subject" ? "Subject Setup URL" : "Website URL"}
            onClick={(e) => e.currentTarget.select()}
            className="flex-1 bg-transparent px-2.5 py-1.5 text-xs font-mono text-slate-700 focus:outline-none min-w-0"
          />
          <button
            type="button"
            onClick={() => handleCopy(shareMode)}
            className={`min-h-[38px] px-3.5 rounded-md text-xs font-semibold flex items-center gap-1.5 shrink-0 ${
              copiedMode === shareMode
                ? "bg-emerald-600 text-white"
                : "bg-[#1e1b4b] hover:bg-[#2d296b] text-white"
            }`}
          >
            {copiedMode === shareMode ? (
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

        {/* QR + Share Actions */}
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 flex flex-col items-center justify-center shrink-0">
            <CanvasQrWatermark
              url={activeUrl}
              size={58}
              opacity={0.9}
              showCaption={false}
            />
            <span className="text-[10px] font-mono text-slate-500 mt-1">
              Scan QR
            </span>
          </div>

          <div className="flex-1 flex flex-col gap-2">
            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="w-full min-h-[40px] px-3 rounded-lg bg-[#1e1b4b] hover:bg-[#2d296b] text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share via Device</span>
              </button>
            )}

            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                shareMode === "subject"
                  ? `Load our ${SITE_NAME} cover setup & add your Name/Roll No: ${activeUrl}`
                  : `${SITE_NAME} — Assignment Cover Maker: ${activeUrl}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[40px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center border border-slate-200"
            >
              Share on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
