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
        className="fixed inset-0 bg-[#111827]/60 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full sm:max-w-md bg-[#FFFDF7] border-2 border-[#111827] rounded-t-2xl sm:rounded-2xl shadow-[6px_6px_0px_#111827] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-5 overscroll-contain max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="text-sm font-extrabold text-[#111827] tracking-tight">
            Share Link
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn w-8 h-8 bg-white text-[#111827] flex items-center justify-center"
            aria-label="Close share dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* CR 1-Click Share Subject Setup Card */}
        {subjectShareUrl && (
          <div className="bg-white border-2 border-[#111827] rounded-xl shadow-[3px_3px_0px_#111827] p-3 mb-4 space-y-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#111827]">
                <Users className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>Classmate Subject Setup</span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5 flex items-center gap-1 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Pre-fills subject &amp; layout; excludes Name &amp; Roll No.</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleCopy("subject")}
              className={`nb-btn w-full min-h-[38px] px-3 text-xs font-bold flex items-center justify-center gap-1.5 ${
                copiedMode === "subject"
                  ? "bg-emerald-600 text-white"
                  : "bg-[#2563EB] text-white"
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

        {/* Mode Switch */}
        {subjectShareUrl && (
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border-2 border-[#111827] mb-3.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setShareMode("site")}
              className={`flex-1 py-1.5 rounded-lg transition-colors ${
                shareMode === "site"
                  ? "bg-[#FACC15] border-2 border-[#111827] text-[#111827]"
                  : "text-slate-600 hover:text-[#111827] border-2 border-transparent"
              }`}
            >
              Website Link
            </button>
            <button
              type="button"
              onClick={() => setShareMode("subject")}
              className={`flex-1 py-1.5 rounded-lg transition-colors ${
                shareMode === "subject"
                  ? "bg-[#FACC15] border-2 border-[#111827] text-[#111827]"
                  : "text-slate-600 hover:text-[#111827] border-2 border-transparent"
              }`}
            >
              Subject Link
            </button>
          </div>
        )}

        {/* Link Preview Card */}
        <div className="border-2 border-[#111827] rounded-xl overflow-hidden bg-white shadow-[3px_3px_0px_#111827] mb-4">
          <div className="aspect-[1200/630] w-full bg-[#FFFDF7] overflow-hidden border-b-2 border-[#111827]">
            <img
              src="/og-covercraft.png"
              alt={`${SITE_NAME} Link Preview`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-3 bg-white">
            <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-[#2563EB] mb-0.5">
              <span>{SITE_DOMAIN}</span>
              <ExternalLink className="w-3 h-3" />
            </div>
            <div className="text-xs font-extrabold text-[#111827]">
              {shareMode === "subject"
                ? `${SITE_NAME} — Shared Subject Cover Setup`
                : `${SITE_NAME} — Assignment & Lab Cover Page Maker`}
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2 font-medium">
              {shareMode === "subject"
                ? "Subject, semester, and template pre-filled — just enter your Name & Roll No."
                : "Create print-ready A4 college cover sheets without Word formatting headaches."}
            </p>
          </div>
        </div>

        {/* URL Copy Row */}
        <div className="flex items-center gap-2 p-1.5 rounded-xl border-2 border-[#111827] bg-white shadow-[2px_2px_0px_#111827] mb-4">
          <input
            type="text"
            readOnly
            value={activeUrl}
            aria-label={shareMode === "subject" ? "Subject Setup URL" : "Website URL"}
            onClick={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 bg-transparent px-2 py-1 text-xs sm:text-sm font-mono font-semibold text-[#111827] truncate focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleCopy(shareMode)}
            className={`nb-btn min-h-[38px] px-3 text-xs font-bold flex items-center gap-1.5 shrink-0 ${
              copiedMode === shareMode
                ? "bg-emerald-600 text-white"
                : "bg-[#FACC15] text-[#111827]"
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
          <div className="rounded-xl border-2 border-[#111827] bg-white shadow-[2px_2px_0px_#111827] p-2.5 flex flex-col items-center justify-center shrink-0">
            <CanvasQrWatermark
              url={activeUrl}
              size={58}
              opacity={0.95}
              showCaption={false}
              layout="vertical"
            />
            <span className="text-[10px] font-mono font-bold text-[#111827] mt-1">
              Scan QR
            </span>
          </div>

          <div className="flex-1 flex flex-col gap-2">
            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="nb-btn w-full min-h-[40px] px-3 bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center gap-2"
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
              className="nb-btn w-full min-h-[40px] px-3 bg-[#34D399] text-[#111827] text-xs font-bold flex items-center justify-center"
            >
              Share on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
