"use client";

import React from "react";
import { SITE_SHORT } from "@/constants/site";

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = "w-7 h-7" }) => {
  return (
    <div
      className={`rounded-lg bg-[#FACC15] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] flex items-center justify-center font-mono font-black text-xs text-[#111827] shrink-0 ${className}`}
      aria-hidden="true"
    >
      {SITE_SHORT}
    </div>
  );
};
