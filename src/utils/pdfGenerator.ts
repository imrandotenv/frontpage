import jsPDF from "jspdf";
import { toJpeg, toPng } from "html-to-image";
import confetti from "canvas-confetti";

export interface GeneratePdfOptions {
  element: HTMLElement;
  studentName?: string;
  paperCode?: string;
  templateName?: string;
  pixelRatio?: number;
  onProgress?: (progress: number, stage: string) => void;
}

const dataUrlCache = new Map<string, string>();

async function fetchAsDataUrl(url: string): Promise<string> {
  const cached = dataUrlCache.get(url);
  if (cached) return cached;

  const response = await fetch(url, { cache: "force-cache" });
  if (!response.ok) {
    throw new Error(`Failed to load asset: ${url} (${response.status})`);
  }
  const blob = await response.blob();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

  dataUrlCache.set(url, dataUrl);
  return dataUrl;
}

/**
 * Temporarily inlines same-origin image paths (/assets/...) into cached data: URIs
 * and awaits decode so html-to-image never outputs blank frames on Safari/WebViews.
 */
async function withInlinedImages<T>(
  root: HTMLElement,
  task: () => Promise<T>
): Promise<T> {
  const imgs = Array.from(root.querySelectorAll("img"));
  const originals: Array<{ img: HTMLImageElement; src: string }> = [];

  try {
    await Promise.all(
      imgs.map(async (img) => {
        const currentSrc = img.getAttribute("src") || "";
        if (!currentSrc || currentSrc.startsWith("data:") || currentSrc.startsWith("blob:")) {
          if (img.decode) {
            await img.decode().catch(() => {});
          }
          return;
        }

        try {
          const resolvedUrl = new URL(currentSrc, window.location.href);
          if (resolvedUrl.origin !== window.location.origin) return;

          const dataUrl = await fetchAsDataUrl(resolvedUrl.href);
          originals.push({ img, src: currentSrc });
          img.setAttribute("src", dataUrl);
          if (img.decode) {
            await img.decode().catch(() => {});
          }
        } catch (err) {
          console.warn("Could not inline image for export:", currentSrc, err);
        }
      })
    );

    return await task();
  } finally {
    for (const { img, src } of originals) {
      img.setAttribute("src", src);
    }
  }
}

function sanitizePart(raw?: string, maxLen = 30): string {
  if (!raw) return "";
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, maxLen);
}

function buildExportFileName({
  studentName,
  paperCode,
  templateName,
  ext,
}: {
  studentName?: string;
  paperCode?: string;
  templateName?: string;
  ext: "pdf" | "png";
}): string {
  const safeName = sanitizePart(studentName, 30);
  const safeCode = sanitizePart(paperCode, 18);
  const safeTemplate = sanitizePart(templateName, 24) || "Cover";

  if (safeName && safeCode) {
    return `${safeName}_${safeCode}_CoverCraft.${ext}`;
  }
  if (safeName) {
    return `${safeName}_CoverCraft.${ext}`;
  }
  if (safeCode) {
    return `${safeCode}_CoverCraft.${ext}`;
  }
  return `CoverCraft_${safeTemplate}_A4.${ext}`;
}

async function waitNextFrame(): Promise<void> {
  await new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });
}

async function captureJpegForPdf(element: HTMLElement, pixelRatio: number): Promise<string> {
  const options = {
    quality: 0.92,
    pixelRatio,
    backgroundColor: "#ffffff",
    cacheBust: false,
  };

  let imgData = await toJpeg(element, options);

  // Safari/WebKit first-paint warm-up guard: retry once if SVG foreignObject rendered empty/tiny
  if (!imgData || imgData.length < 15000) {
    await toPng(element, { pixelRatio: 1, backgroundColor: "#ffffff" }).catch(() => "");
    await waitNextFrame();
    imgData = await toJpeg(element, options);
  }

  return imgData;
}

export async function generateFrontPagePdf({
  element,
  studentName = "",
  paperCode = "",
  templateName = "Classic",
  pixelRatio = 2,
  onProgress,
}: GeneratePdfOptions): Promise<void> {
  try {
    onProgress?.(20, "Preparing page canvas...");

    if (typeof document !== "undefined" && document.fonts) {
      try {
        await document.fonts.ready;
      } catch {
        // Ignore font wait timeout
      }
    }

    onProgress?.(50, "Rendering crisp graphics...");

    const imgData = await withInlinedImages(element, async () => {
      try {
        return await captureJpegForPdf(element, pixelRatio);
      } catch (renderError) {
        console.warn("JPEG rendering fallback triggered:", renderError);
        return await toPng(element, {
          pixelRatio: Math.min(pixelRatio, 2),
          backgroundColor: "#ffffff",
          cacheBust: false,
        });
      }
    });

    onProgress?.(75, "Compiling A4 PDF document...");

    // Standard A4 dimensions: 210mm x 297mm
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const imageFormat = imgData.startsWith("data:image/png") ? "PNG" : "JPEG";
    pdf.addImage(imgData, imageFormat, 0, 0, 210, 297, undefined, "FAST");

    onProgress?.(90, "Finalizing download...");

    const fileName = buildExportFileName({
      studentName,
      paperCode,
      templateName,
      ext: "pdf",
    });

    pdf.save(fileName);

    onProgress?.(100, "Completed!");

    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#38335b", "#c07f2b", "#de931f", "#38bdf8"],
      });
    } catch {
      // Decorative only
    }
  } catch (error) {
    console.error("Critical failure during PDF generation:", error);
    if (typeof window !== "undefined") {
      const shouldPrint = window.confirm(
        "Could not generate direct PDF file on this device. Would you like to use Quick Print (Save as PDF) instead?"
      );
      if (shouldPrint) {
        window.print();
        return;
      }
    }
    throw error;
  }
}

export async function downloadFrontPageImage({
  element,
  studentName = "",
  paperCode = "",
  templateName = "Classic",
  pixelRatio = 2,
}: {
  element: HTMLElement;
  studentName?: string;
  paperCode?: string;
  templateName?: string;
  pixelRatio?: number;
}): Promise<void> {
  if (typeof document !== "undefined" && document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue
    }
  }

  const dataUrl = await withInlinedImages(element, async () => {
    const first = await toPng(element, {
      pixelRatio,
      backgroundColor: "#ffffff",
      cacheBust: false,
    });
    if (!first || first.length < 15000) {
      await waitNextFrame();
      return await toPng(element, {
        pixelRatio,
        backgroundColor: "#ffffff",
        cacheBust: false,
      });
    }
    return first;
  });

  const fileName = buildExportFileName({
    studentName,
    paperCode,
    templateName,
    ext: "png",
  });

  const link = document.createElement("a");
  link.download = fileName;
  link.href = dataUrl;
  link.click();
}
