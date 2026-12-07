"use client";

import React, { useMemo } from "react";
import QRCode from "qrcode";

interface CanvasQrWatermarkProps {
  url?: string;
  size?: number;
  color?: string;
  opacity?: number;
  className?: string;
  showCaption?: boolean;
}

/**
 * Generates an inline vector QR code synchronously so html-to-image,
 * jsPDF, and browser print render it crisply with zero network latency.
 */
export const CanvasQrWatermark: React.FC<CanvasQrWatermarkProps> = ({
  url = "https://frontpage.ceimran.in",
  size = 40,
  color = "#0f172a",
  opacity = 0.25,
  className = "",
  showCaption = true,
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

  return (
    <div
      className={`pointer-events-none select-none flex flex-col items-start ${className}`}
      style={{ opacity }}
      aria-label={`QR code for ${url}`}
    >
      <div
        className="rounded-[2px] p-[2px]"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: "rgba(255,255,255,0.85)",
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
      {showCaption && (
        <span
          className="mt-0.5 font-mono leading-none tracking-tight"
          style={{
            fontSize: "6.5px",
            color,
          }}
        >
          frontpage.ceimran.in
        </span>
      )}
    </div>
  );
};
