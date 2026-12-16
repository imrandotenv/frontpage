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
  layout?: "vertical" | "horizontal";
}

/**
 * Generates a high-contrast, B&W-printer-scannable inline vector QR code
 * synchronously so html-to-image, jsPDF, and browser print render it crisply.
 */
export const CanvasQrWatermark: React.FC<CanvasQrWatermarkProps> = ({
  url = "https://covercraft.ceimran.in",
  size = 56,
  color = "#334155",
  opacity = 1,
  className = "",
  showCaption = false,
  layout = "vertical",
}) => {
  const { pathData, moduleCount } = useMemo(() => {
    const qr = QRCode.create(url, { errorCorrectionLevel: "L" });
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

  const margin = 1;
  const vbSize = moduleCount + margin * 2;

  const qrSvg = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={`${-margin} ${-margin} ${vbSize} ${vbSize}`}
      shapeRendering="crispEdges"
      className="block shrink-0"
      style={{ backgroundColor: "#FFFFFF" }}
    >
      <rect
        x={-margin}
        y={-margin}
        width={vbSize}
        height={vbSize}
        fill="#FFFFFF"
      />
      <path d={pathData} fill={color} />
    </svg>
  );

  if (layout === "horizontal") {
    return (
      <div
        className={`pointer-events-none select-none inline-flex items-center gap-2 ${className}`}
        style={{ opacity }}
        aria-label={`QR code for ${url}`}
      >
        {qrSvg}
        {showCaption && (
          <span
            className="font-mono font-bold tracking-tight"
            style={{ fontSize: "9px", color }}
          >
            covercraft.ceimran.in
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none select-none flex flex-col items-end ${className}`}
      style={{ opacity }}
      aria-label={`QR code for ${url}`}
    >
      {qrSvg}
      {showCaption && (
        <span
          className="mt-1 font-mono leading-none tracking-tight font-medium"
          style={{ fontSize: "9px", color }}
        >
          covercraft.ceimran.in
        </span>
      )}
    </div>
  );
};
