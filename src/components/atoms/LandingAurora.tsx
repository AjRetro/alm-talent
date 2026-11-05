// src/components/atoms/LandingAurora.tsx
"use client";

import { cn } from "@/lib/utils";
import React, { ReactNode } from "react";

interface AuroraBackgroundProps extends React.HTMLProps<HTMLDivElement> {
  children?: ReactNode;
  showRadialGradient?: boolean;
  animationSpeed?: number;
}

export const LandingAurora = ({
  className,
  children,
  showRadialGradient = true,
  animationSpeed = 40,
  ...props
}: AuroraBackgroundProps) => {
  return (
    <div
      className={cn(
        "fixed inset-0 z-[-1] overflow-hidden bg-[#FAFAFA]",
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

      {/* Zero-Lag Mobile Fallback with subtle Architectural Silver Mist wash */}
      <div className="absolute inset-0 md:hidden bg-gradient-to-br from-[#FAFAFA] via-[#F4F4F5] to-[#E4E4E7] opacity-60">
        <div className="absolute top-0 inset-x-0 h-[50vh] bg-gradient-to-b from-[#E4E4E7]/30 to-transparent" />
      </div>

      {/* DESKTOP ONLY: Architectural Silver & White Aurora */}
      <div
        className="hidden md:block absolute inset-0 overflow-hidden transform-gpu"
        style={
          {
            "--color-1": "#FAFAFA",
            "--color-2": "#F4F4F5",
            "--color-3": "#E4E4E7",
            "--color-4": "#D4D4D8",
            "--color-5": "#A1A1AA",
            "--black": "#18181B",
            "--white": "#FFFFFF",
            "--transparent": "transparent",
            "--animation-speed": `${animationSpeed}s`,
          } as React.CSSProperties
        }
      >
        <div
          className={cn(
            `pointer-events-none absolute -inset-[10px] opacity-40 blur-[26px] will-change-transform transform-gpu`,
            `[background-image:var(--white-gradient),var(--aurora)]`,
            `[background-size:300%,_200%]`,
            `[background-position:50%_50%,50%_50%]`,
            `[--aurora:repeating-linear-gradient(100deg,var(--color-1)_10%,var(--color-2)_15%,var(--color-3)_20%,var(--color-4)_25%,var(--color-5)_30%)]`,
            `[--white-gradient:repeating-linear-gradient(100deg,var(--white)_0%,var(--white)_7%,var(--transparent)_10%,var(--transparent)_12%,var(--white)_16%)]`,
            `after:absolute after:inset-0`,
            `after:[background-image:var(--white-gradient),var(--aurora)]`,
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
