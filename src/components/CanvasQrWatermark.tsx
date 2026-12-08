"use client";

import React, { useMemo } from "react";
import QRCode from "qrcode";
import { SITE_DOMAIN, SITE_QR_URL } from "@/constants/site";

interface CanvasQrWatermarkProps {
  url?: string;
  size?: number;
  color?: string;
  opacity?: number;
  className?: string;
  showCaption?: boolean;
  layout?: "vertical" | "horizontal";
}

/**
 * Generates a high-contrast, B&W-printer-scannable inline vector QR code
 * synchronously so html-to-image, jsPDF, and browser print render it crisply.
 */
export const CanvasQrWatermark: React.FC<CanvasQrWatermarkProps> = ({
  url = SITE_QR_URL,
  size = 38,
  color = "#0f172a",
  opacity = 0.94,
  className = "",
  showCaption = true,
  layout = "horizontal",
}) => {
  const { pathData, moduleCount } = useMemo(() => {
    const qr = QRCode.create(url, { errorCorrectionLevel: "M" });
    const count = qr.modules.size;
    const data = qr.modules.data;
    const paths: string[] = [];

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (data[r * count + c]) {
          paths.push(`M${c},${r}h1v1h-1z`);
        }
      }
    }

    return {
      pathData: paths.join(""),
      moduleCount: count,
    };
  }, [url]);

  const qrBox = (
    <div
      className="rounded-[2px] p-[2px] border border-slate-200/90 shrink-0"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: "#ffffff",
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${moduleCount} ${moduleCount}`}
        shapeRendering="crispEdges"
        className="w-full h-full block"
      >
        <path d={pathData} fill={color} />
      </svg>
    </div>
  );

  if (layout === "vertical") {
    return (
      <div
        className={`pointer-events-none select-none flex flex-col items-start ${className}`}
        style={{ opacity }}
        aria-label={`QR code for ${url}`}
      >
        {qrBox}
        {showCaption && (
          <span
            className="mt-0.5 font-mono leading-none tracking-tight font-medium"
            style={{
              fontSize: "7px",
              color,
            }}
          >
            {SITE_DOMAIN}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none select-none inline-flex items-center gap-2 ${className}`}
      style={{ opacity }}
      aria-label={`QR code for ${url}`}
    >
      {qrBox}
      {showCaption && (
        <div className="flex flex-col leading-tight font-mono text-left">
          <span
            className="uppercase tracking-wider text-slate-400 font-medium"
            style={{ fontSize: "6.5px", lineHeight: "1.15" }}
          >
            MADE WITH COVERCRAFT
          </span>
          <span
            className="font-bold tracking-tight"
            style={{ fontSize: "7.5px", lineHeight: "1.2", color }}
          >
            {SITE_DOMAIN}
          </span>
        </div>
      )}
    </div>
  );
};
