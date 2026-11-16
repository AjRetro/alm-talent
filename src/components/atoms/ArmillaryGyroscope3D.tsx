// src/components/atoms/ArmillaryGyroscope3D.tsx
"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { CheckCircle2, Bot } from "lucide-react";

interface ArmillaryGyroscope3DProps {
  talentImage: string;
  talentName: string;
  talentRole: string;
  badgeText: string;
  statusText: string;
}

export function ArmillaryGyroscope3D({
  talentImage,
  talentName,
  talentRole,
  badgeText,
  statusText,
}: ArmillaryGyroscope3DProps) {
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

    // 3D Armillary Gyroscope Physics State
    let angleX = 0;
    let angleY = 0;
    let angleZ = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;

    const fov = 340;

    // Project 3D coordinate (x, y, z) to 2D screen coordinate
    function project(x: number, y: number, z: number, cx: number, cy: number) {
      const scale = fov / (fov + z);
      return {
        x: cx + x * scale,
        y: cy + y * scale,
        scale,
        visible: z > -fov,
      };
    }

    // Rotate point around Euler angles
    function rotatePoint(
      x: number,
      y: number,
      z: number,
      rotX: number,
      rotY: number,
      rotZ: number
    ) {
      // Rotate around X
      let y1 = y * Math.cos(rotX) - z * Math.sin(rotX);
      let z1 = y * Math.sin(rotX) + z * Math.cos(rotX);

      // Rotate around Y
      let x2 = x * Math.cos(rotY) + z1 * Math.sin(rotY);
      let z2 = -x * Math.sin(rotY) + z1 * Math.cos(rotY);

      // Rotate around Z
      let x3 = x2 * Math.cos(rotZ) - y1 * Math.sin(rotZ);
      let y3 = x2 * Math.sin(rotZ) + y1 * Math.cos(rotZ);

      return { x: x3, y: y3, z: z2 };
    }

    // Render continuous 3D ring with depth shading
    function draw3DRing(
      context: CanvasRenderingContext2D,
      radius: number,
      rotX: number,
      rotY: number,
      rotZ: number,
      strokeColor: string,
      lineWidth: number,
      segments = 48
    ) {
      const cx = width / 2;
      const cy = height / 2;
      const points: { x: number; y: number; z: number }[] = [];

      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        const px = Math.cos(theta) * radius;
        const py = Math.sin(theta) * radius;
        const pz = 0;
        points.push(rotatePoint(px, py, pz, rotX, rotY, rotZ));
      }

      context.beginPath();
      let firstVisible = false;

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const proj = project(p.x, p.y, p.z, cx, cy);

        if (!proj.visible) continue;

        if (!firstVisible) {
          context.moveTo(proj.x, proj.y);
          firstVisible = true;
        } else {
          context.lineTo(proj.x, proj.y);
        }
      }

      context.closePath();
      context.strokeStyle = strokeColor;
      context.lineWidth = lineWidth;
      context.stroke();
    }

    // Render orbiting specular light nodes
    function drawOrbitingNode(
      context: CanvasRenderingContext2D,
      radius: number,
      rotX: number,
      rotY: number,
      rotZ: number,
      orbitPhase: number
    ) {
      const cx = width / 2;
      const cy = height / 2;
      const px = Math.cos(orbitPhase) * radius;
      const py = Math.sin(orbitPhase) * radius;
      const p = rotatePoint(px, py, 0, rotX, rotY, rotZ);
      const proj = project(p.x, p.y, p.z, cx, cy);

      if (!proj.visible) return;

      const nodeRadius = Math.max(1.8, 3.8 * proj.scale);
      const alpha = p.z > 0 ? 0.95 : 0.25;

      context.beginPath();
      context.arc(proj.x, proj.y, nodeRadius, 0, Math.PI * 2);
      context.fillStyle = `rgba(24, 24, 27, ${alpha})`;
      context.fill();

      // Specular corona when node is in foreground
      if (p.z > 15) {
        context.beginPath();
        context.arc(proj.x, proj.y, nodeRadius * 2.2, 0, Math.PI * 2);
        context.fillStyle = `rgba(24, 24, 27, ${alpha * 0.18})`;
        context.fill();
      }
    }

    // Animation Render Loop (60–120 FPS via RAF)
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Autonomous rotation speeds
      angleX += 0.009;
      angleY += 0.013;
      angleZ += 0.006;

      // Smooth mouse tilt spring physics
      if (isHovered.current) {
        targetTiltX = (mousePos.current.y / height - 0.5) * 0.45;
        targetTiltY = (mousePos.current.x / width - 0.5) * 0.55;
      } else {
        targetTiltX = 0;
        targetTiltY = 0;
      }
      currentTiltX += (targetTiltX - currentTiltX) * 0.08;
      currentTiltY += (targetTiltY - currentTiltY) * 0.08;

      const baseRadius = Math.min(width, height) * 0.44;

      // 1. Outer Equatorial Ring (Platinum hairline)
      draw3DRing(
        ctx,
        baseRadius,
        currentTiltX,
        angleY + currentTiltY,
        0,
        "rgba(24, 24, 27, 0.16)",
        1.5
      );
      drawOrbitingNode(
        ctx,
        baseRadius,
        currentTiltX,
        angleY + currentTiltY,
        0,
        angleY * 2.4
      );

      // 2. Meridian Polar Ring (Tilted at 65° on X)
      draw3DRing(
        ctx,
        baseRadius * 0.82,
        Math.PI * 0.36 + currentTiltX,
        currentTiltY,
        angleZ,
        "rgba(24, 24, 27, 0.25)",
        1.75
      );
      drawOrbitingNode(
        ctx,
        baseRadius * 0.82,
        Math.PI * 0.36 + currentTiltX,
        currentTiltY,
        angleZ,
        angleZ * 2.1
      );

      // 3. Inner Oblique Counter-Rotating Ring
      draw3DRing(
        ctx,
        baseRadius * 0.65,
        angleX * 0.8 + currentTiltX,
        -angleY + currentTiltY,
        Math.PI * 0.25,
        "rgba(24, 24, 27, 0.35)",
        2
      );
      drawOrbitingNode(
        ctx,
        baseRadius * 0.65,
        angleX * 0.8 + currentTiltX,
        -angleY + currentTiltY,
        Math.PI * 0.25,
        -angleY * 2.8
      );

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
      {/* 3D Canvas Background Projection */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Plane Z: 0px -> Centerpiece 3D Talent Card */}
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

      {/* Plane Z: +40px -> Floating Fast Pass 3D Beacon (Top Right) */}
      <div className="absolute top-3 right-3 z-20 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#18181B] text-white text-[9px] font-heading font-bold tracking-wider uppercase shadow-md group-hover:scale-105 transition-transform duration-300">
          <Bot className="w-3 h-3 text-white" strokeWidth={1.75} />
          {statusText}
        </span>
      </div>
    </div>
  );
}
