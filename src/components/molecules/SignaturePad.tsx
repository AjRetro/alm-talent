"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { PenLine, Type, RotateCcw } from "lucide-react";

export interface SignaturePadProps {
  value?: string; // Existing base64 PNG data URL or empty
  mode?: "DRAW" | "TYPE";
  onModeChange?: (mode: "DRAW" | "TYPE") => void;
  signerName?: string;
  onSignerNameChange?: (name: string) => void;
  onChange?: (signatureData: string, mode: "DRAW" | "TYPE", isEmpty: boolean) => void;
  onClear?: () => void;
  title?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  height?: number; // Visual canvas height in px (default 210)
  className?: string;
}

interface Point {
  x: number;
  y: number;
}

/**
 * Generates a clean, high-resolution PNG data URL for typed signatures
 */
function renderTypedSignatureToPNG(name: string, visualWidth = 600, visualHeight = 200): string {
  if (typeof document === "undefined" || !name.trim()) return "";
  const canvas = document.createElement("canvas");
  const dpr = Math.max(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(visualWidth * dpr);
  canvas.height = Math.floor(visualHeight * dpr);

  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, visualWidth, visualHeight);

  // Elegant cursive signature rendering
  ctx.fillStyle = "#18181B";
  ctx.font = `italic 42px "Brush Script MT", "Caveat", "Dancing Script", "Playfair Display", "Georgia", cursive, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const cleanName = name.trim();
  const centerY = visualHeight * 0.52;
  ctx.fillText(cleanName, visualWidth / 2, centerY);

  // Subtle natural signature flourish underline
  const metrics = ctx.measureText(cleanName);
  const textWidth = Math.min(metrics.width * 0.9, visualWidth * 0.8);
  const startX = visualWidth / 2 - textWidth / 2;
  const endX = visualWidth / 2 + textWidth / 2;
  const lineY = centerY + 24;

  ctx.beginPath();
  ctx.moveTo(startX, lineY);
  ctx.quadraticCurveTo(visualWidth / 2, lineY + 6, endX, lineY);
  ctx.strokeStyle = "#18181B";
  ctx.lineWidth = 1.75;
  ctx.lineCap = "round";
  ctx.stroke();

  return canvas.toDataURL("image/png");
}

export function SignaturePad({
  value = "",
  mode: controlledMode,
  onModeChange,
  signerName: controlledSignerName,
  onSignerNameChange,
  onChange,
  onClear,
  title = "Signature",
  description = "Draw your official digital signature or type your legal printed name.",
  required = false,
  disabled = false,
  height = 210,
  className = "",
}: SignaturePadProps) {
  const [internalMode, setInternalMode] = useState<"DRAW" | "TYPE">("DRAW");
  const mode = controlledMode ?? internalMode;

  const [internalSignerName, setInternalSignerName] = useState("");
  const signerName = controlledSignerName ?? internalSignerName;

  const [hasDrawn, setHasDrawn] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Multi-stroke storage for redraw on resize and exact smooth curves
  const strokesRef = useRef<Point[][]>([]);
  const currentStrokeRef = useRef<Point[]>([]);

  const handleSetMode = (newMode: "DRAW" | "TYPE") => {
    if (onModeChange) onModeChange(newMode);
    else setInternalMode(newMode);

    if (newMode === "TYPE") {
      const dataUrl = renderTypedSignatureToPNG(signerName);
      onChange?.(dataUrl, "TYPE", !signerName.trim());
    } else {
      const canvas = canvasRef.current;
      const isEmpty = !hasDrawn || strokesRef.current.length === 0;
      const dataUrl = isEmpty || !canvas ? "" : canvas.toDataURL("image/png");
      onChange?.(dataUrl, "DRAW", isEmpty);
    }
  };

  const handleSignerNameInput = (name: string) => {
    if (onSignerNameChange) onSignerNameChange(name);
    else setInternalSignerName(name);

    if (mode === "TYPE") {
      const dataUrl = renderTypedSignatureToPNG(name);
      onChange?.(dataUrl, "TYPE", !name.trim());
    }
  };

  /**
   * Redraw all stored strokes with high-fidelity quadratic smoothing
   */
  const redrawStrokes = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = "#18181B";
    ctx.lineWidth = 2.25;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const stroke of strokesRef.current) {
      if (stroke.length === 0) continue;
      if (stroke.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke[0].x, stroke[0].y, 1.125, 0, Math.PI * 2);
        ctx.fillStyle = "#18181B";
        ctx.fill();
        continue;
      }

      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);

      for (let i = 1; i < stroke.length - 1; i++) {
        const midX = (stroke[i].x + stroke[i + 1].x) / 2;
        const midY = (stroke[i].y + stroke[i + 1].y) / 2;
        ctx.quadraticCurveTo(stroke[i].x, stroke[i].y, midX, midY);
      }

      ctx.lineTo(stroke[stroke.length - 1].x, stroke[stroke.length - 1].y);
      ctx.stroke();
    }
  }, []);

  /**
   * Exact Pixel & HiDPI Canvas Resizing
   */
  const synchronizeCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.max(window.devicePixelRatio || 1, 1);
    const pixelWidth = Math.floor(rect.width * dpr);
    const pixelHeight = Math.floor(rect.height * dpr);

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    redrawStrokes(ctx);
  }, [redrawStrokes]);

  // Synchronize on mount, visibility, and window resize
  useEffect(() => {
    if (mode !== "DRAW") return;

    let animationFrameId: number;
    const resizeObserver = new ResizeObserver(() => {
      animationFrameId = requestAnimationFrame(synchronizeCanvasSize);
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Run after initial frame to guarantee modal DOM has rendered
    animationFrameId = requestAnimationFrame(() => {
      synchronizeCanvasSize();
    });

    window.addEventListener("resize", synchronizeCanvasSize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", synchronizeCanvasSize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [mode, synchronizeCanvasSize]);

  /**
   * Pointer Events: Guaranteed zero-offset coordinate calculations
   */
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    setHasDrawn(true);
    currentStrokeRef.current = [{ x, y }];

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.beginPath();
      ctx.arc(x, y, 1.125, 0, Math.PI * 2);
      ctx.fillStyle = "#18181B";
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const currentStroke = currentStrokeRef.current;
    currentStroke.push({ x, y });

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.strokeStyle = "#18181B";
    ctx.lineWidth = 2.25;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (currentStroke.length >= 3) {
      const p0 = currentStroke[currentStroke.length - 3];
      const p1 = currentStroke[currentStroke.length - 2];
      const p2 = currentStroke[currentStroke.length - 1];
      const mid1X = (p0.x + p1.x) / 2;
      const mid1Y = (p0.y + p1.y) / 2;
      const mid2X = (p1.x + p2.x) / 2;
      const mid2Y = (p1.y + p2.y) / 2;

      ctx.beginPath();
      ctx.moveTo(mid1X, mid1Y);
      ctx.quadraticCurveTo(p1.x, p1.y, mid2X, mid2Y);
      ctx.stroke();
    } else if (currentStroke.length === 2) {
      ctx.beginPath();
      ctx.moveTo(currentStroke[0].x, currentStroke[0].y);
      ctx.lineTo(currentStroke[1].x, currentStroke[1].y);
      ctx.stroke();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    setIsDrawing(false);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}

    if (currentStrokeRef.current.length > 0) {
      strokesRef.current.push([...currentStrokeRef.current]);
      currentStrokeRef.current = [];

      const canvas = canvasRef.current;
      if (canvas && onChange) {
        const dataUrl = canvas.toDataURL("image/png");
        onChange(dataUrl, "DRAW", false);
      }
    }
  };

  const handleClear = () => {
    strokesRef.current = [];
    currentStrokeRef.current = [];
    setHasDrawn(false);

    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, rect.width, rect.height);
      }
    }

    onClear?.();
    onChange?.("", mode, true);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Header with Title and Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-1">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#18181B] dark:text-[#FFFFFF]">
              {title}
            </span>
            {required && (
              <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#18181B] text-white dark:bg-white dark:text-[#18181B]">
                Required
              </span>
            )}
          </div>
          {description && (
            <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5 font-medium leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Draw vs Type Switcher Tabs */}
        <div className="inline-flex items-center p-1 bg-[#F4F4F5] dark:bg-[#27272A] rounded-xl border border-[#E4E4E7] dark:border-[#3F3F46] self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => handleSetMode("DRAW")}
            disabled={disabled}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              mode === "DRAW"
                ? "bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FFFFFF] shadow-sm"
                : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FFFFFF]"
            }`}
          >
            <PenLine className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Draw</span>
          </button>
          <button
            type="button"
            onClick={() => handleSetMode("TYPE")}
            disabled={disabled}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              mode === "TYPE"
                ? "bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FFFFFF] shadow-sm"
                : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FFFFFF]"
            }`}
          >
            <Type className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Type</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Canvas / Type Pad */}
      {mode === "DRAW" ? (
        <div ref={containerRef} data-lenis-prevent className="relative w-full touch-none">
          <div
            className="relative w-full rounded-2xl border-2 border-dashed border-[#E4E4E7] hover:border-[#18181B]/40 dark:border-[#3F3F46] dark:hover:border-white/40 bg-[#FFFFFF] dark:bg-[#18181B] transition-colors overflow-hidden shadow-sm touch-none overscroll-none"
            style={{ height: `${height}px` }}
          >
            {/* Visual Dashed Baseline Guide (Rendered behind canvas so it never exports into signature PNG) */}
            <div className="absolute inset-x-6 bottom-10 border-b border-dashed border-[#E4E4E7] dark:border-[#27272A] pointer-events-none flex items-center justify-between select-none">
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#A1A1AA] dark:text-[#71717A]">
                Sign Above Baseline
              </span>
              <span className="text-[9px] font-mono text-[#A1A1AA] dark:text-[#71717A]">
                ✕
              </span>
            </div>

            {/* Zero-Offset Pointer-Event Canvas */}
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: "none", userSelect: "none" }}
              className="absolute inset-0 w-full h-full cursor-crosshair touch-none overscroll-none select-none"
            />

            {/* Placeholder Prompt (Visible only before drawing) */}
            {!hasDrawn && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="flex items-center gap-2 text-xs font-bold text-[#A1A1AA] dark:text-[#71717A] uppercase tracking-wider">
                  <PenLine className="w-4 h-4" strokeWidth={1.75} />
                  <span>Click and draw signature with finger or mouse</span>
                </div>
              </div>
            )}

            {/* Clear Button */}
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled || !hasDrawn}
              className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] disabled:opacity-40 disabled:pointer-events-none text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
              <span>Clear</span>
            </button>
          </div>
        </div>
      ) : (
        /* Type Signature Mode */
        <div className="space-y-3">
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5">
              Full Legal Printed Name
            </label>
            <input
              type="text"
              value={signerName}
              onChange={(e) => handleSignerNameInput(e.target.value)}
              disabled={disabled}
              placeholder="e.g. Maria Santos"
              className="w-full bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 text-sm font-bold text-[#18181B] dark:text-[#FFFFFF] focus:border-[#18181B] dark:focus:border-[#FFFFFF] transition-all outline-none"
            />
          </div>

          {/* High-res Signature Preview */}
          <div
            className="w-full rounded-2xl border border-[#E4E4E7] dark:border-[#3F3F46] bg-[#FAFAFA] dark:bg-[#18181B]/60 p-5 flex flex-col items-center justify-center text-center relative overflow-hidden"
            style={{ minHeight: `${Math.max(height - 40, 140)}px` }}
          >
            {signerName.trim() ? (
              <>
                <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mb-2">
                  Generated Legal Electronic Signature
                </span>
                <p className="font-serif italic text-3xl sm:text-4xl text-[#18181B] dark:text-[#FFFFFF] tracking-wide select-none">
                  {signerName.trim()}
                </p>
                <div className="w-48 h-0.5 bg-[#18181B]/40 dark:bg-white/40 mt-3 rounded-full" />
                <span className="text-[9px] text-[#A1A1AA] dark:text-[#71717A] mt-2 font-mono">
                  Standard R.A. 8792 Electronic Signature Format
                </span>
              </>
            ) : (
              <p className="text-xs font-bold text-[#A1A1AA] dark:text-[#71717A] uppercase tracking-wider">
                Type your printed legal name above to generate signature preview
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
