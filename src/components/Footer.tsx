"use client";

import React from "react";

interface FooterProps {
  onPrint?: () => void;
  onReset?: () => void;
  onShare?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onShare }) => {
  return (
    <footer className="w-full bg-white/90 border-t border-indigo-100/80 mt-10 pt-5 pb-28 lg:pb-6 text-slate-500 text-xs no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-slate-600">
          <span className="font-semibold text-[#1e1b4b]">FrontPage</span>
          <span>—</span>
          <span>Assignment Cover Generator</span>
        </div>

        <div className="flex items-center gap-3.5 text-slate-500">
          <span>
            Created by{" "}
            <a
              href="https://github.com/imrandotenv"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#1e1b4b] hover:text-indigo-700 hover:underline"
            >
              MD Imran Ahmad
            </a>
          </span>
          {onShare && (
            <>
              <span>•</span>
              <button
                type="button"
                onClick={onShare}
                className="text-indigo-700 hover:text-indigo-900 hover:underline font-medium"
              >
                Share
              </button>
            </>
          )}
          <span>•</span>
          <a
            href="https://github.com/imrandotenv/frontpage"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#1e1b4b] hover:underline"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
};
