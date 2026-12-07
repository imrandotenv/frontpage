"use client";

import React from "react";
import { BrandLogo } from "./BrandLogo";

interface FooterProps {
  onShare?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onShare }) => {
  return (
    <footer className="w-full bg-white border-t border-slate-200 mt-8 pt-4 pb-22 lg:pb-5 text-slate-500 text-xs no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 text-slate-600">
          <BrandLogo className="w-5 h-5 shrink-0" />
          <span className="font-semibold text-slate-900">FrontPage</span>
          <span>—</span>
          <span>Free A4 Assignment Cover Generator</span>
        </div>

        <div className="flex items-center gap-3 text-slate-500">
          <span>
            Created by{" "}
            <a
              href="https://github.com/imrandotenv"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-800 hover:underline"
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
                className="hover:text-slate-900 hover:underline"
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
            className="hover:text-slate-900 hover:underline"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
};
