"use client";

import type React from "react";
import { cn } from "@/lib/utils";

interface AuroraBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  showRadialGradient?: boolean;
  animationSpeed?: number;
}

export const LandingAurora = ({
  className,
  showRadialGradient = true,
  animationSpeed = 40,
  ...props
}: AuroraBackgroundProps) => {
  return (
    <div
      className={cn(
        "fixed inset-0 z-[-1] overflow-hidden bg-[#F8FBFF]",
        className
      )}
      {...props}
    >
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes aurora {
            from { transform: translate3d(0, 0, 0); background-position: 50% 50%, 50% 50%; }
            to { transform: translate3d(0, 0, 0); background-position: 350% 50%, 350% 50%; }
          }
        `
      }} />

      {/* THE FIX: Absolute Zero-Lag Mobile Fallback. Pure static CSS. */}
      {/* This renders instantly on phones and costs 0% CPU. */}
      <div className="absolute inset-0 md:hidden bg-gradient-to-br from-[#e2e8f0] via-[#f8fafc] to-[#cbd5e1] opacity-60">
        <div className="absolute top-0 inset-x-0 h-[50vh] bg-gradient-to-b from-[#94a3b8]/20 to-transparent" />
      </div>

      {/* DESKTOP ONLY: Heavy GPU Aurora Background */}
      {/* Added 'hidden md:block' so mobile phones don't even try to calculate this massive filter tree */}
      <div
        className="hidden md:block absolute inset-0 overflow-hidden transform-gpu"
        style={
          {
            "--color-1": "#BFDBFE",
            "--color-2": "#93C5FD",
            "--color-3": "#64748B",
            "--color-4": "#94A3B8",
            "--color-5": "#DBEAFE",
            "--black": "#000",
            "--white": "#fff",
            "--transparent": "transparent",
            "--animation-speed": `${animationSpeed}s`,
          } as React.CSSProperties
        }
      >
        <div
          className={cn(
            // PERFORMANCE FIX 4: Added transform-gpu to force hardware acceleration on the blur
            `pointer-events-none absolute -inset-[10px] opacity-70 blur-[20px] will-change-transform transform-gpu`,
            
            `[background-image:var(--white-gradient),var(--aurora)]`,
            `[background-size:300%,_200%]`,
            `[background-position:50%_50%,50%_50%]`,
            `[--aurora:repeating-linear-gradient(100deg,var(--color-1)_10%,var(--color-2)_15%,var(--color-3)_20%,var(--color-4)_25%,var(--color-5)_30%)]`,
            `[--white-gradient:repeating-linear-gradient(100deg,var(--white)_0%,var(--white)_7%,var(--transparent)_10%,var(--transparent)_12%,var(--white)_16%)]`,
            
            `after:absolute after:inset-0`,
            `after:[background-image:var(--white-gradient),var(--aurora)]`,
            // THE FIX: Removed after:[background-attachment:fixed] which causes mobile flickering/lag!
            `after:[background-size:200%,_100%] after:content-[""]`,
            `after:[animation:aurora_var(--animation-speed)_linear_infinite]`,
            
            showRadialGradient &&
              `[mask-image:radial-gradient(ellipse_at_50%_0%,black_60%,var(--transparent)_100%)]`
          )}
        />
      </div>
    </div>
  );
};