"use client";

import React, { useRef, useState, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FrontPageCanvas } from "./FrontPageCanvas";
import { StudentFormData } from "@/types";

interface A4PaperPreviewProps {
  data: StudentFormData;
  useImageHeader?: boolean;
  className?: string;
  maxContainerWidth?: number;
  fitHeight?: boolean;
  zoomOffset?: number;
  showGhostPlaceholders?: boolean;
  interactiveRemoveMode?: boolean;
  editable?: boolean;
  bwPreview?: boolean;
  activeField?: string | null;
  onRemoveElement?: (key: string) => void;
  onFieldChange?: (field: keyof StudentFormData, value: string) => void;
  onCustomFieldChange?: (id: string, part: "label" | "value", value: string) => void;
  onScaleCalculated?: (scalePercent: number) => void;
}

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export const A4PaperPreview: React.FC<A4PaperPreviewProps> = ({
  data,
  useImageHeader = false,
  className = "",
  maxContainerWidth,
  fitHeight = false,
  zoomOffset = 0,
  showGhostPlaceholders = true,
  interactiveRemoveMode = false,
  editable = false,
  bwPreview = false,
  activeField = null,
  onRemoveElement,
  onFieldChange,
  onCustomFieldChange,
  onScaleCalculated,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [baseScale, setBaseScale] = useState<number>(0.58);
  const lastReportedScale = useRef<number>(-1);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      const targetWidth = maxContainerWidth ? Math.min(width, maxContainerWidth) : width;

      const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
      const scaleByW = (targetWidth - 12) / A4_WIDTH_PX;
      const scaleByH =
        fitHeight && isDesktop && height > 120 ? (height - 12) / A4_HEIGHT_PX : Infinity;

      const calculatedScale = Math.max(0.1, Math.min(scaleByW, scaleByH));
      setBaseScale(calculatedScale);
    };

    updateScale();

    const resizeObserver = new ResizeObserver(() => {
      updateScale();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    window.addEventListener("resize", updateScale);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, [maxContainerWidth, fitHeight]);

  const effectiveScale = Math.max(0.08, Math.min(1.4, baseScale + zoomOffset));

  useEffect(() => {
    const rounded = Math.round(effectiveScale * 100);
    if (onScaleCalculated && lastReportedScale.current !== rounded) {
      lastReportedScale.current = rounded;
      onScaleCalculated(rounded);
    }
  }, [effectiveScale, onScaleCalculated]);

  const scaledWidth = Math.round(A4_WIDTH_PX * effectiveScale);
  const scaledHeight = Math.round(A4_HEIGHT_PX * effectiveScale);
  const isTinyThumbnail = Boolean(maxContainerWidth && maxContainerWidth < 180);
  const templateKey = data.templateId || "classic";

  return (
    <div
      ref={containerRef}
      className={`w-full flex ${
        zoomOffset > 0 ? "overflow-auto" : "overflow-hidden"
      } py-1 ${fitHeight ? "lg:h-full" : ""} ${className}`}
    >
      <div
        className={`relative m-auto overflow-hidden bg-white rounded-[2px] border-2 border-[#111827] shrink-0 shadow-[6px_6px_0px_rgba(17,24,39,0.22)] transition-[filter] duration-150 ${
          bwPreview ? "grayscale contrast-[1.08]" : ""
        }`}
        style={{
          width: `${scaledWidth}px`,
          height: `${scaledHeight}px`,
        }}
      >
        <div
          className="origin-top-left absolute top-0 left-0"
          style={{
            transform: `scale(${effectiveScale})`,
            width: `${A4_WIDTH_PX}px`,
            height: `${A4_HEIGHT_PX}px`,
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={templateKey}
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: "translateY(8px) scale(0.985)" }
              }
              animate={
                reduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, transform: "translateY(0px) scale(1)" }
              }
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: "translateY(-4px) scale(0.992)" }
              }
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="w-full h-full"
            >
              <FrontPageCanvas
                data={data}
                useImageHeader={useImageHeader}
                showGhostPlaceholders={showGhostPlaceholders}
                interactiveRemoveMode={interactiveRemoveMode}
                editable={editable && !isTinyThumbnail}
                activeField={activeField}
                onRemoveElement={onRemoveElement}
                onFieldChange={onFieldChange}
                onCustomFieldChange={onCustomFieldChange}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
