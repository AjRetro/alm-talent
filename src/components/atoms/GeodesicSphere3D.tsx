// src/components/atoms/GeodesicSphere3D.tsx
"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { CheckCircle2, Calendar } from "lucide-react";

interface GeodesicSphere3DProps {
  talentImage: string;
  talentName: string;
  talentRole: string;
  badgeText: string;
  statusText: string;
}

export function GeodesicSphere3D({
  talentImage,
  talentName,
  talentRole,
  badgeText,
  statusText,
}: GeodesicSphere3DProps) {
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

    // 3D Sphere Geodesic Math
    let angleX = 0.2;
    let angleY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;

    const fov = 350;

    function project(x: number, y: number, z: number, cx: number, cy: number) {
      const scale = fov / (fov + z);
      return {
        x: cx + x * scale,
        y: cy + y * scale,
        scale,
        visible: z > -fov,
      };
    }

    function rotatePoint(
      x: number,
      y: number,
      z: number,
      rotX: number,
      rotY: number
    ) {
      // Rotate around X
      let y1 = y * Math.cos(rotX) - z * Math.sin(rotX);
      let z1 = y * Math.sin(rotX) + z * Math.cos(rotX);

      // Rotate around Y
      let x2 = x * Math.cos(rotY) + z1 * Math.sin(rotY);
      let z2 = -x * Math.sin(rotY) + z1 * Math.cos(rotY);

      return { x: x2, y: y1, z: z2 };
    }

    // Pre-calculate 3D latitude & longitude ring points
    const sphereRadius = 90;
    const latRings = [-50, -25, 0, 25, 50]; // Y offsets for latitude rings
    const lonAngles = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4]; // Longitude circles

    // Calendar Date Vertex Nodes mapped on the 3D sphere surface
    const dateNodes = [
      { lat: 0.3, lon: 0.2, label: "May 8 ✓" },
      { lat: -0.4, lon: 1.4, label: "May 15" },
      { lat: 0.6, lon: 2.8, label: "Jun 02" },
      { lat: -0.2, lon: 4.1, label: "Jun 18" },
      { lat: 0.5, lon: 5.2, label: "Jul 04" },
    ];

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Autonomous rotation
      angleY += 0.009;
      angleX += 0.004;

      if (isHovered.current) {
        targetTiltX = (mousePos.current.y / height - 0.5) * 0.5;
        targetTiltY = (mousePos.current.x / width - 0.5) * 0.6;
      } else {
        targetTiltX = 0;
        targetTiltY = 0;
      }
      currentTiltX += (targetTiltX - currentTiltX) * 0.08;
      currentTiltY += (targetTiltY - currentTiltY) * 0.08;

      const rotX = angleX + currentTiltX;
      const rotY = angleY + currentTiltY;
      const cx = width / 2;
      const cy = height / 2;

      // 1. Draw Latitude Circles in 3D
      latRings.forEach((latY) => {
        const ringRad = Math.sqrt(
          Math.max(0, sphereRadius * sphereRadius - latY * latY)
        );
        ctx.beginPath();
        let first = true;
        const segs = 36;
        for (let i = 0; i <= segs; i++) {
          const theta = (i / segs) * Math.PI * 2;
          const px = Math.cos(theta) * ringRad;
          const pz = Math.sin(theta) * ringRad;
          const p = rotatePoint(px, latY, pz, rotX, rotY);
          const proj = project(p.x, p.y, p.z, cx, cy);

          if (!proj.visible) continue;
          if (first) {
            ctx.moveTo(proj.x, proj.y);
            first = false;
          } else {
            ctx.lineTo(proj.x, proj.y);
          }
        }
        ctx.strokeStyle = "rgba(24, 24, 27, 0.12)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // 2. Draw Longitude Circles in 3D
      lonAngles.forEach((lonAngle) => {
        ctx.beginPath();
        let first = true;
        const segs = 36;
        for (let i = 0; i <= segs; i++) {
          const theta = (i / segs) * Math.PI * 2;
          const px = Math.cos(theta) * sphereRadius * Math.cos(lonAngle);
          const py = Math.sin(theta) * sphereRadius;
          const pz = Math.cos(theta) * sphereRadius * Math.sin(lonAngle);
          const p = rotatePoint(px, py, pz, rotX, rotY);
          const proj = project(p.x, p.y, p.z, cx, cy);

          if (!proj.visible) continue;
          if (first) {
            ctx.moveTo(proj.x, proj.y);
            first = false;
          } else {
            ctx.lineTo(proj.x, proj.y);
          }
        }
        ctx.strokeStyle = "rgba(24, 24, 27, 0.14)";
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      // 3. Render 3D Calendar Vertex Tags
      dateNodes.forEach((node) => {
        const px =
          Math.cos(node.lat) * Math.cos(node.lon) * (sphereRadius + 12);
        const py = Math.sin(node.lat) * (sphereRadius + 12);
        const pz =
          Math.cos(node.lat) * Math.sin(node.lon) * (sphereRadius + 12);

        const p = rotatePoint(px, py, pz, rotX, rotY);
        const proj = project(p.x, p.y, p.z, cx, cy);

        if (!proj.visible) return;

        // Foreground vs Background depth attenuation
        const alpha = p.z > 0 ? 0.95 : 0.25;
        const fontSize = Math.max(7, 9 * proj.scale);

        // Draw small vertex anchor
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, Math.max(1.5, 3 * proj.scale), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(24, 24, 27, ${alpha})`;
        ctx.fill();

        // Draw floating date label
        if (p.z > -20) {
          ctx.font = `bold ${fontSize}px sans-serif`;
          ctx.fillStyle = `rgba(24, 24, 27, ${alpha})`;
          ctx.fillText(node.label, proj.x + 5, proj.y + 3);
        }
      });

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
      {/* 3D Geodesic Canvas Background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Centerpiece 3D Talent Card */}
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

      {/* Floating 3D Calendar Status Badge (Top Right) */}
      <div className="absolute top-3 right-3 z-20 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#18181B] text-white text-[9px] font-heading font-bold tracking-wider uppercase shadow-md group-hover:scale-105 transition-transform duration-300">
          <Calendar className="w-3 h-3 text-white" strokeWidth={1.75} />
          {statusText}
        </span>
      </div>
    </div>
  );
}
