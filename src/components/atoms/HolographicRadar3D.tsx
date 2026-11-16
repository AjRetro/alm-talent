// src/components/atoms/HolographicRadar3D.tsx
"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { CheckCircle2, Clock, ShieldCheck } from "lucide-react";

interface HolographicRadar3DProps {
  talentImage: string;
  talentName: string;
  talentRole: string;
  badgeText: string;
  statusText: string;
}

export function HolographicRadar3D({
  talentImage,
  talentName,
  talentRole,
  badgeText,
  statusText,
}: HolographicRadar3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isHovered = useRef<boolean>(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    let sweepAngle = 0;
    let pulseRadius = 0;
    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      sweepAngle += 0.024;
      pulseRadius = (pulseRadius + 0.6) % 95;

      if (isHovered.current) {
        targetTiltX = (mousePos.current.y / height - 0.5) * 12;
        targetTiltY = (mousePos.current.x / width - 0.5) * 15;
      } else {
        targetTiltX = 0;
        targetTiltY = 0;
      }
      tiltX += (targetTiltX - tiltX) * 0.08;
      tiltY += (targetTiltY - tiltY) * 0.08;

      const cx = width / 2 + tiltY;
      const cy = height / 2 + tiltX;
      const rx = width * 0.42;
      const ry = rx * 0.45; // Elliptical 3D perspective flattening

      // 1. Concentric 3D Perspective Radar Ellipses
      [1.0, 0.72, 0.45].forEach((scale, idx) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * scale, ry * scale, 0, 0, Math.PI * 2);
        ctx.strokeStyle =
          idx === 0
            ? "rgba(24, 24, 27, 0.2)"
            : idx === 1
            ? "rgba(24, 24, 27, 0.12)"
            : "rgba(24, 24, 27, 0.08)";
        ctx.lineWidth = 1.3;
        ctx.stroke();
      });

      // 2. Crosshair Grid Lines in 3D Perspective
      ctx.beginPath();
      ctx.moveTo(cx - rx * 1.1, cy);
      ctx.lineTo(cx + rx * 1.1, cy);
      ctx.moveTo(cx, cy - ry * 1.2);
      ctx.lineTo(cx, cy + ry * 1.2);
      ctx.strokeStyle = "rgba(24, 24, 27, 0.09)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // 3. Sweeping Radar Beam (Sector)
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.ellipse(
        cx,
        cy,
        rx * 0.95,
        ry * 0.95,
        0,
        sweepAngle - 0.45,
        sweepAngle
      );
      ctx.closePath();
      ctx.fillStyle = "rgba(24, 24, 27, 0.06)";
      ctx.fill();

      // Sweeping Beam Leading Line
      const lx = cx + Math.cos(sweepAngle) * rx * 0.95;
      const ly = cy + Math.sin(sweepAngle) * ry * 0.95;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(lx, ly);
      ctx.strokeStyle = "rgba(24, 24, 27, 0.35)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // 4. Expanding Radar Pulse Ping
      ctx.beginPath();
      ctx.ellipse(
        cx,
        cy,
        pulseRadius * 1.2,
        pulseRadius * 0.54,
        0,
        0,
        Math.PI * 2
      );
      const pulseAlpha = Math.max(0, (1 - pulseRadius / 95) * 0.25);
      ctx.strokeStyle = `rgba(24, 24, 27, ${pulseAlpha})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mousePos.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    isHovered.current = true;
  };

  const handleMouseLeave = () => {
    isHovered.current = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[210px] sm:h-[230px] rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] overflow-hidden flex items-center justify-center [perspective:1200px] select-none group"
    >
      {/* 3D Radar Canvas Background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Plane Z: 0px -> Suspended Centerpiece Keycard */}
      <div
        style={{ transformStyle: "preserve-3d" }}
        className="relative z-10 flex items-center gap-3.5 p-3 rounded-2xl bg-white/85 backdrop-blur-md border border-[#E4E4E7] shadow-[0_12px_30px_rgba(24,24,27,0.08)] group-hover:scale-105 group-hover:shadow-[0_20px_40px_rgba(24,24,27,0.12)] transition-all duration-300"
      >
        {/* Floating Talent Avatar */}
        <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 border-white shadow-md">
          <Image
            src={talentImage}
            alt={talentName}
            fill
            loading="lazy"
            decoding="async"
            sizes="60px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        </div>

        {/* Talent Details */}
        <div className="min-w-0 pr-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-xs font-heading font-black text-[#18181B] truncate">
              {talentName}
            </span>
            <span className="inline-flex items-center gap-0.5 text-[8.5px] font-sans font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
              <CheckCircle2 className="w-2.5 h-2.5" strokeWidth={1.75} /> Verified
            </span>
          </div>
          <p className="text-[10px] font-sans text-[#71717A] truncate font-medium">
            {talentRole}
          </p>
          <span className="inline-block mt-1 text-[8.5px] font-heading font-bold text-[#18181B] bg-[#F4F4F5] px-2 py-0.5 rounded border border-[#E4E4E7]">
            {badgeText}
          </span>
        </div>
      </div>

      {/* Floating 3D Status Beacon (Top Right) */}
      <div className="absolute top-3 right-3 z-20 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#18181B] text-white text-[9px] font-heading font-bold tracking-wider uppercase shadow-md group-hover:scale-105 transition-transform duration-300">
          <Clock className="w-3 h-3 text-white" strokeWidth={1.75} />
          {statusText}
        </span>
      </div>
    </div>
  );
}
