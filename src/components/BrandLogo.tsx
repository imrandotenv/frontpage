"use client";

import React from "react";

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = "w-7 h-7" }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#1e1b4b" />
      <path
        d="M9 6.5C9 5.94772 9.44772 5.5 10 5.5H18.2L23 10.3V25.5C23 26.0523 22.5523 26.5 22 26.5H10C9.44772 26.5 9 26.0523 9 25.5V6.5Z"
        fill="#ffffff"
      />
      <path
        d="M18.2 5.5L23 10.3H19.2C18.6477 10.3 18.2 9.85228 18.2 9.3V5.5Z"
        fill="#f59e0b"
      />
      <rect x="12" y="13" width="8" height="2" rx="1" fill="#1e1b4b" />
      <rect x="12" y="17" width="6" height="1.6" rx="0.8" fill="#64748b" />
      <rect x="12" y="20.4" width="7.5" height="1.6" rx="0.8" fill="#cbd5e1" />
    </svg>
  );
};
